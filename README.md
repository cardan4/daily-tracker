# Daily Behavior & Health Tracker (PWA)

A simple, installable Progressive Web App designed for the **Samsung Galaxy A25 5G** (and any modern mobile/desktop browser).

## What It Tracks
- **Daily New Testament Inspiration**: Displays a rotating New Testament verse each day (45 curated verses, with a **Next** button if you want to read another).
- **Food Transgressions** *(no calorie counting)*:
  - Default items: **Junk Food**, **Soda/Alcohol**, **Oversized Portions**
  - `+ / -` count per day, optional daily note, and customizable list in **Settings**
- **Exercise (5 pillars)**: **Zone 2**, **Zone 5**, **Strength**, **Flexibility**, **Balance** — quick Yes/No toggle + optional minutes
- **Sleep**: Hours slept with `±0.5h` stepper, direct input, and goal progress bar
- **Weekly Weigh-In (`lbs`)**: Shows *"last weighed X days ago"* with a gentle **7-day guard/warning** before allowing another weigh-in
- **Progress Tab**: Week / Month / All Time summaries, clean-day streak, weekly exercise goals, SVG trend charts (weight, sleep, transgressions), and an interactive calendar to edit past days
- **Theme**: Light, bright & airy default with Dark mode toggle + 3 accent colors (**Fresh Sage**, **Ocean Sky**, **Warm Coral**)

## Database & Storage
- **Built-in Local Database (IndexedDB)**: Every day's record is stored immediately on your phone — instant, private, zero login, and works completely offline.
- **Optional Google Sheets Sync**: Mirror every day as a row in your own Google Sheet (instructions below).
- **Backup & Export**: One-tap **CSV** and **JSON** export + **JSON** restore in **Settings**.

---

## How to Host & Install on Your Samsung A25 5G

Android Chrome requires **HTTPS** to install a PWA to your home screen. Easiest free hosts:
- **Netlify Drop**: Drag and drop the `daily-behavior-tracker` folder onto https://app.netlify.com/drop
- **Cloudflare Pages** or **GitHub Pages**: Push this folder to a repo and enable Pages.

Once you have the HTTPS URL:
1. Open the URL in **Chrome** on your **Samsung A25 5G**.
2. Tap the **Install** pill in the top header (or Chrome menu `⋮` → **Add to Home screen** / **Install app**).
3. Launch it from your home screen — it opens full-screen and works offline.

---

## Optional: Connect Google Sheets as Your Backing Database (3 Minutes)

1. Create a new Google Sheet in your Google Drive.
2. Open **Extensions → Apps Script**.
3. Paste the contents of [`google-apps-script/Code.gs`](./google-apps-script/Code.gs) and click **Save**.
4. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** *(so the phone app can send rows without OAuth popups)*
5. Copy the generated **Web app URL** (ends with `/exec`).
6. In the app, go to **Settings → Google Sheets Database**, paste the URL, and tap **Save URL → Test → Sync All**.

Every time you log or edit a day, it automatically updates that date's row in the `DailyLog` sheet.

---

## Local Development Preview

```bash
python3 -m http.server 8080 --directory /home/antigravity/daily-behavior-tracker
```

Then open `http://localhost:8080` in your browser.
