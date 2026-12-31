/**
 * Main controller for Daily Behavior & Health Tracker PWA.
 */
(function () {
  const THEME_COLORS = {
    light: { sage: '#2e7d5b', sky: '#256ea8', coral: '#c85c42' },
    dark: { sage: '#0f1412', sky: '#0f1318', coral: '#151211' }
  };

  const CHARACTERS = [
    { rank: 1, name: 'Hercules', desc: '52 weeks conquered; twelve labors complete and legendary status achieved.' },
    { rank: 2, name: 'Apollo', desc: 'The classical ideal of health, vitality, and athletic form.' },
    { rank: 3, name: 'Atlas', desc: 'Carrying the weight of the world on broad, conditioned shoulders.' },
    { rank: 4, name: 'Achilles', desc: 'Peak warrior conditioning and unmatched agility.' },
    { rank: 5, name: 'Charles Atlas', desc: 'Going from heavy slug to king of the beach.' },
    { rank: 6, name: 'Steve Reeves (Hercules)', desc: 'The classic silver-screen standard of male symmetry and strength.' },
    { rank: 7, name: 'Superman (George Reeves / Christopher Reeve)', desc: 'Faster than a speeding bullet, stronger than a locomotive.' },
    { rank: 8, name: 'Joe DiMaggio', desc: 'Effortless grace, poise, and Hall of Fame consistency.' },
    { rank: 9, name: 'Bruce Lee', desc: 'Pure speed, zero wasted motion, and razor-sharp focus.' },
    { rank: 10, name: 'Jack LaLanne', desc: 'The godfather of fitness; proving age is just a number.' },
    { rank: 11, name: 'Arnold Schwarzenegger (Pumping Iron Era)', desc: 'Golden-era bodybuilding discipline.' },
    { rank: 12, name: 'Jim Brown', desc: 'Unstoppable power, speed, and dominance.' },
    { rank: 13, name: 'Muhammad Ali', desc: 'Floating like a butterfly, stinging like a bee; light on your feet.' },
    { rank: 14, name: 'Flash Gordon', desc: 'Classic sci-fi hero energy and peak conditioning.' },
    { rank: 15, name: 'Tarzan (Johnny Weissmuller)', desc: 'Olympic swimmer physique; agile and strong.' },
    { rank: 16, name: 'Rocky Marciano', desc: 'Undefeated work ethic; 49-0 against temptation.' },
    { rank: 17, name: 'Popeye the Sailor', desc: 'Eating your spinach and watching the forearms pop.' },
    { rank: 18, name: 'Charles Bronson', desc: 'Quiet, stoic, and relentlessly consistent.' },
    { rank: 19, name: 'Lee Marvin', desc: 'Tough as nails and zero tolerance for excuses.' },
    { rank: 20, name: 'Theodore Roosevelt', desc: 'Living the "strenuous life" with boundless energy.' },
    { rank: 21, name: 'Burt Lancaster', desc: 'Former circus acrobat; moving with strength and grace.' },
    { rank: 22, name: 'Kirk Douglas (Spartacus)', desc: 'Forging serious strength and endurance.' },
    { rank: 23, name: 'Charlton Heston', desc: 'Commanding presence and rock-solid discipline.' },
    { rank: 24, name: 'Steve McQueen', desc: '"The King of Cool"—lean, fast, and effortlessly athletic.' },
    { rank: 25, name: 'Paul Newman', desc: 'Classic cool, bright eyes, and timeless fitness.' },
    { rank: 26, name: 'Clint Eastwood (Dirty Harry Era)', desc: "Lean, mean, and making the scale's day." },
    { rank: 27, name: 'George Foreman', desc: 'Halfway there; knocking out fat and grilling lean meats.' },
    { rank: 28, name: 'Sean Connery (007 Era)', desc: 'Looking sharp and tailored in every outfit.' },
    { rank: 29, name: 'James Garner (Jim Rockford)', desc: 'Smart, resourceful, and staying out of trouble at the dinner table.' },
    { rank: 30, name: 'Frank Sinatra', desc: 'Doing the diet "My Way" and seeing real results.' },
    { rank: 31, name: 'Johnny Carson', desc: 'Smooth, sharp, and hitting every weekly mark effortlessly.' },
    { rank: 32, name: 'Humphrey Bogart', desc: 'Cool, collected, and disciplined under pressure.' },
    { rank: 33, name: 'John Wayne', desc: 'True grit; walking tall and sticking to your code.' },
    { rank: 34, name: 'Barney Rubble (The Flintstones)', desc: 'Leaner, sharper, and keeping up with the pace.' },
    { rank: 35, name: 'Archie Bunker (All in the Family)', desc: 'Leaving the bad habits behind in the armchair.' },
    { rank: 36, name: 'Raymond Burr (Perry Mason)', desc: 'Making an airtight case for healthy eating.' },
    { rank: 37, name: 'Yogi Bear', desc: 'Staying disciplined and leaving the pic-a-nic baskets alone.' },
    { rank: 38, name: 'John Candy', desc: 'Big heart, unstoppable enthusiasm, and shedding the extra weight.' },
    { rank: 39, name: 'Bluto (Popeye)', desc: 'Big, burly, and starting to turn the bulk into muscle.' },
    { rank: 40, name: 'Winston Churchill', desc: '"Never, never, never give up"—13 weeks of pure grit.' },
    { rank: 41, name: 'Dom DeLuise', desc: 'Bringing great humor while trimming down the portions.' },
    { rank: 42, name: 'Babe Ruth', desc: 'Still swinging for the fences, just laying off the ballpark hot dogs.' },
    { rank: 43, name: 'Fred Flintstone (The Flintstones)', desc: 'Yabba-dabba-doing the daily meal prep.' },
    { rank: 44, name: 'Lou Costello (Abbott & Costello)', desc: 'Picking up the pace and dropping the excess baggage.' },
    { rank: 45, name: 'Orson Welles', desc: 'Two months in; cutting back on the champagne and rich dinners.' },
    { rank: 46, name: 'Alfred Hitchcock', desc: 'Mastering the suspense of the weekly weigh-in.' },
    { rank: 47, name: 'Wimpy (Popeye)', desc: "Trading Tuesday's hamburgers for lean protein today." },
    { rank: 48, name: 'Jackie Gleason (Ralph Kramden) (The Honeymooners)', desc: 'No more empty promises; actually sticking to the plan.' },
    { rank: 49, name: 'Oliver Hardy (Laurel & Hardy)', desc: 'Getting out of another fine mess with the scale.' },
    { rank: 50, name: "Sgt. Schultz (Hogan's Heroes)", desc: '"I know nothing!"—except how to track calories now.' },
    { rank: 51, name: 'Chief Wiggum (The Simpsons)', desc: 'Slowly putting down the donuts.' },
    { rank: 52, name: 'Jabba the Hutt (Star Wars)', desc: 'Ground zero; logging week one on the board.' }
  ];

  const state = {
    activeTab: 'today',
    range: 'week',
    selectedDate: toDateKey(new Date()),
    calendarMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    verseOffset: 0,
    settings: null,
    entry: null,
    allEntries: [],
    bpReadings: [],
    bpSys: 130,
    bpDia: 80,
    pendingWeightValue: null,
    deferredInstallPrompt: null,
    noteSaveTimer: null,
    toastTimer: null
  };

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
    const day = d.getDay();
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

  function getWeekExerciseCount(anchorKey) {
    const mon = getMondayKey(anchorKey);
    const sun = addDays(mon, 6);
    let count = 0;
    for (const entry of state.allEntries) {
      if (entry.date < mon || entry.date > sun) continue;
      for (const ex of state.settings.exercises) {
        if (entry.exercises?.[ex.id]?.done) count++;
      }
    }
    return count;
  }

  function computeCleanStreak() {
    const map = new Map(state.allEntries.map((e) => [e.date, e]));
    const today = toDateKey(new Date());
    let streak = 0;
    let cursor = today;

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

  function getCharacterByRank(rank) {
    const r = Math.max(1, Math.min(52, Number(rank) || 52));
    return CHARACTERS.find((c) => c.rank === r) || CHARACTERS[CHARACTERS.length - 1];
  }

  function getTierColors(rank) {
    if (rank <= 10) return { bg: '#fdf3d7', fg: '#9a6b00', ring: '#e0b43f' };
    if (rank <= 25) return { bg: '#edf1f5', fg: '#44546a', ring: '#9aa8b8' };
    if (rank <= 40) return { bg: '#f6ebe2', fg: '#8c5328', ring: '#c68958' };
    return { bg: '#f3e9e9', fg: '#7c4444', ring: '#bd8a8a' };
  }

  function renderCharacterCard() {
    const rank = Math.max(1, Math.min(52, Number(state.settings.characterRank) || 52));
    const char = getCharacterByRank(rank);
    const colors = getTierColors(rank);
    const badge = document.getElementById('characterBadge');
    badge.innerHTML = `
      <svg viewBox="0 0 56 56" width="54" height="54">
        <rect x="2" y="2" width="52" height="52" rx="14" fill="${colors.bg}" stroke="${colors.ring}" stroke-width="2.5"/>
        <text x="28" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="${colors.fg}" font-family="Inter, sans-serif">RANK</text>
        <text x="28" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="${colors.fg}" font-family="Inter, sans-serif">#${rank}</text>
      </svg>
    `;
    document.getElementById('characterName').textContent = char.name;
    document.getElementById('characterDesc').textContent = char.desc;
    const rankStreak = Number(state.settings.rankStreak) || 0;
    document.getElementById('characterStreakLine').textContent = rank === 1
      ? 'Top rank achieved!'
      : `${rankStreak}/7 non-negative days to rank up`;
  }

  async function recalculateFoodBalance(options = {}) {
    const persistPastEntries = options.persistPastEntries !== false;
    const today = toDateKey(new Date());
    const startDate = state.settings.foodBalanceStartDate || '2026-12-26';
    const yesterday = addDays(today, -1);
    const streakGoal = Math.max(1, Number(state.settings.cleanStreakGoal) || 3);
    const exGoal = Math.max(1, Number(state.settings.exerciseBonusGoal) || 4);
    const entryMap = new Map(state.allEntries.map((e) => [e.date, e]));

    // Ensure any currently open unsaved edits on state.entry are reflected
    if (state.entry && state.entry.date) {
      entryMap.set(state.entry.date, state.entry);
    }

    let balance = 0;
    let cleanStreak = 0;
    let rankStreak = 0;
    let rank = 52;
    const awardedWeeks = new Set();
    const weekWorkouts = new Map();

    // Count workouts per Mon-Sun week across all known entries
    for (const entry of entryMap.values()) {
      if (entry.date < startDate || entry.date > today) continue;
      const mon = getMondayKey(entry.date);
      let dayCount = 0;
      for (const ex of state.settings.exercises) {
        if (entry.exercises?.[ex.id]?.done) dayCount += 1;
      }
      if (dayCount > 0) {
        weekWorkouts.set(mon, (weekWorkouts.get(mon) || 0) + dayCount);
      }
    }

    let cursor = startDate;
    const entriesToUpdate = [];

    // Replay finalized days: startDate through yesterday
    while (cursor <= yesterday) {
      const entry = entryMap.get(cursor);
      const penalties = entry ? getTotalTransgressions(entry) : 0;

      balance -= penalties;

      if (penalties === 0) {
        cleanStreak += 1;
        if (cleanStreak >= streakGoal) {
          balance += 1;
          cleanStreak = 0;
        }
      } else {
        cleanStreak = 0;
      }

      // Mon-Sun exercise bonus: award +1 once a week reaches exGoal total workouts
      const weekKey = getMondayKey(cursor);
      if (!awardedWeeks.has(weekKey) && (weekWorkouts.get(weekKey) || 0) >= exGoal) {
        // Check if bonus was reached on or before this cursor day
        let running = 0;
        let d = weekKey < startDate ? startDate : weekKey;
        while (d <= cursor) {
          const e = entryMap.get(d);
          if (e) {
            for (const ex of state.settings.exercises) {
              if (e.exercises?.[ex.id]?.done) running += 1;
            }
          }
          d = addDays(d, 1);
        }
        if (running >= exGoal) {
          balance += 1;
          awardedWeeks.add(weekKey);
        }
      }

      if (balance >= 0) {
        rankStreak += 1;
        if (rankStreak >= 7) {
          if (rank > 1) rank -= 1;
          rankStreak = 0;
        }
      } else {
        rankStreak = 0;
        if (rank < 52) rank += 1;
      }

      if (persistPastEntries && entry && entry.foodBalance !== balance) {
        entry.foodBalance = balance;
        entriesToUpdate.push(entry);
      }

      cursor = addDays(cursor, 1);
    }

    // Apply today's penalties and immediate Mon-Sun exercise bonus (do NOT count today toward 3-day clean streak until after midnight)
    const todayEntry = entryMap.get(today);
    if (today >= startDate) {
      const todayPenalties = todayEntry ? getTotalTransgressions(todayEntry) : 0;
      balance -= todayPenalties;

      const todayWeek = getMondayKey(today);
      if (!awardedWeeks.has(todayWeek) && (weekWorkouts.get(todayWeek) || 0) >= exGoal) {
        balance += 1;
        awardedWeeks.add(todayWeek);
      }
    }

    const weeksArr = Array.from(awardedWeeks).sort();
    state.settings.foodBalance = balance;
    state.settings.nonNegStreak = cleanStreak;
    state.settings.rankStreak = rankStreak;
    state.settings.characterRank = rank;
    state.settings.lastEvaluatedDate = yesterday >= startDate ? yesterday : addDays(startDate, -1);
    state.settings.exerciseBonusWeeks = weeksArr;

    if (entriesToUpdate.length > 0) {
      for (const e of entriesToUpdate) {
        await TrackerDB.saveEntry(e);
      }
    }

    await Promise.all([
      TrackerDB.setSetting('foodBalance', balance),
      TrackerDB.setSetting('nonNegStreak', cleanStreak),
      TrackerDB.setSetting('rankStreak', rankStreak),
      TrackerDB.setSetting('characterRank', rank),
      TrackerDB.setSetting('lastEvaluatedDate', state.settings.lastEvaluatedDate),
      TrackerDB.setSetting('exerciseBonusWeeks', weeksArr)
    ]);

    if (entriesToUpdate.length > 0) {
      state.allEntries = await TrackerDB.getAllEntries();
    }
  }

  async function autoSyncPastDays() {
    const url = (state.settings.sheetsWebhookUrl || '').trim();
    if (!url || !navigator.onLine) return;

    const today = toDateKey(new Date());
    const unsyncedEntries = state.allEntries.filter((e) => e.date < today && hasAnyData(e) && !e.syncedAt);
    const unsyncedBp = state.bpReadings.filter((r) => r.date < today && !r.syncedAt);

    if (unsyncedEntries.length === 0 && unsyncedBp.length === 0) return;

    try {
      await SheetsSync.pushAll(url, unsyncedEntries, state.settings, unsyncedBp);
      const nowIso = new Date().toISOString();
      for (const e of unsyncedEntries) {
        await TrackerDB.markEntrySynced(e.date, nowIso);
        e.syncedAt = nowIso;
      }
      if (unsyncedBp.length > 0) {
        await TrackerDB.markBpReadingsSynced(unsyncedBp.map((r) => r.id), nowIso);
        unsyncedBp.forEach((r) => { r.syncedAt = nowIso; });
      }
      await TrackerDB.setSetting('lastSyncAt', nowIso);
      state.settings.lastSyncAt = nowIso;
      updateSaveStatus(`Synced ${unsyncedEntries.length} past day(s)`);
    } catch {
      updateSaveStatus('Saved locally (next-day sync pending)');
    }
  }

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

  async function persistCurrentEntry(options = {}) {
    state.entry.foodBalance = Number(state.settings.foodBalance) || 0;
    const saved = await TrackerDB.saveEntry(state.entry);
    state.entry = saved;
    const idx = state.allEntries.findIndex((e) => e.date === saved.date);
    if (idx >= 0) state.allEntries[idx] = saved;
    else {
      state.allEntries.push(saved);
      state.allEntries.sort((a, b) => a.date.localeCompare(b.date));
    }
    updateSaveStatus('Saved locally (syncs next day)');
    updateHeader();
    if (options.refreshProgress !== false && state.activeTab === 'progress') {
      renderProgress();
    }
  }

  function updateSaveStatus(text) {
    const line = document.getElementById('saveStatusLine');
    const url = (state.settings.sheetsWebhookUrl || '').trim();
    if (text) line.textContent = text;
    else if (url) line.textContent = 'Saved locally · Finalized row syncs next day';
    else line.textContent = 'Saved locally in IndexedDB';
  }

  function updateHeader() {
    const titleEl = document.getElementById('pageTitle');
    const subEl = document.getElementById('pageSubtitle');
    const streak = computeCleanStreak();
    if (state.activeTab === 'today') {
      titleEl.textContent = 'Today';
      subEl.textContent = streak > 0 ? `${streak}-day clean streak · Keep going` : 'Log your habits one day at a time';
    } else if (state.activeTab === 'progress') {
      titleEl.textContent = 'Progress';
      subEl.textContent = 'Summaries, goals, trends & calendar';
    } else {
      titleEl.textContent = 'Settings';
      subEl.textContent = 'Customize items, goals & database';
    }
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

  function renderBpCard() {
    document.getElementById('bpSysVal').textContent = state.bpSys;
    document.getElementById('bpDiaVal').textContent = state.bpDia;
    const pp = state.bpSys - state.bpDia;
    document.getElementById('bpPulsePressurePill').textContent = `PP: ${pp}`;

    const listEl = document.getElementById('bpReadingsList');
    const todays = state.bpReadings.filter((r) => r.date === state.selectedDate);
    if (todays.length === 0) {
      listEl.innerHTML = '';
      return;
    }
    listEl.innerHTML = todays.slice().reverse().map((r) => {
      const timeStr = new Date(r.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      return `
        <div class="bp-log-item">
          <div>
            <strong>${r.systolic}/${r.diastolic} mmHg</strong>
            <span class="bp-log-meta"> · PP ${r.pulsePressure} · ${timeStr}</span>
          </div>
          <button type="button" class="mini-del-btn" data-bp-del="${escapeHtml(r.id)}" aria-label="Delete reading">×</button>
        </div>
      `;
    }).join('');
  }

  function renderVerse() {
    const verse = Verses.getForDate(state.selectedDate, state.verseOffset);
    document.getElementById('verseText').textContent = `"${verse.text}"`;
    document.getElementById('verseRef').textContent = `— ${verse.ref}`;
    document.getElementById('resetVerseBtn').classList.toggle('hidden', state.verseOffset === 0);
  }

  function renderFoodBalance() {
    const balance = Number(state.settings.foodBalance) || 0;
    const scoreEl = document.getElementById('foodBalanceValue');
    scoreEl.textContent = balance > 0 ? `+${balance}` : String(balance);
    scoreEl.className = 'balance-score';
    if (balance > 0) scoreEl.classList.add('positive');
    else if (balance < 0) scoreEl.classList.add('negative');

    const streakGoal = Math.max(1, Number(state.settings.cleanStreakGoal) || 3);
    const nonNegStreak = Number(state.settings.nonNegStreak) || 0;
    document.getElementById('streakBonusChip').textContent = `Streak: ${nonNegStreak}/${streakGoal}d`;

    const exGoal = Math.max(1, Number(state.settings.exerciseBonusGoal) || 4);
    const exCount = getWeekExerciseCount(state.selectedDate);
    document.getElementById('exerciseBonusChip').textContent = `Wk Ex: ${exCount}/${exGoal}`;
  }

  function renderToday() {
    renderVerse();
    renderCharacterCard();
    renderFoodBalance();

    const today = toDateKey(new Date());
    document.getElementById('selectedDateLabel').textContent = formatDisplayDate(state.selectedDate);
    document.getElementById('jumpTodayBtn').classList.toggle('hidden', state.selectedDate === today);
    document.getElementById('nextDayBtn').disabled = state.selectedDate >= today;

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
      cleanBadge.textContent = `${total} penalt${total === 1 ? 'y' : 'ies'} logged`;
      cleanBadge.className = 'status-badge bad';
    }

    document.getElementById('dailyNoteInput').value = state.entry.note || '';
    renderBpCard();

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

    const sleepGoal = Number(state.settings.sleepGoal) || 7.5;
    document.getElementById('sleepGoalHint').textContent = `Goal: ${sleepGoal} hrs / night`;
    const sleepVal = state.entry.sleepHours;
    document.getElementById('sleepInput').value = sleepVal !== null && sleepVal !== undefined ? sleepVal : '';
    const pct = sleepVal ? Math.min(100, (Number(sleepVal) / sleepGoal) * 100) : 0;
    document.getElementById('sleepProgressFill').style.width = `${pct}%`;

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

    input.value = currentW !== null && currentW !== undefined ? Number(currentW).toFixed(1) : '';
    clearBtn.classList.toggle('hidden', currentW === null || currentW === undefined);

    if (currentW !== null && currentW !== undefined) {
      const wStr = Number(currentW).toFixed(1);
      const bmi = TrackerDB.computeBmi(currentW, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      meta.textContent = prev ? `Logged ${wStr} lb${bmiText}` : `Logged today: ${wStr} lb${bmiText}`;
      pill.textContent = 'Logged';
      pill.className = 'meta-pill ok';
      updateBmiDisplay(currentW);
    } else if (nearby) {
      const absDays = Math.abs(nearby.diffDays);
      const wStr = Number(nearby.entry.weightLbs).toFixed(1);
      const bmi = TrackerDB.computeBmi(nearby.entry.weightLbs, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      meta.textContent = nearby.diffDays > 0
        ? `Last weighed ${absDays} day${absDays === 1 ? '' : 's'} ago · ${wStr} lb${bmiText}`
        : `Weigh-in logged ${absDays} day${absDays === 1 ? '' : 's'} later · ${wStr} lb${bmiText}`;
      pill.textContent = nearby.diffDays > 0 ? `${absDays}/7 days` : 'Within 7d';
      pill.className = 'meta-pill warn';
      updateBmiDisplay(nearby.entry.weightLbs);
    } else if (prev) {
      const diffDays = daysBetween(prev.date, state.selectedDate);
      const wStr = Number(prev.weightLbs).toFixed(1);
      const bmi = TrackerDB.computeBmi(prev.weightLbs, state.settings);
      const bmiText = bmi ? ` · ${bmi.label}` : '';
      meta.textContent = `Last weighed ${diffDays} day${diffDays === 1 ? '' : 's'} ago · ${wStr} lb${bmiText}`;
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
          ? `You already weighed in ${absDays} day${absDays === 1 ? '' : 's'} ago (${Number(nearby.entry.weightLbs).toFixed(1)} lb on ${nearby.entry.date}). Weigh-ins are limited to once every 7 days.`
          : `You already have a weigh-in ${absDays} day${absDays === 1 ? '' : 's'} later (${Number(nearby.entry.weightLbs).toFixed(1)} lb on ${nearby.entry.date}).`;
        document.getElementById('weightGuardAlert').classList.remove('hidden');
        return;
      }
    }

    state.entry.weightLbs = rounded;
    state.pendingWeightValue = null;
    document.getElementById('weightGuardAlert').classList.add('hidden');
    await persistCurrentEntry();
    renderWeighInCard();
    showToast(`Saved ${rounded.toFixed(1)} lb`);
  }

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

    const sleepVals = filtered.map((e) => e.sleepHours).filter((v) => v !== null && v !== undefined && v !== '').map(Number);
    const avgSleep = sleepVals.length ? sleepVals.reduce((a, b) => a + b, 0) / sleepVals.length : null;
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

    const weightPts = getFilteredEntries().filter((e) => e.weightLbs !== null && e.weightLbs !== undefined).map((e) => ({ date: e.date, value: Number(e.weightLbs) }));
    if (weightPts.length >= 2) {
      const latest = weightPts[weightPts.length - 1].value;
      const delta = latest - weightPts[0].value;
      const bmi = TrackerDB.computeBmi(latest, state.settings);
      document.getElementById('statWeightDelta').textContent = `${delta > 0 ? '+' : ''}${delta.toFixed(1)} lb`;
      document.getElementById('statWeightRange').textContent = bmi ? `${latest} lb · ${bmi.label}` : `${weightPts[0].value} → ${latest}`;
    } else if (weightPts.length === 1) {
      const latest = weightPts[0].value;
      const bmi = TrackerDB.computeBmi(latest, state.settings);
      document.getElementById('statWeightDelta').textContent = `${latest} lb`;
      document.getElementById('statWeightRange').textContent = bmi ? bmi.label : '1 weigh-in';
    } else {
      document.getElementById('statWeightDelta').textContent = '—';
      document.getElementById('statWeightRange').textContent = 'Log weekly';
    }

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

    document.getElementById('weightChartSub').textContent = weightPts.length ? `${weightPts.length} entries` : '';
    TrackerCharts.renderWeightLine(document.getElementById('weightChartContainer'), weightPts);

    const sleepSeries = filtered.filter((e) => e.sleepHours !== null && e.sleepHours !== undefined && e.sleepHours !== '').map((e) => ({ date: e.date, value: Number(e.sleepHours) }));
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
      return { date: e.date, value: count, color: count > 0 ? 'var(--danger)' : 'var(--ok)' };
    });
    const totalTransgSum = transgSeries.reduce((s, d) => s + d.value, 0);
    document.getElementById('transgChartSub').textContent = transgSeries.length ? `${totalTransgSum} total` : '';
    TrackerCharts.renderBars(document.getElementById('transgChartContainer'), transgSeries, {
      label: 'Daily food penalties chart',
      minMax: 3,
      unit: '',
      emptyText: 'Log a day to see your food penalties chart.'
    });

    renderCalendar();
  }

  function renderCalendar() {
    const year = state.calendarMonth.getFullYear();
    const month = state.calendarMonth.getMonth();
    const today = toDateKey(new Date());
    document.getElementById('calendarHeading').textContent = state.calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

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
      if (isFuture) cls += ' future';
      else if (entry && hasAnyData(entry)) {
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

  function renderSettings() {
    applyTheme();
    document.getElementById('heightFeetInput').value = state.settings.heightFeet ?? 5;
    document.getElementById('heightInchesInput').value = state.settings.heightInches ?? 10;
    document.getElementById('sleepGoalInput').value = state.settings.sleepGoal;
    document.getElementById('cleanStreakGoalInput').value = state.settings.cleanStreakGoal ?? 3;
    document.getElementById('exerciseBonusGoalInput').value = state.settings.exerciseBonusGoal ?? 4;
    document.getElementById('rankIndexInput').value = state.settings.characterRank ?? 52;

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

  function bindEvents() {
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      updateTheme(state.settings.theme === 'light' ? 'dark' : 'light');
    });
    document.getElementById('themeLightBtn').addEventListener('click', () => updateTheme('light'));
    document.getElementById('themeDarkBtn').addEventListener('click', () => updateTheme('dark'));
    document.querySelectorAll('.swatch').forEach((btn) => {
      btn.addEventListener('click', () => updateAccent(btn.getAttribute('data-accent')));
    });

    document.getElementById('installBtn').addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const choice = await state.deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') document.getElementById('installBtn').classList.add('hidden');
      state.deferredInstallPrompt = null;
    });

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('nextVerseBtn').addEventListener('click', () => {
      state.verseOffset += 1;
      renderVerse();
    });
    document.getElementById('resetVerseBtn').addEventListener('click', () => {
      state.verseOffset = 0;
      renderVerse();
    });

    document.getElementById('prevDayBtn').addEventListener('click', () => selectDate(addDays(state.selectedDate, -1)));
    document.getElementById('nextDayBtn').addEventListener('click', () => selectDate(addDays(state.selectedDate, 1)));
    document.getElementById('jumpTodayBtn').addEventListener('click', () => selectDate(toDateKey(new Date())));

    document.getElementById('transgressionList').addEventListener('click', async (e) => {
      const incBtn = e.target.closest('[data-transg-inc]');
      const decBtn = e.target.closest('[data-transg-dec]');
      if (!incBtn && !decBtn) return;
      const id = incBtn ? incBtn.getAttribute('data-transg-inc') : decBtn.getAttribute('data-transg-dec');
      const delta = incBtn ? 1 : -1;
      state.entry.transgressions = state.entry.transgressions || {};
      const oldVal = Number(state.entry.transgressions[id] || 0);
      const next = Math.max(0, oldVal + delta);
      state.entry.transgressions[id] = next;

      await persistCurrentEntry();
      await recalculateFoodBalance({ persistPastEntries: true });
      renderToday();
    });

    document.getElementById('dailyNoteInput').addEventListener('input', (e) => {
      state.entry.note = e.target.value;
      clearTimeout(state.noteSaveTimer);
      state.noteSaveTimer = setTimeout(() => persistCurrentEntry(), 450);
    });

    document.getElementById('bpSysMinusBtn').addEventListener('click', () => {
      state.bpSys = Math.max(50, state.bpSys - 1);
      renderBpCard();
    });
    document.getElementById('bpSysPlusBtn').addEventListener('click', () => {
      state.bpSys = Math.min(260, state.bpSys + 1);
      renderBpCard();
    });
    document.getElementById('bpDiaMinusBtn').addEventListener('click', () => {
      state.bpDia = Math.max(30, state.bpDia - 1);
      renderBpCard();
    });
    document.getElementById('bpDiaPlusBtn').addEventListener('click', () => {
      state.bpDia = Math.min(180, state.bpDia + 1);
      renderBpCard();
    });
    document.getElementById('bpEnterBtn').addEventListener('click', async () => {
      const saved = await TrackerDB.saveBpReading({
        date: state.selectedDate,
        timestamp: new Date().toISOString(),
        systolic: state.bpSys,
        diastolic: state.bpDia
      });
      state.bpReadings.push(saved);
      renderBpCard();
      showToast(`Logged BP ${saved.systolic}/${saved.diastolic} (PP ${saved.pulsePressure})`);
    });
    document.getElementById('bpReadingsList').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-bp-del]');
      if (!btn) return;
      const id = btn.getAttribute('data-bp-del');
      await TrackerDB.deleteBpReading(id);
      state.bpReadings = state.bpReadings.filter((r) => r.id !== id);
      renderBpCard();
      showToast('Removed reading');
    });

    const exList = document.getElementById('exerciseList');
    exList.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-ex-toggle]');
      if (!btn) return;
      const id = btn.getAttribute('data-ex-toggle');
      state.entry.exercises = state.entry.exercises || {};
      const prev = state.entry.exercises[id] || { done: false, minutes: '' };
      state.entry.exercises[id] = { ...prev, done: !prev.done };
      await persistCurrentEntry();
      const prevBal = state.settings.foodBalance;
      await recalculateFoodBalance({ persistPastEntries: true });
      if (state.settings.foodBalance > prevBal) {
        showToast('Weekly exercise goal hit! +1 Food Balance');
      }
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

    async function setSleep(val) {
      if (val === '' || val === null) state.entry.sleepHours = null;
      else state.entry.sleepHours = Math.max(0, Math.min(16, Math.round(Number(val) * 4) / 4));
      const sleepGoal = Number(state.settings.sleepGoal) || 7.5;
      document.getElementById('sleepInput').value = state.entry.sleepHours ?? '';
      document.getElementById('sleepProgressFill').style.width = `${state.entry.sleepHours ? Math.min(100, (state.entry.sleepHours / sleepGoal) * 100) : 0}%`;
      await persistCurrentEntry();
    }
    document.getElementById('sleepMinusBtn').addEventListener('click', () => {
      const curr = state.entry.sleepHours === null || state.entry.sleepHours === undefined ? 7 : Number(state.entry.sleepHours);
      setSleep(curr - 0.25);
    });
    document.getElementById('sleepPlusBtn').addEventListener('click', () => {
      const curr = state.entry.sleepHours === null || state.entry.sleepHours === undefined ? 7 : Number(state.entry.sleepHours);
      setSleep(curr + 0.25);
    });
    document.getElementById('sleepInput').addEventListener('change', (e) => {
      setSleep(e.target.value.trim() === '' ? null : parseFloat(e.target.value));
    });

    function stepWeightInput(delta) {
      const input = document.getElementById('weightInput');
      const parsed = parseFloat(input.value);
      let base;
      if (Number.isFinite(parsed) && parsed >= 40 && parsed <= 700) {
        base = parsed;
      } else {
        const prev = getLatestWeighIn(state.selectedDate);
        const nearby = getNearestWeighInWithinWeek(state.selectedDate);
        if (prev && Number.isFinite(Number(prev.weightLbs))) base = Number(prev.weightLbs);
        else if (nearby && Number.isFinite(Number(nearby.entry.weightLbs))) base = Number(nearby.entry.weightLbs);
        else base = 216.0;
      }
      const next = Math.max(40, Math.min(700, Math.round((base + delta) * 10) / 10));
      input.value = next.toFixed(1);
      updateBmiDisplay(next);
    }
    document.getElementById('weightMinusBtn').addEventListener('click', () => stepWeightInput(-0.1));
    document.getElementById('weightPlusBtn').addEventListener('click', () => stepWeightInput(0.1));

    document.getElementById('logWeightBtn').addEventListener('click', () => handleLogWeight(false));
    document.getElementById('weightInput').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (Number.isFinite(val) && val >= 40 && val <= 700) updateBmiDisplay(val);
      else if (e.target.value.trim() === '') renderWeighInCard();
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
      await selectDate(btn.getAttribute('data-cal-date'));
      switchTab('today');
    });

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

    document.getElementById('cleanStreakGoalInput').addEventListener('change', async (e) => {
      const val = Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 3));
      state.settings.cleanStreakGoal = val;
      e.target.value = val;
      await TrackerDB.setSetting('cleanStreakGoal', val);
      await recalculateFoodBalance({ persistPastEntries: true });
      showToast(`Clean streak bonus: every ${val} clean day(s)`);
    });
    document.getElementById('exerciseBonusGoalInput').addEventListener('change', async (e) => {
      const val = Math.max(1, Math.min(21, parseInt(e.target.value, 10) || 4));
      state.settings.exerciseBonusGoal = val;
      e.target.value = val;
      await TrackerDB.setSetting('exerciseBonusGoal', val);
      await recalculateFoodBalance({ persistPastEntries: true });
      showToast(`Exercise bonus: ${val} workouts per Mon–Sun week`);
    });
    document.getElementById('rankIndexInput').addEventListener('change', async (e) => {
      const val = Math.max(1, Math.min(52, parseInt(e.target.value, 10) || 52));
      state.settings.characterRank = val;
      e.target.value = val;
      await TrackerDB.setSetting('characterRank', val);
      renderCharacterCard();
      showToast(`Rank set to #${val} (${getCharacterByRank(val).name})`);
    });

    async function saveHeight() {
      const ft = Math.max(3, Math.min(8, parseInt(document.getElementById('heightFeetInput').value, 10) || 5));
      const inches = Math.max(0, Math.min(11, parseInt(document.getElementById('heightInchesInput').value, 10) || 0));
      state.settings.heightFeet = ft;
      state.settings.heightInches = inches;
      document.getElementById('heightFeetInput').value = ft;
      document.getElementById('heightInchesInput').value = inches;
      await Promise.all([TrackerDB.setSetting('heightFeet', ft), TrackerDB.setSetting('heightInches', inches)]);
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

    document.getElementById('saveSheetsUrlBtn').addEventListener('click', async () => {
      const url = document.getElementById('sheetsUrlInput').value.trim();
      state.settings.sheetsWebhookUrl = url;
      await TrackerDB.setSetting('sheetsWebhookUrl', url);
      renderSettings();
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
        await SheetsSync.pushAll(url, state.allEntries, state.settings, state.bpReadings);
        const nowIso = new Date().toISOString();
        for (const e of state.allEntries) {
          await TrackerDB.markEntrySynced(e.date, nowIso);
          e.syncedAt = nowIso;
        }
        if (state.bpReadings.length > 0) {
          await TrackerDB.markBpReadingsSynced(state.bpReadings.map((r) => r.id), nowIso);
          state.bpReadings.forEach((r) => { r.syncedAt = nowIso; });
        }
        showToast(`Synced ${state.allEntries.length} day(s) & ${state.bpReadings.length} BP reading(s)`);
      } catch (err) {
        showToast(`Sync failed: ${err.message}`);
      }
    });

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
        state.bpReadings = await TrackerDB.getAllBpReadings();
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
      state.bpReadings = [];
      state.entry = await TrackerDB.getEntry(state.selectedDate);
      applyTheme();
      renderSettings();
      showToast('Local data reset');
    });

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

  async function runMigrations() {
    if (state.settings.schemaMigrationV3) return;
    const newExercises = JSON.parse(JSON.stringify(TrackerDB.DEFAULT_EXERCISES));
    state.settings.exercises = newExercises;
    state.settings.foodBalanceStartDate = '2026-12-26';
    state.settings.exerciseBonusGoal = 4;
    state.settings.schemaMigrationV3 = true;
    await Promise.all([
      TrackerDB.setSetting('exercises', newExercises),
      TrackerDB.setSetting('foodBalanceStartDate', '2026-12-26'),
      TrackerDB.setSetting('exerciseBonusGoal', 4),
      TrackerDB.setSetting('schemaMigrationV3', true)
    ]);
  }

  async function init() {
    state.settings = await TrackerDB.getSettings();
    await runMigrations();
    state.allEntries = await TrackerDB.getAllEntries();
    state.bpReadings = await TrackerDB.getAllBpReadings();
    await recalculateFoodBalance({ persistPastEntries: true });
    state.entry = await TrackerDB.getEntry(state.selectedDate);

    applyTheme();
    bindEvents();
    updateHeader();
    renderToday();

    autoSyncPastDays();

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init().catch((err) => {
    console.error('Failed to initialize app:', err);
    showToast('Storage unavailable in this browser mode.');
  });
})();
