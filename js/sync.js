/**
 * Optional Google Sheets sync client via Google Apps Script Web App URL.
 * Sends flat daily row payloads to DailyLog and Blood Pressure readings to BloodPressure.
 */
(function () {
  function flattenEntry(entry, settings) {
    const transgDetails = {};
    let totalTransgressions = 0;
    for (const item of settings.transgressions || []) {
      const count = Number(entry.transgressions?.[item.id] || 0);
      transgDetails[item.name] = count;
      totalTransgressions += count;
    }

    const exerciseDetails = {};
    for (const ex of settings.exercises || []) {
      const state = entry.exercises?.[ex.id] || {};
      exerciseDetails[ex.name] = {
        done: Boolean(state.done),
        minutes: state.done && state.minutes !== '' && state.minutes !== null && state.minutes !== undefined
          ? Number(state.minutes)
          : ''
      };
    }

    const bmiInfo = window.TrackerDB.computeBmi(entry.weightLbs, settings);

    return {
      date: entry.date,
      cleanDay: totalTransgressions === 0 ? 'Yes' : 'No',
      totalTransgressions,
      foodBalance: entry.foodBalance ?? '',
      transgressions: transgDetails,
      note: entry.note || '',
      exercises: exerciseDetails,
      sleepHours: entry.sleepHours ?? '',
      weightLbs: entry.weightLbs ?? '',
      bmi: bmiInfo ? bmiInfo.value : '',
      bmiClassification: bmiInfo ? bmiInfo.classification : '',
      updatedAt: entry.updatedAt || new Date().toISOString()
    };
  }

  async function postPayload(url, payload) {
    const body = JSON.stringify(payload);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json().catch(() => ({ ok: true }));
      return { ok: true, opaque: false, data };
    } catch (err) {
      if (navigator.onLine && err instanceof TypeError) {
        await fetch(url, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body
        });
        return { ok: true, opaque: true };
      }
      throw err;
    }
  }

  window.SheetsSync = {
    flattenEntry,

    async testConnection(url) {
      const trimmed = (url || '').trim();
      if (!trimmed) throw new Error('Enter your Apps Script Web App URL first.');
      const res = await fetch(trimmed + (trimmed.includes('?') ? '&' : '?') + 'action=ping', {
        method: 'GET'
      });
      if (!res.ok) {
        throw new Error(`Endpoint responded with HTTP ${res.status}`);
      }
      return res.json().catch(() => ({ ok: true }));
    },

    async pushEntry(url, entry, settings) {
      const trimmed = (url || '').trim();
      if (!trimmed) return { skipped: true };
      const payload = {
        action: 'upsert',
        row: flattenEntry(entry, settings)
      };
      return postPayload(trimmed, payload);
    },

    async pushBpReadings(url, readings) {
      const trimmed = (url || '').trim();
      if (!trimmed || !readings || readings.length === 0) return { skipped: true };
      return postPayload(trimmed, {
        action: 'upsertBp',
        readings
      });
    },

    async pushAll(url, entries, settings, bpReadings = []) {
      const trimmed = (url || '').trim();
      if (!trimmed) throw new Error('Connect a Google Sheets URL in Settings first.');
      const payload = {
        action: 'bulkUpsert',
        rows: entries.map((e) => flattenEntry(e, settings)),
        bpReadings
      };
      return postPayload(trimmed, payload);
    }
  };
})();
