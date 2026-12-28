/**
 * Google Apps Script — 2-Way Free Cloud Sync for Dr. Ahmed Hegazy Clinic
 * Paste this into Extensions -> Apps Script inside the "Dr Ahmed Hegazy" Google Sheet,
 * then Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 */

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'getAll';
  if (action === 'getAll') {
    return jsonResponse({ ok: true, db: readAllSheets() });
  }
  return jsonResponse({ ok: true, message: 'Dr. Ahmed Hegazy Clinic API Ready' });
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents || '{}');
    if (payload.action === 'sendOtp' && payload.email && payload.otp) {
      sendOtpEmail(payload.email, payload.name || '', payload.role || '', payload.otp);
      return jsonResponse({ ok: true });
    }
    if (payload.action === 'addAppointment' && payload.appointment) {
      appendAppointment(payload.appointment);
      return jsonResponse({ ok: true });
    }
    if (payload.action === 'syncAll' && payload.db) {
      writeAllSheets(payload.db);
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function sendOtpEmail(email, name, role, otp) {
  var subject = 'رمز التحقق للدخول إلى بوابة عيادة د. أحمد حجازي: ' + otp;
  var htmlBody = '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;padding:24px;background:#F3F6FA;">'
    + '<div style="max-width:480px;margin:auto;background:#FFFFFF;border-radius:16px;padding:28px;border:1px solid #E2E8F0;">'
    + '<h2 style="color:#0B203B;margin-top:0;">بوابة عيادة د. أحمد حجازي</h2>'
    + '<p style="color:#334155;">مرحباً <strong>' + name + '</strong> (' + role + ')،</p>'
    + '<p style="color:#334155;">رمز التحقق (OTP) لتأكيد بريدك الإلكتروني والدخول للنظام هو:</p>'
    + '<div style="font-size:28px;font-weight:bold;letter-spacing:8px;text-align:center;padding:14px;background:#EEFBF9;color:#0F766E;border-radius:12px;margin:18px 0;">' + otp + '</div>'
    + '<p style="font-size:12px;color:#64748B;">الرمز صالح لمدة 10 دقائق فقط. إذا لم تطلب الدخول، يرجى تجاهل هذه الرسالة.</p>'
    + '</div></div>';
  MailApp.sendEmail({ to: email, subject: subject, htmlBody: htmlBody });
}

function getOrCreateSheet(ss, name, headers) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) sh.appendRow(headers);
  }
  return sh;
}

function appendAppointment(a) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = getOrCreateSheet(ss, 'Appointments', [
    'ID', 'Created_At', 'Patient_Name', 'Phone', 'Email', 'Branch', 'Specialty', 'Preferred_Date', 'Fee', 'Notes', 'Status'
  ]);
  sh.appendRow([
    a.id || ('HGY-' + sh.getLastRow()),
    a.createdAt || new Date().toISOString().slice(0, 10),
    a.name || '',
    a.phone || '',
    a.email || '',
    a.branch || '',
    a.specialty || '',
    a.preferredDate || '',
    a.fee || '500 ج.م',
    a.notes || '',
    a.status || 'جديد'
  ]);

  if (a.email) {
    var subject = 'تأكيد حجز كشف — عيادة د. أحمد حجازي (' + (a.id || '') + ')';
    var htmlBody = '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;padding:24px;background:#F3F6FA;">'
      + '<div style="max-width:540px;margin:auto;background:#FFFFFF;border-radius:16px;padding:28px;border:1px solid #E2E8F0;">'
      + '<h2 style="color:#0B203B;margin-top:0;">✓ تم تسجيل حجزك بنجاح — عيادة د. أحمد حجازي</h2>'
      + '<p style="color:#334155;">مرحباً <strong>' + (a.name || '') + '</strong>، إليك تفاصيل الحجز:</p>'
      + '<ul style="color:#0F172A;line-height:1.9;">'
      + '<li><strong>رقم الحجز:</strong> ' + (a.id || '') + '</li>'
      + '<li><strong>الفرع:</strong> ' + (a.branch || '') + '</li>'
      + (a.address ? '<li><strong>العنوان:</strong> ' + a.address + '</li>' : '')
      + (a.maps ? '<li><strong>الموقع على خرائط جوجل:</strong> <a href="' + a.maps + '">فتح الموقع على الخريطة</a></li>' : '')
      + '<li><strong>الموعد والتوقيت المتوقع:</strong> ' + (a.preferredDate || '') + '</li>'
      + '<li><strong>متوسط الانتظار:</strong> ' + (a.wait || '15–20 دقيقة') + '</li>'
      + '<li><strong>قيمة الكشف:</strong> ' + (a.fee || '500 ج.م') + '</li>'
      + '</ul>'
      + '<h4 style="color:#0F766E;">📋 المطلوب إحضاره عند الوصول للعيادة:</h4>'
      + '<ol style="color:#334155;line-height:1.8;">'
      + '<li>جميع الأشعة السابقة مع الأفلام أو الـ CD.</li>'
      + '<li>تقرير تحليل الأنسجة (الباثولوجي) والصبغات المناعية إن وُجدت.</li>'
      + '<li>أحدث تحاليل دم وقائمة بالأدوية الحالية.</li>'
      + '<li>الحضور قبل الموعد بـ 15 دقيقة لتسجيل الملف الطبي.</li>'
      + '</ol></div></div>';
    try { MailApp.sendEmail({ to: a.email, subject: subject, htmlBody: htmlBody }); } catch (err) {}
  }
}

