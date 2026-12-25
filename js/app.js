/**
 * Main controller for Daily Behavior & Health Tracker PWA.
 */
(function () {
  const THEME_COLORS = {
    light: { sage: '#2e7d5b', sky: '#256ea8', coral: '#c85c42' },
    dark: { sage: '#0f1412', sky: '#0f1318', coral: '#151211' }
  };

  const state = {
    activeTab: 'today',
    range: 'week',
    selectedDate: toDateKey(new Date()),
    calendarMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    verseOffset: 0,
    settings: null,
    entry: null,
    allEntries: [],
    pendingWeightValue: null,
    deferredInstallPrompt: null,
    noteSaveTimer: null,
    syncTimer: null,
    toastTimer: null
  };

  // ---------- Date helpers ----------
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(key, delta) {
    const d = parseDateKey(key);
    d.setDate(d.getDate() + delta);
    return toDateKey(d);
  }

  function daysBetween(olderKey, newerKey) {
    const a = parseDateKey(olderKey);
    const b = parseDateKey(newerKey);
    return Math.round((b - a) / 86400000);
  }

  function formatDisplayDate(key) {
    const today = toDateKey(new Date());
    const yesterday = addDays(today, -1);
    const d = parseDateKey(key);
    const formatted = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (key === today) return `Today · ${formatted}`;
    if (key === yesterday) return `Yesterday · ${formatted}`;
    return formatted;
  }

  function getMondayKey(dateKey) {
    const d = parseDateKey(dateKey);
    const day = d.getDay(); // 0=Sun, 1=Mon
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return toDateKey(d);
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function slugify(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') + '_' + Date.now().toString(36).slice(-4);
  }

  function showToast(msg, duration = 2600) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.add('hidden'), duration);
  }

  // ---------- Entry metrics ----------
  function getTotalTransgressions(entry) {
    return Object.values(entry.transgressions || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
  }

  function hasAnyData(entry) {
    if (!entry) return false;
    if (getTotalTransgressions(entry) > 0) return true;
    if ((entry.note || '').trim().length > 0) return true;
    if (entry.sleepHours !== null && entry.sleepHours !== undefined && entry.sleepHours !== '') return true;
    if (entry.weightLbs !== null && entry.weightLbs !== undefined && entry.weightLbs !== '') return true;
    if (Object.values(entry.exercises || {}).some((ex) => ex && ex.done)) return true;
    if (entry.updatedAt) return true;
    return false;
  }

  function computeCleanStreak() {
    const map = new Map(state.allEntries.map((e) => [e.date, e]));
    const today = toDateKey(new Date());
    let streak = 0;
    let cursor = today;

    // If today isn't logged yet, count streak ending yesterday
    const todayEntry = map.get(today);
    if (!todayEntry || !hasAnyData(todayEntry)) {
      cursor = addDays(today, -1);
    } else if (getTotalTransgressions(todayEntry) > 0) {
      return 0;
    }

    for (let i = 0; i < 3650; i++) {
      const e = map.get(cursor);
      if (!e || !hasAnyData(e)) break;
      if (getTotalTransgressions(e) > 0) break;
      streak++;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function getWeeklyExerciseCounts(anchorKey) {
    const mon = getMondayKey(anchorKey);
    const sun = addDays(mon, 6);
    const counts = {};
    for (const ex of state.settings.exercises) {
      counts[ex.id] = { sessions: 0, minutes: 0 };
    }
    for (const entry of state.allEntries) {
      if (entry.date < mon || entry.date > sun) continue;
      for (const ex of state.settings.exercises) {
        const record = entry.exercises?.[ex.id];
        if (record && record.done) {
          counts[ex.id].sessions += 1;
          counts[ex.id].minutes += Number(record.minutes) || 0;
        }
      }
    }
    return counts;
  }

  function getLatestWeighIn(excludeDate) {
    const candidates = state.allEntries
      .filter((e) => e.weightLbs !== null && e.weightLbs !== undefined && e.date !== excludeDate && e.date <= state.selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date));
    return candidates[0] || null;
  }

  function getNearestWeighInWithinWeek(targetDate) {
    const nearby = state.allEntries
      .filter((e) => e.weightLbs !== null && e.weightLbs !== undefined && e.date !== targetDate)
      .map((e) => ({ entry: e, diffDays: daysBetween(e.date, targetDate) }))
      .filter((x) => Math.abs(x.diffDays) < 7)
      .sort((a, b) => Math.abs(a.diffDays) - Math.abs(b.diffDays));
    return nearby[0] || null;
  }

  // ---------- Theme ----------
  function applyTheme() {
    const theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    const accent = ['sage', 'sky', 'coral'].includes(state.settings.accent) ? state.settings.accent : 'sage';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-accent', accent);
    document.getElementById('themeIcon').textContent = theme === 'light' ? '🌙' : '☀️';
    document.getElementById('metaThemeColor').setAttribute('content', THEME_COLORS[theme][accent]);

    document.getElementById('themeLightBtn').classList.toggle('active', theme === 'light');
    document.getElementById('themeDarkBtn').classList.toggle('active', theme === 'dark');
    document.querySelectorAll('.swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-accent') === accent);
    });
  }

  async function updateTheme(theme) {
    state.settings.theme = theme;
    await TrackerDB.setSetting('theme', theme);
    applyTheme();
  }

  async function updateAccent(accent) {
    state.settings.accent = accent;
    await TrackerDB.setSetting('accent', accent);
    applyTheme();
  }

  // ---------- Save & optional sync ----------
  async function persistCurrentEntry(options = {}) {
    const saved = await TrackerDB.saveEntry(state.entry);
    state.entry = saved;
    const idx = state.allEntries.findIndex((e) => e.date === saved.date);
    if (idx >= 0) {
      state.allEntries[idx] = saved;
    } else {
      state.allEntries.push(saved);
      state.allEntries.sort((a, b) => a.date.localeCompare(b.date));
    }
    updateSaveStatus('Saved locally on this device');
    updateHeader();

    if (options.refreshProgress !== false && state.activeTab === 'progress') {
      renderProgress();
    }

    if (state.settings.sheetsWebhookUrl) {
      clearTimeout(state.syncTimer);
      state.syncTimer = setTimeout(() => syncSingleEntry(saved), 900);
    }
  }

  async function syncSingleEntry(entry) {
    const url = (state.settings.sheetsWebhookUrl || '').trim();
    if (!url || !navigator.onLine) return;
    const syncBtn = document.getElementById('syncHeaderBtn');
    syncBtn.classList.add('syncing');
    try {
      await SheetsSync.pushEntry(url, entry, state.settings);
      const nowIso = new Date().toISOString();
      await TrackerDB.markEntrySynced(entry.date, nowIso);
      await TrackerDB.setSetting('lastSyncAt', nowIso);
      state.settings.lastSyncAt = nowIso;
      if (state.entry.date === entry.date) {
        state.entry.syncedAt = nowIso;
      }
      updateSaveStatus('Synced to Google Sheets');
    } catch {
      updateSaveStatus('Saved locally (Sheet sync queued)');
    } finally {
      syncBtn.classList.remove('syncing');
    }
  }

  function updateSaveStatus(text) {
    const line = document.getElementById('saveStatusLine');
    const url = (state.settings.sheetsWebhookUrl || '').trim();
    if (text) {
      line.textContent = text;
    } else if (url && state.entry?.syncedAt) {
      line.textContent = 'Synced to Google Sheets';
    } else if (url) {
      line.textContent = 'Saved locally · Google Sheets connected';
    } else {
      line.textContent = 'Saved locally in IndexedDB';
    }
  }

  // ---------- Header & Tabs ----------
  function updateHeader() {
    const titleEl = document.getElementById('pageTitle');
    const subEl = document.getElementById('pageSubtitle');
    const streak = computeCleanStreak();
    if (state.activeTab === 'today') {
      titleEl.textContent = 'Today';
      subEl.textContent = streak > 0
        ? `${streak}-day clean streak · Keep going`
        : 'Log your habits one day at a time';
    } else if (state.activeTab === 'progress') {
      titleEl.textContent = 'Progress';
      subEl.textContent = 'Summaries, goals, trends & calendar';
    } else {
      titleEl.textContent = 'Settings';
      subEl.textContent = 'Customize items, goals & database';
    }

    const syncBtn = document.getElementById('syncHeaderBtn');
    syncBtn.classList.toggle('hidden', !(state.settings.sheetsWebhookUrl || '').trim());
  }

  function switchTab(tab) {
    state.activeTab = tab;
    ['today', 'progress', 'settings'].forEach((t) => {
      document.getElementById(`view-${t}`).classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    updateHeader();
    if (tab === 'today') renderToday();
    if (tab === 'progress') renderProgress();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------- Today view ----------
  function renderVerse() {
    const verse = Verses.getForDate(state.selectedDate, state.verseOffset);
    document.getElementById('verseText').textContent = `"${verse.text}"`;
    document.getElementById('verseRef').textContent = `— ${verse.ref}`;
    document.getElementById('resetVerseBtn').classList.toggle('hidden', state.verseOffset === 0);
  }

  function renderToday() {
    renderVerse();
    const today = toDateKey(new Date());
    document.getElementById('selectedDateLabel').textContent = formatDisplayDate(state.selectedDate);
    document.getElementById('jumpTodayBtn').classList.toggle('hidden', state.selectedDate === today);
    document.getElementById('nextDayBtn').disabled = state.selectedDate >= today;

    // Transgressions
    const transgContainer = document.getElementById('transgressionList');
    transgContainer.innerHTML = state.settings.transgressions.map((item) => {
      const count = Number(state.entry.transgressions?.[item.id] || 0);
      return `
        <div class="transg-row ${count > 0 ? 'has-count' : ''}">
          <span class="transg-name">${escapeHtml(item.name)}</span>
          <div class="stepper-group">
            <button type="button" class="stepper-btn" data-transg-dec="${escapeHtml(item.id)}" aria-label="Decrease ${escapeHtml(item.name)}" ${count === 0 ? 'disabled' : ''}>−</button>
            <span class="count-val">${count}</span>
            <button type="button" class="stepper-btn" data-transg-inc="${escapeHtml(item.id)}" aria-label="Increase ${escapeHtml(item.name)}">+</button>
          </div>
        </div>
      `;
    }).join('');

    const total = getTotalTransgressions(state.entry);
    const totalBadge = document.getElementById('transgTotalBadge');
    totalBadge.textContent = `${total} total`;
    totalBadge.className = `meta-pill ${total > 0 ? 'danger' : ''}`;

    const cleanBadge = document.getElementById('cleanStatusBadge');
    if (total === 0) {
      cleanBadge.textContent = state.selectedDate === today ? 'Clean day so far' : 'Clean day';
      cleanBadge.className = 'status-badge ok';
    } else {
      cleanBadge.textContent = `${total} transgression${total === 1 ? '' : 's'} logged`;
      cleanBadge.className = 'status-badge bad';
    }

    document.getElementById('dailyNoteInput').value = state.entry.note || '';

    // Exercises
    const wkCounts = getWeeklyExerciseCounts(state.selectedDate);
    const exContainer = document.getElementById('exerciseList');
    exContainer.innerHTML = state.settings.exercises.map((ex) => {
      const rec = state.entry.exercises?.[ex.id] || { done: false, minutes: '' };
      const wk = wkCounts[ex.id] || { sessions: 0 };
      return `
        <div class="exercise-row ${rec.done ? 'done' : ''}">
          <button type="button" class="exercise-toggle" data-ex-toggle="${escapeHtml(ex.id)}" aria-pressed="${Boolean(rec.done)}">
            <span class="check-box" aria-hidden="true">✓</span>
            <span>${escapeHtml(ex.name)}</span>
          </button>
          ${rec.done
            ? `<div class="min-input-wrap">
                <label class="sr-only" for="min-${escapeHtml(ex.id)}">${escapeHtml(ex.name)} minutes</label>
                <input type="number" id="min-${escapeHtml(ex.id)}" class="min-input" min="0" max="600" inputmode="numeric" placeholder="min" value="${rec.minutes ?? ''}" data-ex-min="${escapeHtml(ex.id)}" />
                <span class="min-unit">min</span>
               </div>`
            : `<span class="ex-wk-hint">${wk.sessions}/${ex.weeklyGoal} wk</span>`}
        </div>
      `;
    }).join('');

    const doneCount = state.settings.exercises.filter((ex) => state.entry.exercises?.[ex.id]?.done).length;
    document.getElementById('exerciseDoneBadge').textContent = `${doneCount} done`;

    // Sleep
    const sleepGoal = Number(state.settings.sleepGoal) || 7.5;
    document.getElementById('sleepGoalHint').textContent = `Goal: ${sleepGoal} hrs / night`;
    const sleepVal = state.entry.sleepHours;
    document.getElementById('sleepInput').value = sleepVal !== null && sleepVal !== undefined ? sleepVal : '';
    const pct = sleepVal ? Math.min(100, (Number(sleepVal) / sleepGoal) * 100) : 0;
    document.getElementById('sleepProgressFill').style.width = `${pct}%`;

    // Weekly Weigh-In
    renderWeighInCard();
    updateSaveStatus();
  }

  function updateBmiDisplay(weightVal) {
    const row = document.getElementById('weightBmiRow');
    const chip = document.getElementById('weightBmiValue');
    const bmi = TrackerDB.computeBmi(weightVal, state.settings);
    if (!bmi) {
      row.classList.add('hidden');
      return;
    }
    chip.textContent = bmi.label;
    chip.className = 'bmi-chip';
    if (bmi.value >= 18.5 && bmi.value < 25) chip.classList.add('healthy');
    else if (bmi.value >= 25 && bmi.value < 30) chip.classList.add('overweight');
    else if (bmi.value >= 30) chip.classList.add('obese');
    row.classList.remove('hidden');
  }

  function renderWeighInCard() {
    const meta = document.getElementById('weightMeta');
    const pill = document.getElementById('weightCooldownPill');
    const input = document.getElementById('weightInput');
    const clearBtn = document.getElementById('clearWeightBtn');
    const guard = document.getElementById('weightGuardAlert');
    guard.classList.add('hidden');
    state.pendingWeightValue = null;

    const currentW = state.entry.weightLbs;
    const prev = getLatestWeighIn(state.selectedDate);
    const nearby = getNearestWeighInWithinWeek(state.selectedDate);

    input.value = currentW !== null && currentW !== undefined ? currentW : '';
    clearBtn.classList.toggle('hidden', currentW === null || currentW === undefined);

    if (currentW !== null && currentW !== undefined) {
      const bmi = TrackerDB.computeBmi(currentW, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      meta.textContent = prev
        ? `Logged ${currentW} lb${bmiText}`
        : `Logged today: ${currentW} lb${bmiText}`;
      pill.textContent = 'Logged';
      pill.className = 'meta-pill ok';
      updateBmiDisplay(currentW);
    } else if (nearby) {
      const absDays = Math.abs(nearby.diffDays);
      const bmi = TrackerDB.computeBmi(nearby.entry.weightLbs, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      if (nearby.diffDays > 0) {
        meta.textContent = `Last weighed ${absDays} day${absDays === 1 ? '' : 's'} ago · ${nearby.entry.weightLbs} lb${bmiText}`;
        pill.textContent = `${absDays}/7 days`;
      } else {
        meta.textContent = `Weigh-in logged ${absDays} day${absDays === 1 ? '' : 's'} later · ${nearby.entry.weightLbs} lb${bmiText}`;
        pill.textContent = 'Within 7d';
      }
      pill.className = 'meta-pill warn';
      updateBmiDisplay(nearby.entry.weightLbs);
    } else if (prev) {
      const diffDays = daysBetween(prev.date, state.selectedDate);
      const bmi = TrackerDB.computeBmi(prev.weightLbs, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      meta.textContent = `Last weighed ${diffDays} day${diffDays === 1 ? '' : 's'} ago · ${prev.weightLbs} lb${bmiText}`;
      pill.textContent = 'Ready';
      pill.className = 'meta-pill accent';
      updateBmiDisplay(prev.weightLbs);
    } else {
      meta.textContent = `No weigh-in yet · Height: ${state.settings.heightFeet}' ${state.settings.heightInches}"`;
      pill.textContent = 'Ready';
      pill.className = 'meta-pill accent';
      updateBmiDisplay(null);
    }
  }

  async function selectDate(newKey) {
    const today = toDateKey(new Date());
    if (newKey > today) return;
    state.selectedDate = newKey;
    state.verseOffset = 0;
    state.entry = await TrackerDB.getEntry(newKey);
    renderToday();
    updateHeader();
  }

  async function handleLogWeight(force = false) {
    const raw = document.getElementById('weightInput').value.trim();
    const val = parseFloat(raw);
    if (!Number.isFinite(val) || val < 40 || val > 700) {
      showToast('Enter a valid weight in lb (40–700).');
      return;
    }
    const rounded = Math.round(val * 10) / 10;

    if (!force && (state.entry.weightLbs === null || state.entry.weightLbs === undefined)) {
      const nearby = getNearestWeighInWithinWeek(state.selectedDate);
      if (nearby) {
        const absDays = Math.abs(nearby.diffDays);
        state.pendingWeightValue = rounded;
        document.getElementById('weightGuardText').textContent = nearby.diffDays > 0
          ? `You already weighed in ${absDays} day${absDays === 1 ? '' : 's'} ago (${nearby.entry.weightLbs} lb on ${nearby.entry.date}). Weigh-ins are limited to once every 7 days — next regular weigh-in is in ${7 - absDays} day${7 - absDays === 1 ? '' : 's'}.`
          : `You already have a weigh-in ${absDays} day${absDays === 1 ? '' : 's'} later (${nearby.entry.weightLbs} lb on ${nearby.entry.date}). Weigh-ins are limited to once every 7 days.`;
        document.getElementById('weightGuardAlert').classList.remove('hidden');
        return;
      }
    }

    state.entry.weightLbs = rounded;
    state.pendingWeightValue = null;
    document.getElementById('weightGuardAlert').classList.add('hidden');
    await persistCurrentEntry();
    renderWeighInCard();
    showToast(`Saved ${rounded} lb`);
  }

  // ---------- Progress view ----------
  function getFilteredEntries() {
    const today = toDateKey(new Date());
    if (state.range === 'week') {
      const start = addDays(today, -6);
      return state.allEntries.filter((e) => e.date >= start && e.date <= today);
    }
    if (state.range === 'month') {
      const start = addDays(today, -29);
      return state.allEntries.filter((e) => e.date >= start && e.date <= today);
    }
    return [...state.allEntries];
  }

  function renderProgress() {
    document.querySelectorAll('[data-range]').forEach((btn) => {
      const active = btn.getAttribute('data-range') === state.range;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const filtered = getFilteredEntries().filter(hasAnyData);
    const cleanCount = filtered.filter((e) => getTotalTransgressions(e) === 0).length;
    const streak = computeCleanStreak();
    document.getElementById('statCleanDays').textContent = `${cleanCount} / ${filtered.length}`;
    document.getElementById('statStreak').textContent = `${streak}-day streak`;

    const sleepVals = filtered
      .map((e) => e.sleepHours)
      .filter((v) => v !== null && v !== undefined && v !== '')
      .map(Number);
    const avgSleep = sleepVals.length
      ? sleepVals.reduce((a, b) => a + b, 0) / sleepVals.length
      : null;
    document.getElementById('statAvgSleep').textContent = avgSleep !== null ? `${avgSleep.toFixed(1)} h` : '—';
    document.getElementById('statSleepSub').textContent = `Goal: ${state.settings.sleepGoal} h`;

    let totalSessions = 0;
    let totalMinutes = 0;
    for (const e of filtered) {
      for (const ex of state.settings.exercises) {
        const rec = e.exercises?.[ex.id];
        if (rec && rec.done) {
          totalSessions += 1;
          totalMinutes += Number(rec.minutes) || 0;
        }
      }
    }
    document.getElementById('statWorkouts').textContent = String(totalSessions);
    document.getElementById('statWorkoutMin').textContent = `${totalMinutes} min logged`;

    const weightPts = getFilteredEntries()
      .filter((e) => e.weightLbs !== null && e.weightLbs !== undefined)
      .map((e) => ({ date: e.date, value: Number(e.weightLbs) }));
    if (weightPts.length >= 2) {
      const latest = weightPts[weightPts.length - 1].value;
      const delta = latest - weightPts[0].value;
      const sign = delta > 0 ? '+' : '';
      const bmi = TrackerDB.computeBmi(latest, state.settings);
      document.getElementById('statWeightDelta').textContent = `${sign}${delta.toFixed(1)} lb`;
      document.getElementById('statWeightRange').textContent = bmi
        ? `${latest} lb · ${bmi.label}`
        : `${weightPts[0].value} → ${latest}`;
    } else if (weightPts.length === 1) {
      const latest = weightPts[0].value;
      const bmi = TrackerDB.computeBmi(latest, state.settings);
      document.getElementById('statWeightDelta').textContent = `${latest} lb`;
      document.getElementById('statWeightRange').textContent = bmi ? bmi.label : '1 weigh-in';
    } else {
      document.getElementById('statWeightDelta').textContent = '—';
      document.getElementById('statWeightRange').textContent = 'Log weekly';
    }

    // Weekly exercise goal bars (current week Mon–Sun)
    const wkCounts = getWeeklyExerciseCounts(toDateKey(new Date()));
    let metTotal = 0;
    let goalTotal = 0;
    document.getElementById('weeklyGoalBars').innerHTML = state.settings.exercises.map((ex) => {
      const done = wkCounts[ex.id]?.sessions || 0;
      const min = wkCounts[ex.id]?.minutes || 0;
      const goal = Number(ex.weeklyGoal) || 1;
      metTotal += Math.min(done, goal);
      goalTotal += goal;
      const pct = Math.min(100, Math.round((done / goal) * 100));
      return `
        <div class="goal-bar-item">
          <div class="goal-bar-top">
            <span class="goal-bar-name">${escapeHtml(ex.name)}</span>
            <span class="goal-bar-meta">${done}/${goal} sessions${min > 0 ? ` · ${min} min` : ''}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');
    document.getElementById('weeklyExerciseSummary').textContent = `${metTotal}/${goalTotal}`;

    // Charts
    document.getElementById('weightChartSub').textContent = weightPts.length ? `${weightPts.length} entries` : '';
    TrackerCharts.renderWeightLine(document.getElementById('weightChartContainer'), weightPts);

    const sleepSeries = filtered
      .filter((e) => e.sleepHours !== null && e.sleepHours !== undefined && e.sleepHours !== '')
      .map((e) => ({ date: e.date, value: Number(e.sleepHours) }));
    document.getElementById('sleepChartSub').textContent = sleepSeries.length ? `Avg ${avgSleep.toFixed(1)} h` : '';
    TrackerCharts.renderBars(document.getElementById('sleepChartContainer'), sleepSeries, {
      label: 'Sleep hours chart',
      goal: Number(state.settings.sleepGoal) || 7.5,
      minMax: 10,
      unit: 'h',
      color: 'var(--accent)',
      emptyText: 'Log sleep hours to see your chart.'
    });

    const transgSeries = filtered.map((e) => {
      const count = getTotalTransgressions(e);
      return {
        date: e.date,
        value: count,
        color: count > 0 ? 'var(--danger)' : 'var(--ok)'
      };
    });
    const totalTransgSum = transgSeries.reduce((s, d) => s + d.value, 0);
    document.getElementById('transgChartSub').textContent = transgSeries.length ? `${totalTransgSum} total` : '';
    TrackerCharts.renderBars(document.getElementById('transgChartContainer'), transgSeries, {
      label: 'Daily transgressions chart',
      minMax: 3,
      unit: '',
      emptyText: 'Log a day to see your transgression chart.'
    });

    renderCalendar();
  }

  function renderCalendar() {
    const year = state.calendarMonth.getFullYear();
    const month = state.calendarMonth.getMonth();
    const today = toDateKey(new Date());
    document.getElementById('calendarHeading').textContent = state.calendarMonth.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const map = new Map(state.allEntries.map((e) => [e.date, e]));

    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push('<div></div>');
    for (let d = 1; d <= daysInMonth; d++) {
      const key = toDateKey(new Date(year, month, d));
      const entry = map.get(key);
      const isFuture = key > today;
      let cls = 'cal-day';
      let dot = false;
      if (isFuture) {
        cls += ' future';
      } else if (entry && hasAnyData(entry)) {
        cls += getTotalTransgressions(entry) > 0 ? ' slip' : ' clean';
        dot = true;
      }
      if (key === state.selectedDate) cls += ' selected';
      cells.push(`
        <button type="button" class="${cls}" data-cal-date="${key}" ${isFuture ? 'disabled' : ''} aria-label="${key}">
          <span>${d}</span>
          ${dot ? '<span class="cal-day-dot"></span>' : ''}
        </button>
      `);
    }
    document.getElementById('calendarGrid').innerHTML = cells.join('');
  }

  // ---------- Settings view ----------
  function renderSettings() {
    applyTheme();
    document.getElementById('heightFeetInput').value = state.settings.heightFeet ?? 5;
    document.getElementById('heightInchesInput').value = state.settings.heightInches ?? 10;
    document.getElementById('sleepGoalInput').value = state.settings.sleepGoal;

    document.getElementById('settingsTransgList').innerHTML = state.settings.transgressions.map((item) => `
      <div class="settings-item-row">
        <input type="text" class="settings-item-input" value="${escapeHtml(item.name)}" data-transg-rename="${escapeHtml(item.id)}" maxlength="40" aria-label="Rename ${escapeHtml(item.name)}" />
        ${state.settings.transgressions.length > 1
          ? `<button type="button" class="mini-del-btn" data-transg-del="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.name)}">×</button>`
          : ''}
      </div>
    `).join('');

    document.getElementById('exerciseGoalsList').innerHTML = state.settings.exercises.map((ex) => `
      <div class="settings-item-row">
        <span class="settings-item-input">${escapeHtml(ex.name)}</span>
        <div class="stepper-group">
          <input type="number" class="mini-num-input" min="1" max="7" value="${ex.weeklyGoal}" data-ex-goal="${escapeHtml(ex.id)}" aria-label="${escapeHtml(ex.name)} weekly goal" />
          <span class="min-unit">/wk</span>
        </div>
      </div>
    `).join('');

    const url = (state.settings.sheetsWebhookUrl || '').trim();
    document.getElementById('sheetsUrlInput').value = url;
    const pill = document.getElementById('sheetStatusPill');
    pill.textContent = url ? 'Connected' : 'Local only';
    pill.className = `meta-pill ${url ? 'ok' : ''}`;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Event wiring ----------
  function bindEvents() {
    // Theme toggle in header
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      updateTheme(state.settings.theme === 'light' ? 'dark' : 'light');
    });
    document.getElementById('themeLightBtn').addEventListener('click', () => updateTheme('light'));
    document.getElementById('themeDarkBtn').addEventListener('click', () => updateTheme('dark'));
    document.querySelectorAll('.swatch').forEach((btn) => {
      btn.addEventListener('click', () => updateAccent(btn.getAttribute('data-accent')));
    });

    // Header manual sync
    document.getElementById('syncHeaderBtn').addEventListener('click', async () => {
      const url = (state.settings.sheetsWebhookUrl || '').trim();
      if (!url) return;
      const btn = document.getElementById('syncHeaderBtn');
      btn.classList.add('syncing');
      try {
        await SheetsSync.pushAll(url, state.allEntries, state.settings);
        showToast(`Synced ${state.allEntries.length} day(s) to Google Sheets`);
        updateSaveStatus('Synced to Google Sheets');
      } catch (err) {
        showToast('Sync failed — check your connection or Sheet URL');
      } finally {
        btn.classList.remove('syncing');
      }
    });

    // PWA install button
    document.getElementById('installBtn').addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const choice = await state.deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        document.getElementById('installBtn').classList.add('hidden');
      }
      state.deferredInstallPrompt = null;
    });

    // Bottom navigation
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    // Verse cycling
    document.getElementById('nextVerseBtn').addEventListener('click', () => {
      state.verseOffset += 1;
      renderVerse();
    });
    document.getElementById('resetVerseBtn').addEventListener('click', () => {
      state.verseOffset = 0;
      renderVerse();
    });

    // Date switcher
    document.getElementById('prevDayBtn').addEventListener('click', () => selectDate(addDays(state.selectedDate, -1)));
    document.getElementById('nextDayBtn').addEventListener('click', () => selectDate(addDays(state.selectedDate, 1)));
    document.getElementById('jumpTodayBtn').addEventListener('click', () => selectDate(toDateKey(new Date())));

    // Transgressions counters
    document.getElementById('transgressionList').addEventListener('click', async (e) => {
      const incBtn = e.target.closest('[data-transg-inc]');
      const decBtn = e.target.closest('[data-transg-dec]');
      if (!incBtn && !decBtn) return;
      const id = incBtn ? incBtn.getAttribute('data-transg-inc') : decBtn.getAttribute('data-transg-dec');
      const delta = incBtn ? 1 : -1;
      state.entry.transgressions = state.entry.transgressions || {};
      const next = Math.max(0, Number(state.entry.transgressions[id] || 0) + delta);
      state.entry.transgressions[id] = next;
      renderToday();
      await persistCurrentEntry();
    });

    // Daily note
    document.getElementById('dailyNoteInput').addEventListener('input', (e) => {
      state.entry.note = e.target.value;
      clearTimeout(state.noteSaveTimer);
      state.noteSaveTimer = setTimeout(() => persistCurrentEntry(), 450);
    });

    // Exercise toggles & minutes
    const exList = document.getElementById('exerciseList');
    exList.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-ex-toggle]');
      if (!btn) return;
      const id = btn.getAttribute('data-ex-toggle');
      state.entry.exercises = state.entry.exercises || {};
      const prev = state.entry.exercises[id] || { done: false, minutes: '' };
      state.entry.exercises[id] = { ...prev, done: !prev.done };
      await persistCurrentEntry();
      renderToday();
    });
    exList.addEventListener('change', async (e) => {
      const input = e.target.closest('[data-ex-min]');
      if (!input) return;
      const id = input.getAttribute('data-ex-min');
      state.entry.exercises = state.entry.exercises || {};
      const prev = state.entry.exercises[id] || { done: true, minutes: '' };
      const val = input.value.trim() === '' ? '' : Math.max(0, Math.min(600, parseInt(input.value, 10) || 0));
      state.entry.exercises[id] = { ...prev, done: true, minutes: val };
      await persistCurrentEntry();
    });

    // Sleep stepper & input
    async function setSleep(val) {
      if (val === '' || val === null) {
        state.entry.sleepHours = null;
      } else {
        const clamped = Math.max(0, Math.min(16, Math.round(Number(val) * 4) / 4));
        state.entry.sleepHours = clamped;
      }
      const sleepGoal = Number(state.settings.sleepGoal) || 7.5;
      document.getElementById('sleepInput').value = state.entry.sleepHours ?? '';
      document.getElementById('sleepProgressFill').style.width = `${state.entry.sleepHours ? Math.min(100, (state.entry.sleepHours / sleepGoal) * 100) : 0}%`;
      await persistCurrentEntry();
    }
    document.getElementById('sleepMinusBtn').addEventListener('click', () => {
      const curr = state.entry.sleepHours === null || state.entry.sleepHours === undefined ? Number(state.settings.sleepGoal) || 7.5 : Number(state.entry.sleepHours);
      setSleep(curr - 0.5);
    });
    document.getElementById('sleepPlusBtn').addEventListener('click', () => {
      const curr = state.entry.sleepHours === null || state.entry.sleepHours === undefined ? (Number(state.settings.sleepGoal) || 7.5) - 0.5 : Number(state.entry.sleepHours);
      setSleep(curr + 0.5);
    });
    document.getElementById('sleepInput').addEventListener('change', (e) => {
      setSleep(e.target.value.trim() === '' ? null : parseFloat(e.target.value));
    });

    // Weight
    document.getElementById('logWeightBtn').addEventListener('click', () => handleLogWeight(false));
    document.getElementById('weightInput').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (Number.isFinite(val) && val >= 40 && val <= 700) {
        updateBmiDisplay(val);
      } else if (e.target.value.trim() === '') {
        renderWeighInCard();
      }
    });
    document.getElementById('weightInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLogWeight(false);
    });
    document.getElementById('confirmWeightOverrideBtn').addEventListener('click', () => {
      if (state.pendingWeightValue !== null) {
        document.getElementById('weightInput').value = state.pendingWeightValue;
        handleLogWeight(true);
      }
    });
    document.getElementById('cancelWeightOverrideBtn').addEventListener('click', () => {
      document.getElementById('weightGuardAlert').classList.add('hidden');
      state.pendingWeightValue = null;
    });
    document.getElementById('clearWeightBtn').addEventListener('click', async () => {
      state.entry.weightLbs = null;
      await persistCurrentEntry();
      renderWeighInCard();
      showToast('Cleared weigh-in for this day');
    });

    // Progress range & calendar
    document.querySelectorAll('[data-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.range = btn.getAttribute('data-range');
        renderProgress();
      });
    });
    document.getElementById('calPrevBtn').addEventListener('click', () => {
      state.calendarMonth = new Date(state.calendarMonth.getFullYear(), state.calendarMonth.getMonth() - 1, 1);
      renderCalendar();
    });
    document.getElementById('calNextBtn').addEventListener('click', () => {
      state.calendarMonth = new Date(state.calendarMonth.getFullYear(), state.calendarMonth.getMonth() + 1, 1);
      renderCalendar();
    });
    document.getElementById('calendarGrid').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-cal-date]');
      if (!btn || btn.disabled) return;
      const key = btn.getAttribute('data-cal-date');
      await selectDate(key);
      switchTab('today');
    });

    // Settings: Transgressions CRUD
    document.getElementById('settingsTransgList').addEventListener('change', async (e) => {
      const input = e.target.closest('[data-transg-rename]');
      if (!input) return;
      const id = input.getAttribute('data-transg-rename');
      const name = input.value.trim();
      if (!name) return renderSettings();
      const item = state.settings.transgressions.find((t) => t.id === id);
      if (item) {
        item.name = name;
        await TrackerDB.setSetting('transgressions', state.settings.transgressions);
        showToast('Updated item name');
      }
    });
    document.getElementById('settingsTransgList').addEventListener('click', async (e) => {
      const del = e.target.closest('[data-transg-del]');
      if (!del) return;
      const id = del.getAttribute('data-transg-del');
      if (state.settings.transgressions.length <= 1) return;
      state.settings.transgressions = state.settings.transgressions.filter((t) => t.id !== id);
      await TrackerDB.setSetting('transgressions', state.settings.transgressions);
      renderSettings();
      showToast('Removed item');
    });
    document.getElementById('addTransgForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('newTransgInput');
      const name = input.value.trim();
      if (!name) return;
      state.settings.transgressions.push({ id: slugify(name), name });
      await TrackerDB.setSetting('transgressions', state.settings.transgressions);
      input.value = '';
      renderSettings();
      showToast(`Added "${name}"`);
    });

    // Settings: Goals & Height
    async function saveHeight() {
      const ft = Math.max(3, Math.min(8, parseInt(document.getElementById('heightFeetInput').value, 10) || 5));
      const inches = Math.max(0, Math.min(11, parseInt(document.getElementById('heightInchesInput').value, 10) || 0));
      state.settings.heightFeet = ft;
      state.settings.heightInches = inches;
      document.getElementById('heightFeetInput').value = ft;
      document.getElementById('heightInchesInput').value = inches;
      await Promise.all([
        TrackerDB.setSetting('heightFeet', ft),
        TrackerDB.setSetting('heightInches', inches)
      ]);
      showToast(`Height set to ${ft}' ${inches}"`);
    }
    document.getElementById('heightFeetInput').addEventListener('change', saveHeight);
    document.getElementById('heightInchesInput').addEventListener('change', saveHeight);

    document.getElementById('sleepGoalInput').addEventListener('change', async (e) => {
      const val = Math.max(4, Math.min(12, parseFloat(e.target.value) || 7.5));
      state.settings.sleepGoal = val;
      await TrackerDB.setSetting('sleepGoal', val);
      showToast(`Sleep goal set to ${val} hrs`);
    });
    document.getElementById('exerciseGoalsList').addEventListener('change', async (e) => {
      const input = e.target.closest('[data-ex-goal]');
      if (!input) return;
      const id = input.getAttribute('data-ex-goal');
      const goal = Math.max(1, Math.min(7, parseInt(input.value, 10) || 1));
      const ex = state.settings.exercises.find((item) => item.id === id);
      if (ex) {
        ex.weeklyGoal = goal;
        await TrackerDB.setSetting('exercises', state.settings.exercises);
        showToast(`${ex.name} goal: ${goal}/week`);
      }
    });

    // Settings: Google Sheets sync
    document.getElementById('saveSheetsUrlBtn').addEventListener('click', async () => {
      const url = document.getElementById('sheetsUrlInput').value.trim();
      state.settings.sheetsWebhookUrl = url;
      await TrackerDB.setSetting('sheetsWebhookUrl', url);
      renderSettings();
      updateHeader();
      showToast(url ? 'Google Sheets URL saved' : 'Disconnected Google Sheets');
    });
    document.getElementById('testSheetsBtn').addEventListener('click', async () => {
      const url = document.getElementById('sheetsUrlInput').value.trim();
      try {
        await SheetsSync.testConnection(url);
        showToast('Connection to Google Sheets works!');
      } catch (err) {
        showToast(`Test failed: ${err.message}`);
      }
    });
    document.getElementById('syncAllBtn').addEventListener('click', async () => {
      const url = (document.getElementById('sheetsUrlInput').value || state.settings.sheetsWebhookUrl || '').trim();
      if (!url) {
        showToast('Save your Apps Script URL first.');
        return;
      }
      try {
        await SheetsSync.pushAll(url, state.allEntries, state.settings);
        showToast(`Synced ${state.allEntries.length} day(s) to Sheets`);
      } catch (err) {
        showToast(`Sync failed: ${err.message}`);
      }
    });

    // Export / Import / Reset
    document.getElementById('exportCsvBtn').addEventListener('click', async () => {
      const csv = await TrackerDB.exportCsv();
      downloadFile(`daily-tracker-${toDateKey(new Date())}.csv`, csv, 'text/csv;charset=utf-8');
      showToast('Exported CSV file');
    });
    document.getElementById('exportJsonBtn').addEventListener('click', async () => {
      const json = await TrackerDB.exportJson();
      downloadFile(`daily-tracker-backup-${toDateKey(new Date())}.json`, json, 'application/json');
      showToast('Exported JSON backup');
    });
    document.getElementById('importJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const count = await TrackerDB.importJson(text);
        state.settings = await TrackerDB.getSettings();
        state.allEntries = await TrackerDB.getAllEntries();
        state.entry = await TrackerDB.getEntry(state.selectedDate);
        applyTheme();
        renderSettings();
        showToast(`Imported ${count} day(s)`);
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      } finally {
        e.target.value = '';
      }
    });
    document.getElementById('clearAllDataBtn').addEventListener('click', async () => {
      if (!window.confirm('Erase all locally stored entries and reset settings on this device? Export a backup first if needed.')) return;
      await TrackerDB.clearAllData();
      state.settings = await TrackerDB.getSettings();
      state.allEntries = [];
      state.entry = await TrackerDB.getEntry(state.selectedDate);
      applyTheme();
      renderSettings();
      showToast('Local data reset');
    });

    // PWA install prompt capture
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      document.getElementById('installBtn').classList.remove('hidden');
    });
    window.addEventListener('appinstalled', () => {
      document.getElementById('installBtn').classList.add('hidden');
      showToast('Installed on home screen!');
    });
  }

  // ---------- Init ----------
  async function init() {
    state.settings = await TrackerDB.getSettings();
    state.allEntries = await TrackerDB.getAllEntries();
    state.entry = await TrackerDB.getEntry(state.selectedDate);

    applyTheme();
    bindEvents();
    updateHeader();
    renderToday();

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init().catch((err) => {
    console.error('Failed to initialize app:', err);
    showToast('Storage unavailable in this browser mode.');
  });
})();
