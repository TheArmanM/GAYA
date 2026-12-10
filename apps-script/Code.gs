/**
 * Backend Google Sheet untuk GAYA (etalase affiliate).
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
 * Aksi GET (parameter query): products, visitors, create, update,
 * delete, track, bundles, bundleCreate, bundleUpdate, bundleDelete.
 * Upload gambar memakai POST JSON (action "upload")
 * yang menyimpan file ke Google Drive lewat DriveApp — folder
 * "GAYA Products" (Script Property DRIVE_FOLDER_ID opsional;
 * folder dibuat otomatis bila belum ada). Setiap request wajib
 * token yang benar.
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
  'images',
];
var VISITORS_HEADERS = ['tanggal', 'visitorId', 'path'];
var BUNDLE_HEADERS = [
  'id',
  'name',
  'season',
  'description',
  'cover',
  'active',
  'sortOrder',
  'items',
  'createdAt',
];
var DESTINATIONS = ['shopee', 'tiktok', 'lynk.id', 'clicky'];

/** Jalankan sekali dari editor Apps Script untuk membuat tab + header. */
function setupSheets() {
  _ensureSheet_('Products', PRODUCTS_HEADERS);
  _ensureSheet_('Pengunjung', VISITORS_HEADERS);
  _ensureSheet_('Bundles', BUNDLE_HEADERS);
  Logger.log('setupSheets selesai.');
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    if (!_isTokenValid_(params.token)) {
      return _json_({ ok: false, error: 'Token tidak valid.' });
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
      case 'bundles':
        return _json_({ ok: true, bundles: _listBundles_() });
      case 'bundleCreate':
        return _json_(_withLock_(function () { return _createBundle_(params); }));
      case 'bundleUpdate':
        return _json_(_withLock_(function () { return _updateBundle_(params); }));
      case 'bundleDelete':
        return _json_(_withLock_(function () { return _deleteBundle_(params); }));
      case 'track':
        return _json_(_withLock_(function () { return _trackVisitor_(params); }));
      default:
        return _json_({ ok: false, error: 'Aksi tidak dikenal: ' + action });
    }
  } catch (err) {
    return _json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

// ---------------------------------------------------------------- helpers

// ---------------------------------------------------------------- uploads (Google Drive)

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    if (!_isTokenValid_(body.token)) {
      return _json_({ ok: false, error: 'Token tidak valid.' });
    }
    if (body.action === 'upload') {
      return _json_(_uploadImage_(body));
    }
    return _json_({ ok: false, error: 'Aksi POST tidak dikenal: ' + (body.action || '') });
  } catch (err) {
    return _json_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

var DRIVE_FOLDER_NAME = 'GAYA Products';

function _getUploadFolder_() {
  var props = PropertiesService.getScriptProperties();
  var folderId = props.getProperty('DRIVE_FOLDER_ID');
  if (folderId) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (e) {
      // ID di property tidak valid lagi — cari/buat ulang di bawah.
    }
  }
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);
  props.setProperty('DRIVE_FOLDER_ID', folder.getId());
  return folder;
}

function _uploadImage_(body) {
  var dataBase64 = String(body.dataBase64 || '').trim();
  if (!dataBase64) throw new Error('dataBase64 wajib diisi.');
  var mimeType = String(body.mimeType || 'image/jpeg');
  if (mimeType.indexOf('image/') !== 0) {
    throw new Error('Hanya file gambar yang diizinkan.');
  }
  var bytes = Utilities.base64Decode(dataBase64);
  if (bytes.length === 0) throw new Error('Data gambar kosong.');
  if (bytes.length > 3 * 1024 * 1024) {
    throw new Error('Gambar terlalu besar (maks 3MB setelah kompresi).');
  }
  var name = String(body.name || 'image.jpg').replace(/[^\w.\-]+/g, '-');
  var blob = Utilities.newBlob(bytes, mimeType, name);
  var file = _getUploadFolder_().createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return {
    ok: true,
    fileId: file.getId(),
    url: 'https://lh3.googleusercontent.com/d/' + file.getId(),
  };
}

