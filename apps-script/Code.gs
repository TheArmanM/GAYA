/**
 * Backend Google Sheet untuk ChicWove (etalase affiliate).
 *
 * Cara pakai (sekali saja, oleh pemilik Sheet):
 * 1. Buat Google Sheet baru dengan dua tab: "Products" dan "Pengunjung"
 *    (tab akan dibuat otomatis oleh setupSheets() bila belum ada).
 * 2. Extensions > Apps Script, tempel seluruh isi file ini, lalu jalankan
 *    fungsi setupSheets() dari editor (sekali, untuk membuat header).
 * 3. Project Settings > Script Properties: tambahkan SHEET_TOKEN =
 *    string acak panjang. Token yang sama diisi ke env server Next.js
 *    sebagai GOOGLE_SHEET_TOKEN — JANGAN pernah taruh di kode/browser.
 * 4. Deploy > New deployment > Web app: Execute as "Me", Who has access
 *    "Anyone". Salin URL /exec ke env GOOGLE_SHEET_WEBAPP_URL.
 *
 * Semua aksi memakai HTTP GET dengan parameter (Apps Script tidak
 * menangani redirect POST dengan baik). Aksi: products, visitors,
 * create, update, delete, track. Setiap request wajib token yang benar.
 */

var PRODUCTS_HEADERS = [
  'id',
  'name',
  'price',
  'originalPrice',
  'category',
  'image',
  'badge',
  'destination',
  'affiliateUrl',
];
var VISITORS_HEADERS = ['tanggal', 'visitorId', 'path'];
var DESTINATIONS = ['shopee', 'tiktok', 'lynk.id', 'clicky'];

/** Jalankan sekali dari editor Apps Script untuk membuat tab + header. */
function setupSheets() {
  _ensureSheet_('Products', PRODUCTS_HEADERS);
  _ensureSheet_('Pengunjung', VISITORS_HEADERS);
  Logger.log('setupSheets selesai.');
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (!_isTokenValid_(params.token)) {
      return _json_({ ok: false, error: 'Token tidak valid.' }, 401);
    }

    var action = params.action || 'products';
    switch (action) {
      case 'products':
        return _json_({ ok: true, products: _listProducts_() });
      case 'visitors':
        return _json_({ ok: true, visitors: _visitorsSummary_() });
      case 'create':
        return _json_(_withLock_(function () { return _createProduct_(params); }));
      case 'update':
        return _json_(_withLock_(function () { return _updateProduct_(params); }));
      case 'delete':
        return _json_(_withLock_(function () { return _deleteProduct_(params); }));
      case 'track':
        return _json_(_withLock_(function () { return _trackVisitor_(params); }));
      default:
        return _json_({ ok: false, error: 'Aksi tidak dikenal: ' + action }, 400);
    }
  } catch (err) {
    return _json_({ ok: false, error: String(err && err.message ? err.message : err) }, 500);
  }
}

// ---------------------------------------------------------------- helpers

function _json_(obj, status) {
  var output = ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
  // Apps Script tidak mendukung status HTTP custom pada TextOutput;
  // kode status dikembalikan lewat header payload bila perlu diabaikan.
  output.setHeaders({});
  return output;
}

function _isTokenValid_(token) {
  var expected = PropertiesService.getScriptProperties().getProperty('SHEET_TOKEN');
  return Boolean(expected) && String(token || '') === expected;
}

function _withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function _ensureSheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  var firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  var empty = firstRow.every(function (v) { return v === ''; });
  if (empty) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function _rowsAsObjects_(sheet, headers) {
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  var result = [];
  for (var r = 1; r < values.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    result.push(obj);
  }
  return result;
}

function _findRow_(sheet, id) {
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) return i + 2; // 1-based, header is row 1
  }
  return -1;
}

