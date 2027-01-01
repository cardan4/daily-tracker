# Daily Tracker — Health & Behavior Log

A lightweight, offline-first Progressive Web App (PWA) hosted on GitHub Pages for tracking daily health habits, food balance, blood pressure, exercise, sleep, and weekly weight—with optional automatic next-day syncing to your own Google Sheet.

## Features

- **Daily Word & Character Rank Ladder (1–52)**
  - Displays a daily New Testament verse with the option to cycle through verses.
  - Below the daily verse, your current character rank (`#52` Jabba the Hutt → `#1` Hercules) is shown with an offline SVG rank emblem.
  - Going **7 consecutive days** with a non-negative Food Balance promotes you to the next character (resetting the 7-day counter). Going negative drops you back one rank (floor at `#52`).

- **Food Penalties & Food Balance**
  - Starts at `0` (recalculated deterministically from `2026-12-26`). Each logged Food Penalty subtracts **1 point**.
  - **Clean Streak Bonus:** Every *N* consecutive **clean days** (0 food penalties logged; default **3 days**, adjustable in Settings) awards **+1 point**.
  - **Monday–Sunday Exercise Bonus:** Logging *N* total workouts in a Mon–Sun calendar week (default **4 workouts**, adjustable in Settings) awards **+1 point immediately** (max +1 per week).
  - Positive balance points bank as a cushion against future penalties.

- **Blood Pressure Logging**
  - Defaults to **130 / 80 mmHg** with `+` / `−` buttons in **1 mmHg** increments.
  - Automatically calculates **Pulse Pressure** (`Systolic − Diastolic`).
  - Supports multiple timestamped readings per day, saved locally and batch-synced to a dedicated **`BloodPressure`** tab in Google Sheets the next day.

- **Exercise, Sleep & Weekly Weigh-In**
  - Track 5 exercise pillars (**Boot Camp** `2/wk`, **Strength** `1/wk`, **Sprints/4x4s** `1/wk`, **Zone 2 Run/Walk** `1/wk`, **Yoga** `1/wk`) with optional minutes and weekly session targets.
  - Track nightly sleep hours with `+` / `−` steppers in **0.25 hr (15-minute)** increments (default entry **7 hrs**, target **7.5 hrs**).
  - Weekly weigh-in with `+` / `−` steppers in **0.1 lb** increments (starting from your most recent weigh-in, displayed to 1 decimal place), a 7-day cooldown guard, and automatic BMI calculation & classification.

- **Progress & History**
  - View Week, Month, or All-Time summaries, weekly exercise goal bars, trend charts, and an interactive calendar to jump to any past day.

- **Local-First Storage & Next-Day Google Sheets Sync**
  - All data is stored privately on your device in **IndexedDB** (`daily_behavior_tracker_v1`).
  - During the day, entries are saved locally only—keeping your Google Sheet clean with **one finalized row per day**.
  - When you open the app the next day, finalized past days automatically sync to the **`DailyLog`** tab and Blood Pressure readings batch-sync to the **`BloodPressure`** tab.
  - A manual **Sync All Now** button is safely tucked inside **Settings**.

---

## Project Structure

```text
daily-tracker-main/
├── .nojekyll
├── index.html               # App layout and views (Today, Progress, Settings)
├── manifest.webmanifest     # PWA home-screen install metadata
├── README.md                # This documentation
├── styles.css               # Light/dark theme, 3 accents, mobile-first styles
├── sw.js                    # Service worker for offline caching (daily-tracker-v4)
├── google-apps-script/
│   └── Code.gs              # Google Sheets Web App backend (DailyLog & BloodPressure)
├── icons/                   # App icons (SVG & PNG)
└── js/
    ├── app.js               # Main controller, 52-character ladder, balance & BP logic
    ├── charts.js            # Progress SVG charts
    ├── db.js                # IndexedDB wrapper (entries, bp_readings, settings)
    ├── sync.js              # Google Sheets API client
    └── verses.js            # Daily New Testament verses
```

---

## Google Sheets Setup (Optional Backend)

1. Create a Google Sheet (under your Google Workspace or personal Google account).
2. Open **Extensions → Apps Script**.
3. Replace the default code with the contents of `google-apps-script/Code.gs` and click **Save**.
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Authorize the script when prompted and copy the generated `/exec` Web App URL.
6. In the app, open **Settings → Google Sheets Database**, paste your `/exec` URL, click **Save URL**, and tap **Test**.

*The script automatically creates and manages two tabs on first sync: `DailyLog` and `BloodPressure`.*

---

## Updating the App

### Updating App Files on GitHub Pages
1. Replace the updated file(s) in your GitHub repository and **Commit changes**.
2. Wait ~1–2 minutes for GitHub Pages to rebuild.
3. Close and reopen the app on your Android phone twice—bumping `CACHE_NAME` in `sw.js` ensures your phone downloads the latest version.

### Updating Google Apps Script (`Code.gs`)
1. Open your Google Sheet → **Extensions → Apps Script**.
2. Replace the code with the new `Code.gs` and click **Save**.
3. Click **Deploy → Manage deployments → Edit (pencil icon)**.
4. Set **Version** to **New version** and click **Deploy**.
   - Your `/exec` URL stays the same, so you do not need to re-enter it in the app.

---

## Backup & Data Privacy

- Your health logs never pass through GitHub; GitHub only hosts the static app files.
- Use **Settings → Backup & Export** anytime to download a **CSV** or **JSON** backup, or import a JSON backup onto a new device.
