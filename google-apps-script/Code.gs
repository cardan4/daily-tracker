/**
 * Google Apps Script backend for Daily Behavior & Health Tracker.
 *
 * Setup:
 * 1. Create a new Google Sheet.
 * 2. Click Extensions -> Apps Script.
 * 3. Replace the default code with this file and click Save.
 * 4. Click Deploy -> New deployment -> Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone (required so your phone app can reach it without OAuth popups)
 * 5. Copy the Web App URL ending in /exec and paste it into the app's Settings -> Google Sheets Database.
 */

const SHEET_NAME = 'DailyLog';

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  return sheet;
}

function rowObjectToFlatMap(row) {
  const flat = {
    date: row.date || '',
    clean_day: row.cleanDay || '',
    total_transgressions: row.totalTransgressions ?? 0,
    note: row.note || '',
    sleep_hours: row.sleepHours ?? '',
    weight_lbs: row.weightLbs ?? '',
    bmi: row.bmi ?? '',
    bmi_classification: row.bmiClassification || '',
    updated_at: row.updatedAt || new Date().toISOString()
  };

  if (row.transgressions && typeof row.transgressions === 'object') {
    Object.keys(row.transgressions).forEach((name) => {
      flat['transg_' + name] = row.transgressions[name];
    });
  }

  if (row.exercises && typeof row.exercises === 'object') {
    Object.keys(row.exercises).forEach((name) => {
      const ex = row.exercises[name] || {};
      flat['ex_' + name + '_done'] = ex.done ? 1 : 0;
      flat['ex_' + name + '_min'] = ex.minutes ?? '';
    });
  }

  return flat;
}

function ensureHeaders(sheet, flatMap) {
  const lastCol = sheet.getLastColumn();
  let headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String)
    : [];

  if (headers.length === 0) {
    headers = ['date', 'clean_day', 'total_transgressions', 'note', 'sleep_hours', 'weight_lbs', 'bmi', 'bmi_classification', 'updated_at'];
  }

  let changed = lastCol === 0;
  Object.keys(flatMap).forEach((key) => {
    if (headers.indexOf(key) === -1) {
      headers.push(key);
      changed = true;
    }
  });

  if (changed) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return headers;
}

function upsertRow(sheet, rowObj) {
  const flat = rowObjectToFlatMap(rowObj);
  if (!flat.date) return;

  const headers = ensureHeaders(sheet, flat);
  const values = headers.map((h) => (flat[h] === undefined ? '' : flat[h]));

  const lastRow = sheet.getLastRow();
  let targetRow = -1;
  if (lastRow >= 2) {
    const dates = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < dates.length; i++) {
      const cell = dates[i][0];
      const cellStr = cell instanceof Date
        ? Utilities.formatDate(cell, Session.getScriptTimeZone(), 'yyyy-MM-dd')
        : String(cell).trim();
      if (cellStr === flat.date) {
        targetRow = i + 2;
        break;
      }
    }
  }

  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, headers.length).setValues([values]);
  } else {
    sheet.appendRow(values);
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';
  if (action === 'ping') {
    return jsonOut({ ok: true, sheet: SHEET_NAME, time: new Date().toISOString() });
  }
  return jsonOut({ ok: true });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const sheet = getSheet();

    if (body.action === 'upsert' && body.row) {
      upsertRow(sheet, body.row);
      return jsonOut({ ok: true, action: 'upsert', date: body.row.date });
    }

    if (body.action === 'bulkUpsert' && Array.isArray(body.rows)) {
      body.rows.forEach((row) => upsertRow(sheet, row));
      return jsonOut({ ok: true, action: 'bulkUpsert', count: body.rows.length });
    }

    return jsonOut({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