function _json_(obj) {
  // TextOutput tidak mendukung HTTP status/headers custom — status selalu 200,
  // error disampaikan lewat body ({ok:false,error}) yang sudah diperiksa server.
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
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
  if (sheet.getLastRow() < 2) return -1;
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

function _parseImages_(value, fallbackImage) {
  var images = [];
  if (value != null && String(value).trim() !== '') {
    try {
      var parsed = JSON.parse(String(value));
      if (Array.isArray(parsed)) {
        images = parsed.map(function (u) { return String(u).trim(); })
          .filter(function (u) { return u !== ''; });
      }
    } catch (e) {
      images = [];
    }
  }
  if (images.length === 0 && fallbackImage) {
    images = String(fallbackImage).split(/[\n|]+/)
      .map(function (u) { return u.trim(); })
      .filter(function (u) { return u !== ''; });
  }
  return images;
}

function _validateProductParams_(params) {
  var name = String(params.name || '').trim();
  var image = String(params.image || '').trim();
  var affiliateUrl = String(params.affiliateUrl || '').trim();
  var destination = String(params.destination || '').trim();
  var price = parseFloat(params.price);

  var images = _parseImages_(params.images, image);
  if (!name) throw new Error('Nama produk wajib diisi.');
  if (images.length === 0) throw new Error('Gambar wajib diupload (form dashboard: 3-4 gambar).');
  if (images.length > 4) throw new Error('Gambar maksimal 4.');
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
    image: images[0],
    images: images,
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
        image: String(row.image || _parseImages_(row.images, '')[0] || ''),
        images: _parseImages_(row.images, row.image),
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
    'p_' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);

  if (_findRow_(sheet, id) !== -1) throw new Error('ID produk sudah ada: ' + id);

  var row = PRODUCTS_HEADERS.map(function (h) {
    if (h === 'id') return id;
    if (h === 'images') return JSON.stringify(data.images || []);
    return data[h] === undefined ? '' : data[h];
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
    if (h === 'id') return id;
    if (h === 'images') return JSON.stringify(data.images || []);
    return data[h] === undefined ? '' : data[h];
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

// ---------------------------------------------------------------- bundles (GAYA Kita)

function _parseBundleItems_(value) {
  if (value == null || String(value).trim() === '') return [];
  try {
    var parsed = JSON.parse(String(value));
    if (Array.isArray(parsed)) {
      return parsed
        .map(function (v) { return String(v).trim(); })
        .filter(function (v) { return v !== ''; });
    }
  } catch (e) {
    // JSON tidak valid — abaikan, dianggap kosong.
  }
  return [];
}

function _validateBundleParams_(params) {
  var name = String(params.name || '').trim();
  var season = String(params.season || '').trim();
  var items = _parseBundleItems_(params.items);
  if (!name) throw new Error('Nama bundel wajib diisi.');
  if (!season) throw new Error('Musim (season) wajib diisi, mis. Spring 2026.');
  if (items.length === 0) throw new Error('Pilih minimal 1 produk untuk bundel.');
  if (items.length > 20) throw new Error('Produk dalam satu bundel maksimal 20.');
  var sortOrder = parseInt(params.sortOrder, 10);
  return {
    name: name,
    season: season,
    description: String(params.description || '').trim(),
    cover: String(params.cover || '').trim(),
    active: String(params.active || 'true') === 'true',
    sortOrder: isNaN(sortOrder) ? 0 : sortOrder,
    items: items,
  };
}

function _bundleRowToObject_(row) {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    season: String(row.season || ''),
    description: String(row.description || ''),
    cover: String(row.cover || ''),
    active: String(row.active) === 'true' || row.active === true,
    sortOrder: Number(row.sortOrder) || 0,
    items: _parseBundleItems_(row.items),
    createdAt: _cellToDateString_(row.createdAt),
  };
}

function _bundleRowValues_(id, data, createdAt) {
  return BUNDLE_HEADERS.map(function (h) {
    if (h === 'id') return id;
    if (h === 'active') return data.active ? 'true' : 'false';
    if (h === 'items') return JSON.stringify(data.items || []);
    if (h === 'createdAt') return createdAt || '';
    return data[h] === undefined || data[h] === null ? '' : data[h];
  });
}

function _listBundles_() {
  var sheet = _ensureSheet_('Bundles', BUNDLE_HEADERS);
  return _rowsAsObjects_(sheet, BUNDLE_HEADERS)
    .filter(function (row) { return String(row.name || '').trim() !== ''; })
    .map(_bundleRowToObject_);
}

function _createBundle_(params) {
  var sheet = _ensureSheet_('Bundles', BUNDLE_HEADERS);
  var data = _validateBundleParams_(params);
  var id = String(params.id || '').trim() ||
    'b_' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
  if (_findRow_(sheet, id) !== -1) throw new Error('ID bundel sudah ada: ' + id);
  var createdAt = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone(),
    "yyyy-MM-dd'T'HH:mm:ss",
  );
  sheet.appendRow(_bundleRowValues_(id, data, createdAt));
  return { ok: true, bundle: Object.assign({ id: id, createdAt: createdAt }, data) };
}

function _updateBundle_(params) {
  var sheet = _ensureSheet_('Bundles', BUNDLE_HEADERS);
  var id = String(params.id || '').trim();
  if (!id) throw new Error('ID bundel wajib diisi untuk update.');
  var rowNum = _findRow_(sheet, id);
  if (rowNum === -1) throw new Error('Bundel tidak ditemukan: ' + id);
  var data = _validateBundleParams_(params);
  var existing = _rowsAsObjects_(sheet, BUNDLE_HEADERS)[rowNum - 2] || {};
  sheet.getRange(rowNum, 1, 1, BUNDLE_HEADERS.length)
    .setValues([_bundleRowValues_(id, data, existing.createdAt)]);
  return { ok: true, bundle: Object.assign({ id: id }, data) };
}

function _deleteBundle_(params) {
  var sheet = _ensureSheet_('Bundles', BUNDLE_HEADERS);
  var id = String(params.id || '').trim();
  if (!id) throw new Error('ID bundel wajib diisi untuk delete.');
  var rowNum = _findRow_(sheet, id);
  if (rowNum === -1) throw new Error('Bundel tidak ditemukan: ' + id);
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
