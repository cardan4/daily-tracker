/**
 * Local IndexedDB database for Daily Behavior & Health Tracker.
 * Stores daily records in `entries`, BP readings in `bp_readings`, and preferences in `settings`.
 */
(function () {
  const DB_NAME = 'daily_behavior_tracker_v1';
  const DB_VERSION = 2;
  const STORE_ENTRIES = 'entries';
  const STORE_SETTINGS = 'settings';
  const STORE_BP = 'bp_readings';

  const DEFAULT_TRANSGRESSIONS = [
    { id: 'junk', name: 'Junk Food' },
    { id: 'soda_alcohol', name: 'Soda/Alcohol' },
    { id: 'oversized_portions', name: 'Oversized Portions' }
  ];

  const DEFAULT_EXERCISES = [
    { id: 'bootcamp', name: 'Boot Camp', weeklyGoal: 2 },
    { id: 'strength', name: 'Strength', weeklyGoal: 1 },
    { id: 'sprints_4x4', name: 'Sprints/4x4s', weeklyGoal: 1 },
    { id: 'zone2_run_walk', name: 'Zone 2 Run/Walk', weeklyGoal: 1 },
    { id: 'yoga', name: 'Yoga', weeklyGoal: 1 }
  ];

  const DEFAULT_SETTINGS = {
    theme: 'light',
    accent: 'sage',
    sleepGoal: 7.5,
    heightFeet: 5,
    heightInches: 10,
    transgressions: DEFAULT_TRANSGRESSIONS,
    exercises: DEFAULT_EXERCISES,
    sheetsWebhookUrl: '',
    lastSyncAt: null,
    cleanStreakGoal: 3,
    exerciseBonusGoal: 4,
    foodBalance: 0,
    foodBalanceStartDate: '2026-12-26',
    nonNegStreak: 0,
    rankStreak: 0,
    characterRank: 52,
    lastEvaluatedDate: null,
    lastExerciseBonusDate: null,
    exerciseBonusWeeks: [],
    schemaMigrationV3: false
  };

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_ENTRIES)) {
          db.createObjectStore(STORE_ENTRIES, { keyPath: 'date' });
        }
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_BP)) {
          db.createObjectStore(STORE_BP, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  function txPromise(storeName, mode, operation) {
    return openDb().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        try {
          result = operation(store);
        } catch (err) {
          reject(err);
          return;
        }
        if (result && typeof result.onsuccess === 'object') {
          result.onsuccess = () => resolve(result.result);
          result.onerror = () => reject(result.error);
        } else {
          tx.oncomplete = () => resolve(result);
          tx.onerror = () => reject(tx.error);
        }
      });
    });
  }

  function createBlankEntry(dateStr) {
    return {
      date: dateStr,
      transgressions: {},
      note: '',
      exercises: {},
      sleepHours: null,
      weightLbs: null,
      foodBalance: null,
      updatedAt: null,
      syncedAt: null
    };
  }

  function csvEscape(val) {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function computeBmi(weightLbs, settings) {
    const w = Number(weightLbs);
    const ft = Number(settings?.heightFeet ?? 5);
    const inches = Number(settings?.heightInches ?? 10);
    const totalInches = ft * 12 + inches;
    if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(totalInches) || totalInches <= 0) {
      return null;
    }
    const raw = (w / (totalInches * totalInches)) * 703;
    const value = Math.round(raw * 10) / 10;
    let classification;
    if (value < 18.5) classification = 'Underweight';
    else if (value < 25) classification = 'Healthy Weight';
    else if (value < 30) classification = 'Overweight';
    else if (value < 35) classification = 'Obesity (Class 1)';
    else if (value < 40) classification = 'Obesity (Class 2)';
    else classification = 'Obesity (Class 3 / Severe Obesity)';
    return {
      raw,
      value,
      classification,
      label: `BMI ${value.toFixed(1)} (${classification})`
    };
  }

  window.TrackerDB = {
    DEFAULT_TRANSGRESSIONS,
    DEFAULT_EXERCISES,
    DEFAULT_SETTINGS,
    createBlankEntry,
    computeBmi,

    async getEntry(dateStr) {
      const record = await txPromise(STORE_ENTRIES, 'readonly', (s) => s.get(dateStr));
      return record ? { ...createBlankEntry(dateStr), ...record } : createBlankEntry(dateStr);
    },

    async getAllEntries() {
      const records = await txPromise(STORE_ENTRIES, 'readonly', (s) => s.getAll());
      return (records || []).sort((a, b) => a.date.localeCompare(b.date));
    },

    async saveEntry(entry) {
      const payload = {
        ...createBlankEntry(entry.date),
        ...entry,
        updatedAt: new Date().toISOString()
      };
      await txPromise(STORE_ENTRIES, 'readwrite', (s) => s.put(payload));
      return payload;
    },

    async markEntrySynced(dateStr, syncedAtIso) {
      const existing = await txPromise(STORE_ENTRIES, 'readonly', (s) => s.get(dateStr));
      if (!existing) return;
      existing.syncedAt = syncedAtIso || new Date().toISOString();
      await txPromise(STORE_ENTRIES, 'readwrite', (s) => s.put(existing));
    },

    async saveBpReading(reading) {
      const payload = {
        id: reading.id || `bp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: reading.date,
        timestamp: reading.timestamp || new Date().toISOString(),
        systolic: Number(reading.systolic),
        diastolic: Number(reading.diastolic),
        pulsePressure: Number(reading.systolic) - Number(reading.diastolic),
        syncedAt: reading.syncedAt || null
      };
      await txPromise(STORE_BP, 'readwrite', (s) => s.put(payload));
      return payload;
    },

    async getAllBpReadings() {
      const records = await txPromise(STORE_BP, 'readonly', (s) => s.getAll());
      return (records || []).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    },

    async deleteBpReading(id) {
      await txPromise(STORE_BP, 'readwrite', (s) => s.delete(id));
    },

    async markBpReadingsSynced(ids, syncedAtIso) {
      const db = await openDb();
      const iso = syncedAtIso || new Date().toISOString();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_BP, 'readwrite');
        const store = tx.objectStore(STORE_BP);
        ids.forEach((id) => {
          const req = store.get(id);
          req.onsuccess = () => {
            if (req.result) {
              req.result.syncedAt = iso;
              store.put(req.result);
            }
          };
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },

    async getSettings() {
      const rows = await txPromise(STORE_SETTINGS, 'readonly', (s) => s.getAll());
      const merged = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
      for (const row of rows || []) {
        if (row && row.key in merged) {
          merged[row.key] = row.value;
        }
      }
      return merged;
    },

    async setSetting(key, value) {
      await txPromise(STORE_SETTINGS, 'readwrite', (s) => s.put({ key, value }));
      return value;
    },

    async clearAllData() {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_ENTRIES, STORE_SETTINGS, STORE_BP], 'readwrite');
        tx.objectStore(STORE_ENTRIES).clear();
        tx.objectStore(STORE_SETTINGS).clear();
        tx.objectStore(STORE_BP).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },

    async exportJson() {
      const [settings, entries, bpReadings] = await Promise.all([
        this.getSettings(),
        this.getAllEntries(),
        this.getAllBpReadings()
      ]);
      return JSON.stringify(
        {
          app: 'DailyBehaviorTracker',
          version: 2,
          exportedAt: new Date().toISOString(),
          settings,
          entries,
          bpReadings
        },
        null,
        2
      );
    },

    async importJson(rawText) {
      const parsed = JSON.parse(rawText);
      if (!parsed || !Array.isArray(parsed.entries)) {
        throw new Error('Invalid backup file format.');
      }
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction([STORE_ENTRIES, STORE_SETTINGS, STORE_BP], 'readwrite');
        const entryStore = tx.objectStore(STORE_ENTRIES);
        const settingStore = tx.objectStore(STORE_SETTINGS);
        const bpStore = tx.objectStore(STORE_BP);
        for (const entry of parsed.entries) {
          if (entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
            entryStore.put({ ...createBlankEntry(entry.date), ...entry });
          }
        }
        if (Array.isArray(parsed.bpReadings)) {
          for (const r of parsed.bpReadings) {
            if (r && r.id) bpStore.put(r);
          }
        }
        if (parsed.settings && typeof parsed.settings === 'object') {
          for (const key of Object.keys(DEFAULT_SETTINGS)) {
            if (key in parsed.settings) {
              settingStore.put({ key, value: parsed.settings[key] });
            }
          }
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return parsed.entries.length;
    },

    async exportCsv() {
      const [settings, entries] = await Promise.all([this.getSettings(), this.getAllEntries()]);
      const transgCols = settings.transgressions.map((t) => t);
      const exCols = settings.exercises.map((e) => e);

      const headers = [
        'date',
        'total_penalties',
        'food_balance',
        ...transgCols.map((t) => `penalty_${t.name}`),
        'note',
        ...exCols.flatMap((e) => [`ex_${e.name}_done`, `ex_${e.name}_min`]),
        'sleep_hours',
        'weight_lbs',
        'bmi',
        'bmi_classification',
        'updated_at'
      ];

      const lines = [headers.map(csvEscape).join(',')];
      for (const entry of entries) {
        const total = Object.values(entry.transgressions || {}).reduce((s, n) => s + (Number(n) || 0), 0);
        const bmiInfo = computeBmi(entry.weightLbs, settings);
        const row = [
          entry.date,
          total,
          entry.foodBalance ?? '',
          ...transgCols.map((t) => Number(entry.transgressions?.[t.id] || 0)),
          entry.note || '',
          ...exCols.flatMap((e) => {
            const ex = entry.exercises?.[e.id] || {};
            return [ex.done ? 1 : 0, ex.done && ex.minutes ? ex.minutes : ''];
          }),
          entry.sleepHours ?? '',
          entry.weightLbs ?? '',
          bmiInfo ? bmiInfo.value : '',
          bmiInfo ? bmiInfo.classification : '',
          entry.updatedAt || ''
        ];
        lines.push(row.map(csvEscape).join(','));
      }
      return lines.join('\n');
    }
  };
})();