function writeAllSheets(db) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (db.appointments) {
    var sAppt = getOrCreateSheet(ss, 'Appointments');
    sAppt.clearContents();
    sAppt.appendRow(['ID', 'Created_At', 'Patient_Name', 'Phone', 'Email', 'Branch', 'Specialty', 'Preferred_Date', 'Fee', 'Notes', 'Status']);
    db.appointments.forEach(function (a) {
      sAppt.appendRow([a.id, a.createdAt, a.name, a.phone, a.email || '', a.branch, a.specialty, a.preferredDate, a.fee || '', a.notes, a.status]);
    });
  }

  if (db.hospitals) {
    var sHosp = getOrCreateSheet(ss, 'Hospitals');
    sHosp.clearContents();
    sHosp.appendRow(['Hospital_ID', 'Hospital_Name', 'Location', 'Tier', 'Coordinator_Name', 'Phone_WhatsApp', 'Email', 'Insurance_Notes', 'Maps_Link']);
    db.hospitals.forEach(function (h) {
      sHosp.appendRow([h.id, h.name, h.location, h.tier, h.coordinator || '', h.phone || '', '', h.notes || '', h.maps || '']);
    });
  }

  if (db.operations) {
    var sOp = getOrCreateSheet(ss, 'Operations');
    sOp.clearContents();
    sOp.appendRow([
      'Case_ID', 'Patient_Name', 'Phone_WhatsApp', 'Diagnosis', 'Specialty', 'Procedure_Name',
      'Hospital_Name', 'Operation_Date', 'Time', 'Anesthesia_Type', 'Special_Requests', 'Status',
      'Surgeon_Fee', 'Hospital_Estimate', 'Total_Estimate', 'Paid_Amount', 'Remaining_Amount', 'Internal_Notes'
    ]);
    db.operations.forEach(function (o) {
      var fee = Number(o.surgeonFee || 0);
      var hosp = Number(o.hospitalEst || 0);
      var paid = Number(o.paid || 0);
      sOp.appendRow([
        o.caseId, o.patient, o.phone, o.diagnosis, o.specialty, o.procedure,
        o.hospital, o.date, o.time, o.anesthesia, '', o.status,
        fee, hosp, fee + hosp, paid, Math.max(0, fee - paid), o.notes
      ]);
    });
  }

  if (db.checklists) {
    var sChk = getOrCreateSheet(ss, 'Checklist');
    sChk.clearContents();
    sChk.appendRow([
      'Case_ID', 'Patient_Name', 'Operation_Date', 'Labs_Done', 'Imaging_Ready',
      'Anesthesia_Consult', 'Blood_ICU_Reserved', 'Insurance_Consent', 'FollowUp_Date', 'Checklist_Notes'
    ]);
    db.checklists.forEach(function (c) {
      sChk.appendRow([c.caseId, c.patient, c.date, c.labs, c.imaging, c.anesthesia, c.bloodIcu, c.insurance, c.followUpDate, '']);
    });
  }

  if (db.users) {
    var sUsr = getOrCreateSheet(ss, 'Users');
    sUsr.clearContents();
    sUsr.appendRow(['User_ID', 'Name', 'Role', 'Email', 'Active', 'Verified', 'Permissions_JSON']);
    db.users.forEach(function (u) {
      sUsr.appendRow([u.id, u.name, u.role, u.email, u.active ? 'TRUE' : 'FALSE', u.verified ? 'TRUE' : 'FALSE', JSON.stringify(u.permissions || {})]);
    });
  }
}

function readAllSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var out = {};
  var sUsr = ss.getSheetByName('Users');
  if (sUsr && sUsr.getLastRow() > 1) {
    out.users = sUsr.getRange(2, 1, sUsr.getLastRow() - 1, 7).getValues().filter(function (r) { return r[3]; }).map(function (r) {
      var perms = {};
      try { perms = JSON.parse(r[6] || '{}'); } catch (e) {}
      return { id: r[0], name: r[1], role: r[2], email: String(r[3]), active: String(r[4]) !== 'FALSE', verified: String(r[5]) === 'TRUE', permissions: perms };
    });
  }
  var sAppt = ss.getSheetByName('Appointments');
  if (sAppt && sAppt.getLastRow() > 1) {
    out.appointments = sAppt.getRange(2, 1, sAppt.getLastRow() - 1, 9).getValues().filter(function (r) { return r[2]; }).map(function (r) {
      return { id: r[0], createdAt: String(r[1]), name: r[2], phone: String(r[3]), branch: r[4], specialty: r[5], preferredDate: String(r[6]), notes: r[7], status: r[8] || 'جديد' };
    });
  }
  var sOp = ss.getSheetByName('Operations');
  if (sOp && sOp.getLastRow() > 1) {
    out.operations = sOp.getRange(2, 1, sOp.getLastRow() - 1, 18).getValues().filter(function (r) { return r[1]; }).map(function (r) {
      return { caseId: r[0], patient: r[1], phone: String(r[2]), diagnosis: r[3], specialty: r[4], procedure: r[5], hospital: r[6], date: String(r[7]), time: String(r[8]), anesthesia: r[9], status: r[11], surgeonFee: Number(r[12] || 0), hospitalEst: Number(r[13] || 0), paid: Number(r[15] || 0), notes: r[17] || '' };
    });
  }
  var sChk = ss.getSheetByName('Checklist');
  if (sChk && sChk.getLastRow() > 1) {
    out.checklists = sChk.getRange(2, 1, sChk.getLastRow() - 1, 9).getValues().filter(function (r) { return r[1]; }).map(function (r) {
      return { caseId: r[0], patient: r[1], date: String(r[2]), labs: r[3] || 'ناقص', imaging: r[4] || 'ناقص', anesthesia: r[5] || 'ناقص', bloodIcu: r[6] || 'غير مطلوب', insurance: r[7] || 'غير مطلوب', followUpDate: String(r[8] || '') };
    });
  }
  return out;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
