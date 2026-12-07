const SHEET_NAME = 'TRAFFIC_LIGHTS';
const PROPERTY = 'DB_SPREADSHEET_ID';
const LEGACY_PROPERTY = 'SPREADSHEET_ID';
const LEGACY_SHEET_NAME = 'trafficLights';
const MAIN_ID = 'main';
const SIGNALS = ['red', 'yellow', 'green'];

function setup() {
  const properties = PropertiesService.getScriptProperties();
  const existing = properties.getProperty(PROPERTY) || properties.getProperty(LEGACY_PROPERTY);
  if (existing) {
    const spreadsheet = SpreadsheetApp.openById(existing);
    const legacy = spreadsheet.getSheetByName(LEGACY_SHEET_NAME);
    if (!spreadsheet.getSheetByName(SHEET_NAME) && legacy) legacy.setName(SHEET_NAME);
    properties.setProperty(PROPERTY, existing);
    console.log(spreadsheet.getUrl());
    return;
  }

  const spreadsheet = SpreadsheetApp.create('Світлофор — навчальні дані');
  const sheet = spreadsheet.getSheets()[0];
  sheet.setName(SHEET_NAME);
  sheet.getRange(1, 1, 2, 2).setValues([
    ['id', 'currentSignal'],
    [MAIN_ID, 'red'],
  ]);
  properties.setProperty(PROPERTY, spreadsheet.getId());
  console.log(spreadsheet.getUrl());
}

function doGet(event) {
  if (event.parameter.action !== 'list') {
    return fail('invalid_action', 'Очікується параметр action=list.');
  }
  try {
    const sheet = getSheet();
    const values = sheet.getDataRange().getValues().slice(1);
    const trafficLights = values
      .filter(([id, currentSignal]) => id && SIGNALS.includes(currentSignal))
      .map(([id, currentSignal]) => ({ id, currentSignal }));
    return reply({ trafficLights });
  } catch (error) {
    console.error(error);
    return fail('storage_error', 'Не вдалося прочитати Google Sheet.');
  }
}

function doPost(event) {
  let body;
  try {
    body = JSON.parse(event.postData.contents);
  } catch {
    return fail('invalid_json', 'Очікується JSON-текст.');
  }
  if (body?.action !== 'updateState') return fail('invalid_action', 'Очікується updateState.');
  if (body.id !== MAIN_ID) return fail('not_found', 'Запис світлофора не знайдено.');
  if (!SIGNALS.includes(body.currentSignal)) return fail('invalid_signal', 'Невідомий сигнал.');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return fail('busy', 'Повторіть збереження.');
  try {
    const sheet = getSheet();
    const rows = sheet.getDataRange().getValues();
    const row = rows.findIndex(([id], index) => index > 0 && id === MAIN_ID);
    if (row < 0) return fail('not_found', 'Запис світлофора не знайдено.');
    sheet.getRange(row + 1, 2).setValue(body.currentSignal);
    SpreadsheetApp.flush();
    return reply({ trafficLight: { id: MAIN_ID, currentSignal: body.currentSignal } });
  } catch (error) {
    console.error(error);
    return fail('storage_error', 'Не вдалося оновити Google Sheet.');
  } finally {
    lock.releaseLock();
  }
}

function getSheet() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty(PROPERTY) || properties.getProperty(LEGACY_PROPERTY);
  if (!id) throw new Error('Run setup before deployment.');
  const spreadsheet = SpreadsheetApp.openById(id);
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.getSheetByName(LEGACY_SHEET_NAME);
}

function reply(data) {
  return json({ ok: true, data, error: null });
}

function fail(code, message) {
  return json({ ok: false, data: null, error: { code, message } });
}

function json(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