function _todayJakarta_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function _dateDaysAgo_(daysAgo) {
  var d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function _cellToDateString_(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(value || '').trim();
}

function _validateProductParams_(params) {
  var name = String(params.name || '').trim();
  var image = String(params.image || '').trim();
  var affiliateUrl = String(params.affiliateUrl || '').trim();
  var destination = String(params.destination || '').trim();
  var price = parseFloat(params.price);

  if (!name) throw new Error('Nama produk wajib diisi.');
  if (!image) throw new Error('URL gambar wajib diisi.');
  if (!affiliateUrl) throw new Error('Link affiliate wajib diisi.');
  if (DESTINATIONS.indexOf(destination) === -1) {
    throw new Error('Destinasi harus salah satu: ' + DESTINATIONS.join(', '));
  }
  if (isNaN(price) || price < 0) throw new Error('Harga tidak valid.');

  var originalPrice = params.originalPrice === '' || params.originalPrice == null
    ? ''
    : parseFloat(params.originalPrice);
  if (originalPrice !== '' && (isNaN(originalPrice) || originalPrice < 0)) {
    throw new Error('Harga coret tidak valid.');
  }

  return {
    name: name,
    price: price,
    originalPrice: originalPrice,
    category: String(params.category || '').trim(),
    image: image,
    badge: String(params.badge || '').trim(),
    destination: destination,
    affiliateUrl: affiliateUrl,
  };
}

// ---------------------------------------------------------------- products

function _listProducts_() {
  var sheet = _ensureSheet_('Products', PRODUCTS_HEADERS);
  return _rowsAsObjects_(sheet, PRODUCTS_HEADERS)
    .filter(function (row) { return String(row.name || '').trim() !== ''; })
    .map(function (row) {
      return {
        id: String(row.id),
        name: String(row.name),
        price: Number(row.price) || 0,
        originalPrice: row.originalPrice === '' || row.originalPrice == null
          ? null
          : Number(row.originalPrice) || 0,
        category: String(row.category || ''),
        image: String(row.image || ''),
        badge: row.badge ? String(row.badge) : null,
        destination: String(row.destination || ''),
        affiliateUrl: String(row.affiliateUrl || ''),
      };
    });
}

function _createProduct_(params) {
  var sheet = _ensureSheet_('Products', PRODUCTS_HEADERS);
  var data = _validateProductParams_(params);
  var id = String(params.id || '').trim() ||
    'p_' + Utilities.getUUID().replace(/-/g, '').slice(0, 10);

  if (_findRow_(sheet, id) !== -1) throw new Error('ID produk sudah ada: ' + id);

  var row = PRODUCTS_HEADERS.map(function (h) {
    return h === 'id' ? id : data[h] === undefined ? '' : data[h];
  });
  sheet.appendRow(row);
  return { ok: true, product: Object.assign({ id: id }, data) };
}

function _updateProduct_(params) {
  var sheet = _ensureSheet_('Products', PRODUCTS_HEADERS);
  var id = String(params.id || '').trim();
  if (!id) throw new Error('ID produk wajib diisi untuk update.');
  var rowNum = _findRow_(sheet, id);
  if (rowNum === -1) throw new Error('Produk tidak ditemukan: ' + id);

  var data = _validateProductParams_(params);
  var row = PRODUCTS_HEADERS.map(function (h) {
    return h === 'id' ? id : data[h] === undefined ? '' : data[h];
  });
  sheet.getRange(rowNum, 1, 1, PRODUCTS_HEADERS.length).setValues([row]);
  return { ok: true, product: Object.assign({ id: id }, data) };
}

function _deleteProduct_(params) {
  var sheet = _ensureSheet_('Products', PRODUCTS_HEADERS);
  var id = String(params.id || '').trim();
  if (!id) throw new Error('ID produk wajib diisi untuk delete.');
  var rowNum = _findRow_(sheet, id);
  if (rowNum === -1) throw new Error('Produk tidak ditemukan: ' + id);
  sheet.deleteRow(rowNum);
  return { ok: true, deletedId: id };
}

// ---------------------------------------------------------------- visitors

function _trackVisitor_(params) {
  var sheet = _ensureSheet_('Pengunjung', VISITORS_HEADERS);
  var visitorId = String(params.visitorId || '').trim();
  if (!visitorId) throw new Error('visitorId wajib diisi.');
  var path = String(params.path || '/').trim().slice(0, 200);
  var today = _todayJakarta_();

  var values = sheet.getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    if (_cellToDateString_(values[r][0]) === today &&
        String(values[r][1]) === visitorId) {
      return { ok: true, tracked: false, duplicate: true, date: today };
    }
  }

  sheet.appendRow([today, visitorId, path]);
  return { ok: true, tracked: true, date: today };
}

function _visitorsSummary_() {
  var sheet = _ensureSheet_('Pengunjung', VISITORS_HEADERS);
  var rows = _rowsAsObjects_(sheet, VISITORS_HEADERS);

  var byDate = {}; // tanggal -> { visitorId: true }
  rows.forEach(function (row) {
    var date = _cellToDateString_(row.tanggal);
    var vid = String(row.visitorId || '');
    if (!date || !vid) return;
    if (!byDate[date]) byDate[date] = {};
    byDate[date][vid] = true;
  });

  var days = [];
  var total7 = 0;
  for (var i = 6; i >= 0; i--) {
    var date = _dateDaysAgo_(i);
    var count = byDate[date] ? Object.keys(byDate[date]).length : 0;
    days.push({ date: date, count: count });
    total7 += count;
  }

  return {
    today: days[days.length - 1].count,
    totalLast7Days: total7,
    days: days,
  };
}
