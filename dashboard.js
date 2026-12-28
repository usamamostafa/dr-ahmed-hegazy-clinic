/* ==========================================================================
   Dr. Ahmed Hegazy — Clinic Smart Assistant & Operations System (JS)
   Pre-seeded with the exact 9 Procedures & Schema from Dr. Ahmed's Google Sheet
   Supports instant local work + 2-way Google Sheets Apps Script sync
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'dr_hegazy_clinic_db_v1';
  const CONFIG_KEY = 'dr_hegazy_clinic_cfg_v1';

  const DEFAULT_CONFIG = {
    sheetApiUrl: '',
    doctorPin: '2026',
    secretaryPin: '1234'
  };

  const DEFAULT_DB = {
    appointments: [
      {
        id: 'APT-001',
        createdAt: '2026-12-28',
        name: 'حالة تجريبية — أ. سلمى محمود',
        phone: '01001234567',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'أورام الثدي التجميلية وإعادة البناء',
        preferredDate: '2026-12-30',
        notes: 'أشعة ماموجرام وسونار جاهزة للمراجعة',
        status: 'جديد'
      }
    ],
    procedures: [
      { id: 'OP-01', specialty: 'أورام الثدي', name: 'جراحات أورام الثدي', stay: 'يوم واحد', labs: 'صورة دم كاملة، وظائف كبد وكلى، سيولة، ماموجرام/سونار، رسم قلب (فوق 40)', instructions: 'صيام 8 ساعات قبل العملية، إيقاف أدوية السيولة بالتنسيق، المتابعة بعد أسبوع' },
      { id: 'OP-02', specialty: 'أورام الثدي', name: 'جراحات أورام الثدي التجميلية', stay: '1-2 يوم', labs: 'صورة دم، وظائف كبد وكلى، سيولة، أشعة ثدي، رسم قلب', instructions: 'صيام 8 ساعات، استخدام حمالة طبية بعد الجراحة حسب التعليمات' },
      { id: 'OP-03', specialty: 'أورام الثدي', name: 'إعادة بناء الثدي', stay: '2 يوم', labs: 'صورة دم، وظائف كبد وكلى، سيولة، رسم قلب وتخدير', instructions: 'صيام 8 ساعات، تجهيز مشد طبي خاص، ممنوع المجهود الشاق لمدة شهر' },
      { id: 'OP-04', specialty: 'الرأس والرقبة', name: 'جراحات أورام الغدة الدرقية', stay: 'يوم واحد', labs: 'وظائف غدة درقية (TSH/FT4)، كالسيوم، صورة دم، سيولة، سونار رقبة', instructions: 'صيام 8 ساعات، إبلاغ الطبيب عن أي بحة صوت، راحة تامة أول 48 ساعة' },
      { id: 'OP-05', specialty: 'الرأس والرقبة', name: 'جراحات أورام الغدة النكافية', stay: 'يوم واحد', labs: 'صورة دم، وظائف كبد وكلى، سيولة، رنين/أشعة مقطعية على الرقبة', instructions: 'صيام 8 ساعات، أكل لين أول أيام بعد الجراحة' },
      { id: 'OP-06', specialty: 'الرأس والرقبة', name: 'جراحات أورام اللسان', stay: '2-3 أيام', labs: 'صورة دم، وظائف كبد وكلى، سيولة، رنين مغناطيسي، رسم قلب', instructions: 'صيام 8 ساعات، سوائل وأكل مهروس بعد الجراحة، متابعة مستمرة' },
      { id: 'OP-07', specialty: 'أورام نسائية', name: 'جراحات أورام نسائية', stay: '2-3 أيام', labs: 'صورة دم، وظائف كبد وكلى، سيولة، دلالات أورام، أشعة مقطعية/رنين، رسم قلب', instructions: 'صيام 8 ساعات، تفريغ معدة حسب تعليمات الطبيب' },
      { id: 'OP-08', specialty: 'الجهاز الهضمي والكلى', name: 'جراحات أورام الجهاز الهضمي', stay: '3-5 أيام', labs: 'صورة دم، وظائف كبد وكلى، سيولة، أشعة مقطعية بالصبغة، منظار/خزعة', instructions: 'صيام + تحضير قولون قبل العملية بيوم حسب البروتوكول' },
      { id: 'OP-09', specialty: 'الجهاز الهضمي والكلى', name: 'جراحات أورام الكلى', stay: '2-4 أيام', labs: 'صورة دم، وظائف كلى وكبد، سيولة، أشعة مقطعية على المسالك، رسم قلب', instructions: 'صيام 8 ساعات، قياس السوائل الخارجة والداخلة بعد الجراحة' }
    ],
    hospitals: [
      { id: 'H-01', name: 'مستشفى (مثال 1)', location: 'المهندسين / القاهرة', tier: 'فندقي', coordinator: 'أ. محمد علي', phone: '01000000001', notes: 'تقبل تأمين - يُرجى الحجز قبل 48 ساعة' },
      { id: 'H-02', name: 'مستشفى (مثال 2)', location: 'التجمع الخامس', tier: 'درجة أولى', coordinator: 'أ. سارة أحمد', phone: '01000000002', notes: 'كاش + تأمين' },
      { id: 'H-03', name: 'مستشفى (مثال 3)', location: 'مصر الجديدة', tier: 'اقتصادي / متوسط', coordinator: 'أ. خالد حسن', phone: '01000000003', notes: 'تأكيد أكياس الدم مسبقاً' }
    ],
    operations: [
      {
        caseId: 'CASE-001',
        patient: 'مريض تجريبي (يمكن تعديله أو حذفه)',
        phone: '201001234567',
        diagnosis: 'ورم حميد بالثدي الأيمن',
        specialty: 'أورام الثدي',
        procedure: 'جراحات أورام الثدي',
        hospital: 'مستشفى (مثال 1)',
        date: '2026-12-29',
        time: '10:00',
        anesthesia: 'كلي',
        status: 'مؤكد',
        surgeonFee: 25000,
        hospitalEst: 18000,
        paid: 10000,
        notes: 'مثال مطابق لملف Google Sheet — اضغط تعديل لتحديثه'
      }
    ],
    checklists: [
      {
        caseId: 'CASE-001',
        patient: 'مريض تجريبي (يمكن تعديله أو حذفه)',
        date: '2026-12-29',
        labs: 'تم',
        imaging: 'تم',
        anesthesia: 'ناقص',
        bloodIcu: 'غير مطلوب',
        insurance: 'تم',
        followUpDate: '2027-01-05'
      }
    ]
  };

  let config = loadConfig();
  let db = loadDB();
  let currentRole = 'doctor';

  function loadConfig() {
    try {
      return Object.assign({}, DEFAULT_CONFIG, JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}'));
    } catch { return { ...DEFAULT_CONFIG }; }
  }
  function saveConfig() {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    updateSyncPill();
  }
  function loadDB() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.procedures) return saved;
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  function saveDB(pushCloud = true) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    renderAll();
    if (pushCloud && config.sheetApiUrl) pushToSheet();
  }

  // Format EGP currency
  const fmt = (n) => Number(n || 0).toLocaleString('ar-EG');

  // Lock Screen & Roles
  const lockScreen = document.getElementById('lockScreen');
  const loginForm = document.getElementById('loginForm');
  const pinInput = document.getElementById('pinInput');
  const loginError = document.getElementById('loginError');
  let selectedRole = 'doctor';

  document.querySelectorAll('.role-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRole = btn.dataset.role;
      document.querySelectorAll('.role-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const expected = selectedRole === 'doctor' ? config.doctorPin : config.secretaryPin;
    if (pinInput.value.trim() === expected) {
      currentRole = selectedRole;
      loginError.style.display = 'none';
      lockScreen.classList.add('hidden');
      document.getElementById('roleLabel').textContent = currentRole === 'doctor' ? 'لوحة الدكتور (صلاحية كاملة)' : 'لوحة السكرتارية والتنسيق';
      applyRoleVisibility();
      renderAll();
      if (config.sheetApiUrl) pullFromSheet();
    } else {
      loginError.style.display = 'block';
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    pinInput.value = '';
    lockScreen.classList.remove('hidden');
  });

  function applyRoleVisibility() {
    document.querySelectorAll('.doctor-only').forEach((el) => {
      el.style.display = currentRole === 'doctor' ? '' : 'none';
    });
  }

  // Sidebar Navigation
  const TAB_TITLES = {
    overview: 'لوحة التحكم والمؤشرات المالية',
    appointments: 'حجوزات الموقع والكشوفات',
    operations: 'العمليات والملف الطبي والمالية',
    checklist: 'تجهيزات ما قبل العملية والمتابعة',
    procedures: 'دليل العمليات الجراحية وتعليمات المرضى',
    hospitals: 'دليل المستشفيات المتعاقد معها'
  };

  document.querySelectorAll('#sideNav button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll('#sideNav button').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === `tab-${tab}`));
      document.getElementById('pageTitle').textContent = TAB_TITLES[tab] || '';
      document.getElementById('sidebar').classList.remove('open');
    });
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
  });

  // Render Functions
  function renderAll() {
    renderKPIsAndAlerts();
    renderSpecialtySummary();
    renderAppointments();
    renderOperations();
    renderChecklist();
    renderProcedures();
    renderHospitals();
    updateBadges();
    applyRoleVisibility();
    updateSyncPill();
  }

  function updateBadges() {
    document.getElementById('badgeAppts').textContent = db.appointments.filter((a) => a.status === 'جديد').length;
    document.getElementById('badgeOps').textContent = db.operations.filter((o) => o.status === 'مؤكد' || o.status === 'قيد التجهيز').length;
    const incompleteChecks = db.checklists.filter((c) => [c.labs, c.imaging, c.anesthesia, c.bloodIcu, c.insurance].includes('ناقص')).length;
    document.getElementById('badgeCheck').textContent = incompleteChecks;
  }

  function renderKPIsAndAlerts() {
    const activeOps = db.operations.filter((o) => o.status !== 'ملغى');
    const confirmedOps = db.operations.filter((o) => o.status === 'مؤكد').length;
    const doneOps = db.operations.filter((o) => o.status === 'تمت').length;
    const totalFee = activeOps.reduce((s, o) => s + Number(o.surgeonFee || 0), 0);
    const totalPaid = activeOps.reduce((s, o) => s + Number(o.paid || 0), 0);
    const totalRem = activeOps.reduce((s, o) => s + Math.max(0, Number(o.surgeonFee || 0) - Number(o.paid || 0)), 0);
    const newAppts = db.appointments.filter((a) => a.status === 'جديد').length;

    const kpis = [
      { label: 'حجوزات جديدة بالموقع', val: newAppts, cls: 'teal' },
      { label: 'عمليات مؤكدة قادمة', val: confirmedOps, cls: '' },
      { label: 'عمليات مكتملة (تمت)', val: doneOps, cls: 'teal' },
      ...(currentRole === 'doctor' ? [
        { label: 'إجمالي أتعاب الجراح (ج.م)', val: fmt(totalFee), cls: 'gold' },
        { label: 'إجمالي المحصّل (ج.م)', val: fmt(totalPaid), cls: 'teal' },
        { label: 'إجمالي المتبقي (ج.م)', val: fmt(totalRem), cls: totalRem > 0 ? 'danger' : '' }
      ] : [])
    ];

    document.getElementById('kpiGrid').innerHTML = kpis.map((k) => `
      <div class="kpi-card">
        <div class="kpi-label">${k.label}</div>
        <div class="kpi-val ${k.cls}">${k.val}</div>
      </div>
    `).join('');

    // Smart Assistant Alerts
    const alerts = [];
    if (newAppts > 0) {
      alerts.push({ type: 'warn', text: `يوجد <strong>${newAppts}</strong> حجز جديد وارد من الموقع بانتظار التأكيد مع المريض.` });
    }
    db.checklists.forEach((c) => {
      const missing = [];
      if (c.labs === 'ناقص') missing.push('التحاليل');
      if (c.imaging === 'ناقص') missing.push('الأشعة');
      if (c.anesthesia === 'ناقص') missing.push('كشف التخدير');
      if (c.bloodIcu === 'ناقص') missing.push('الدم/الرعاية');
      if (c.insurance === 'ناقص') missing.push('التأمين');
      if (missing.length) {
        alerts.push({ type: 'warn', text: `حالة <strong>${c.patient}</strong> (${c.caseId}) — ينقصها قبل العملية: ${missing.join('، ')}.` });
      }
    });
    if (currentRole === 'doctor' && totalRem > 0) {
      alerts.push({ type: 'warn', text: `إجمالي المبالغ المتبقية للتحصيل من الحالات النشطة: <strong>${fmt(totalRem)} ج.م</strong>.` });
    }
    if (!alerts.length) {
      alerts.push({ type: 'ok', text: 'كل الحالات والتجهيزات مكتملة ومحدثة — لا توجد تنبيهات معلّقة حالياً.' });
    }

    document.getElementById('smartAlerts').innerHTML = alerts.map((a) => `
      <div class="alert-chip ${a.type}"><span>${a.type === 'ok' ? '✅' : '⚠️'}</span><div>${a.text}</div></div>
    `).join('');
  }

  function renderSpecialtySummary() {
    const specs = ['أورام الثدي', 'الرأس والرقبة', 'أورام نسائية', 'الجهاز الهضمي والكلى', 'أخرى'];
    const rows = specs.map((sp) => {
      const pCount = db.procedures.filter((p) => p.specialty === sp).length;
      const ops = db.operations.filter((o) => o.specialty === sp && o.status !== 'ملغى');
      const fee = ops.reduce((s, o) => s + Number(o.surgeonFee || 0), 0);
      const paid = ops.reduce((s, o) => s + Number(o.paid || 0), 0);
      const rem = Math.max(0, fee - paid);
      return `<tr>
        <td><strong>${sp}</strong></td>
        <td>${pCount}</td>
        <td>${ops.length}</td>
        <td>${currentRole === 'doctor' ? fmt(fee) : '—'}</td>
        <td>${currentRole === 'doctor' ? fmt(paid) : '—'}</td>
        <td>${currentRole === 'doctor' ? fmt(rem) : '—'}</td>
      </tr>`;
    }).join('');
    document.getElementById('specialtySummaryBody').innerHTML = rows;
  }

  function renderAppointments() {
    const filter = document.getElementById('apptStatusFilter').value;
    const list = db.appointments.filter((a) => filter === 'all' || a.status === filter);
    const body = document.getElementById('appointmentsBody');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--ink-500); padding:28px;">لا توجد حجوزات مطابقة حالياً</td></tr>';
      return;
    }
    body.innerHTML = list.map((a) => {
      const idx = db.appointments.indexOf(a);
      const pillCls = a.status === 'مؤكد' ? 'pill-ok' : a.status === 'جديد' ? 'pill-info' : a.status === 'ملغى' ? 'pill-danger' : 'pill-muted';
      const waMsg = encodeURIComponent(`السلام عليكم ${a.name}، نؤكد حجز موعدكم مع د. أحمد حجازي في ${a.branch} (${a.preferredDate || 'أقرب موعد'}).`);
      return `<tr>
        <td>${a.preferredDate || a.createdAt || '—'}</td>
        <td><strong>${a.name}</strong><div style="font-size:0.78rem; color:var(--ink-500);">${a.notes || ''}</div></td>
        <td>${a.phone}</td>
        <td>${a.branch}</td>
        <td>${a.specialty}</td>
        <td>
          <select class="input-sm js-appt-status" data-idx="${idx}">
            ${['جديد', 'مؤكد', 'تم الكشف', 'ملغى'].map((s) => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-teal btn-sm js-convert-op" data-idx="${idx}">تحويل لعملية</button>
          <a href="https://wa.me/${cleanPhone(a.phone)}?text=${waMsg}" target="_blank" class="btn btn-wa btn-sm">واتساب</a>
        </td>
      </tr>`;
    }).join('');
  }

  function renderOperations() {
    const q = (document.getElementById('opsSearch').value || '').trim().toLowerCase();
    const st = document.getElementById('opsStatusFilter').value;
    const list = db.operations.filter((o) => {
      const okSt = st === 'all' || o.status === st;
      const okQ = !q || `${o.patient} ${o.diagnosis} ${o.caseId} ${o.procedure}`.toLowerCase().includes(q);
      return okSt && okQ;
    });
    const body = document.getElementById('operationsBody');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--ink-500); padding:28px;">لا توجد عمليات مسجلة</td></tr>';
      return;
    }
    body.innerHTML = list.map((o) => {
      const idx = db.operations.indexOf(o);
      const rem = Math.max(0, Number(o.surgeonFee || 0) - Number(o.paid || 0));
      const pillCls = o.status === 'مؤكد' ? 'pill-info' : o.status === 'تمت' ? 'pill-ok' : o.status === 'ملغى' ? 'pill-danger' : 'pill-warn';
      const proc = db.procedures.find((p) => p.name === o.procedure);
      const prepText = encodeURIComponent(
        `السلام عليكم ${o.patient}، تعليمات ما قبل عملية (${o.procedure}) مع د. أحمد حجازي يوم ${o.date || ''}:\n` +
        (proc ? `• التحاليل المطلوبة: ${proc.labs}\n• التعليمات: ${proc.instructions}` : '• يرجى الصيام 8 ساعات وإحضار كافة الأشعة والتحاليل.')
      );
      return `<tr>
        <td><strong>${o.caseId}</strong></td>
        <td><strong>${o.patient}</strong><div style="font-size:0.78rem; color:var(--ink-500);">${o.diagnosis}</div></td>
        <td>${o.procedure}<div style="font-size:0.78rem; color:var(--teal-700);">${o.hospital}</div></td>
        <td>${o.date || '—'} • ${o.time || ''}<div style="font-size:0.78rem; color:var(--ink-500);">تخدير: ${o.anesthesia}</div></td>
        <td><span class="pill ${pillCls}">${o.status}</span></td>
        <td class="doctor-only"><strong>${fmt(o.surgeonFee)} ج.م</strong><div style="font-size:0.76rem; color:var(--ink-500);">المستشفى: ${fmt(o.hospitalEst)}</div></td>
        <td class="doctor-only"><span style="color:var(--ok-ink); font-weight:700;">${fmt(o.paid)}</span> / <span style="color:${rem > 0 ? 'var(--danger-ink)' : 'var(--ok-ink)'}; font-weight:700;">${fmt(rem)}</span></td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm js-edit-op" data-idx="${idx}">تعديل</button>
          <a href="https://wa.me/${cleanPhone(o.phone)}?text=${prepText}" target="_blank" class="btn btn-wa btn-sm" title="إرسال تعليمات العملية للمريض">تعليمات واتساب</a>
        </td>
      </tr>`;
    }).join('');
  }

  function renderChecklist() {
    const body = document.getElementById('checklistBody');
    if (!db.checklists.length) {
      body.innerHTML = '<tr><td colspan="9" style="text-align:center; padding:24px;">لا توجد حالات في قائمة التجهيز</td></tr>';
      return;
    }
    const fields = ['labs', 'imaging', 'anesthesia', 'bloodIcu', 'insurance'];
    body.innerHTML = db.checklists.map((c, idx) => {
      const done = fields.filter((f) => c[f] === 'تم' || c[f] === 'غير مطلوب').length;
      const pct = Math.round((done / fields.length) * 100);
      const pill = (field, val) => {
        const cls = val === 'تم' ? 'pill-ok' : val === 'ناقص' ? 'pill-danger' : 'pill-muted';
        return `<button type="button" class="pill pill-click ${cls} js-cycle-check" data-idx="${idx}" data-field="${field}">${val}</button>`;
      };
      return `<tr>
        <td><strong>${c.caseId}</strong><div style="font-size:0.8rem; color:var(--ink-500);">${c.patient}</div></td>
        <td>${c.date || '—'}</td>
        <td>${pill('labs', c.labs)}</td>
        <td>${pill('imaging', c.imaging)}</td>
        <td>${pill('anesthesia', c.anesthesia)}</td>
        <td>${pill('bloodIcu', c.bloodIcu)}</td>
        <td>${pill('insurance', c.insurance)}</td>
        <td><input type="date" class="input-sm js-followup-date" data-idx="${idx}" value="${c.followUpDate || ''}" /></td>
        <td><strong style="color:${pct === 100 ? 'var(--ok-ink)' : 'var(--warn-ink)'};">${pct}%</strong></td>
      </tr>`;
    }).join('');
  }

  function renderProcedures() {
    document.getElementById('proceduresBody').innerHTML = db.procedures.map((p) => `
      <tr>
        <td><strong>${p.id}</strong></td>
        <td><span class="pill pill-info">${p.specialty}</span></td>
        <td><strong>${p.name}</strong></td>
        <td>${p.stay}</td>
        <td style="font-size:0.84rem;">${p.labs}</td>
        <td style="font-size:0.84rem;">${p.instructions}</td>
      </tr>
    `).join('');
  }

  function renderHospitals() {
    document.getElementById('hospitalsBody').innerHTML = db.hospitals.map((h) => `
      <tr>
        <td><strong>${h.id}</strong></td>
        <td><strong>${h.name}</strong></td>
        <td>${h.location}</td>
        <td><span class="pill pill-muted">${h.tier}</span></td>
        <td>${h.coordinator || '—'}</td>
        <td>${h.phone ? `<a href="https://wa.me/${cleanPhone(h.phone)}" target="_blank" class="btn btn-wa btn-sm">${h.phone}</a>` : '—'}</td>
        <td style="font-size:0.84rem;">${h.notes || ''}</td>
      </tr>
    `).join('');
  }

  function cleanPhone(p) {
    const d = String(p || '').replace(/\D/g, '');
    if (d.startsWith('01')) return '2' + d;
    return d;
  }

  // Event Delegation for Tables
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('js-appt-status')) {
      const idx = Number(e.target.dataset.idx);
      db.appointments[idx].status = e.target.value;
      saveDB();
    }
    if (e.target.classList.contains('js-followup-date')) {
      const idx = Number(e.target.dataset.idx);
      db.checklists[idx].followUpDate = e.target.value;
      saveDB();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-cycle-check')) {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      const order = ['ناقص', 'تم', 'غير مطلوب'];
      const cur = db.checklists[idx][field] || 'ناقص';
      db.checklists[idx][field] = order[(order.indexOf(cur) + 1) % order.length];
      saveDB();
    }
    if (e.target.classList.contains('js-edit-op')) {
      openOpModal(Number(e.target.dataset.idx));
    }
    if (e.target.classList.contains('js-convert-op')) {
      const a = db.appointments[Number(e.target.dataset.idx)];
      openOpModal(-1, { patient: a.name, phone: a.phone, diagnosis: a.notes || a.specialty, notes: `محوّل من حجز ${a.branch}` });
    }
    if (e.target.dataset.close) {
      document.getElementById(e.target.dataset.close)?.classList.remove('open');
    }
  });

  document.getElementById('apptStatusFilter').addEventListener('change', renderAppointments);
  document.getElementById('opsStatusFilter').addEventListener('change', renderOperations);
  document.getElementById('opsSearch').addEventListener('input', renderOperations);

  // Add / Edit Operation Modal
  function populateOpSelects() {
    document.getElementById('opProcedure').innerHTML = db.procedures.map((p) => `<option value="${p.name}" data-spec="${p.specialty}">${p.name} (${p.specialty})</option>`).join('');
    document.getElementById('opHospital').innerHTML = db.hospitals.map((h) => `<option value="${h.name}">${h.name} — ${h.location}</option>`).join('');
  }

  function openOpModal(editIdx = -1, prefill = null) {
    populateOpSelects();
    document.getElementById('opEditIndex').value = editIdx;
    if (editIdx >= 0) {
      const o = db.operations[editIdx];
      document.getElementById('opModalTitle').textContent = `تعديل الحالة ${o.caseId}`;
      document.getElementById('opCaseId').value = o.caseId;
      document.getElementById('opPatient').value = o.patient;
      document.getElementById('opPhone').value = o.phone;
      document.getElementById('opDiagnosis').value = o.diagnosis;
      document.getElementById('opProcedure').value = o.procedure;
      document.getElementById('opHospital').value = o.hospital;
      document.getElementById('opDate').value = o.date || '';
      document.getElementById('opTime').value = o.time || '10:00';
      document.getElementById('opAnesthesia').value = o.anesthesia || 'كلي';
      document.getElementById('opStatus').value = o.status || 'قيد التجهيز';
      document.getElementById('opSurgeonFee').value = o.surgeonFee || 0;
      document.getElementById('opHospitalEst').value = o.hospitalEst || 0;
      document.getElementById('opPaid').value = o.paid || 0;
      document.getElementById('opNotes').value = o.notes || '';
      const chk = db.checklists.find((c) => c.caseId === o.caseId);
      document.getElementById('opFollowUp').value = chk?.followUpDate || '';
    } else {
      document.getElementById('opForm').reset();
      document.getElementById('opModalTitle').textContent = 'تسجيل حالة / عملية جديدة';
      const nextNum = String(db.operations.length + 1).padStart(3, '0');
      document.getElementById('opCaseId').value = `CASE-${nextNum}`;
      if (prefill) {
        document.getElementById('opPatient').value = prefill.patient || '';
        document.getElementById('opPhone').value = prefill.phone || '';
        document.getElementById('opDiagnosis').value = prefill.diagnosis || '';
        document.getElementById('opNotes').value = prefill.notes || '';
      }
    }
    document.getElementById('opModal').classList.add('open');
  }

  document.getElementById('quickAddOpBtn').addEventListener('click', () => openOpModal(-1));
  document.getElementById('addOpBtn').addEventListener('click', () => openOpModal(-1));

  document.getElementById('opForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editIdx = Number(document.getElementById('opEditIndex').value);
    const procSel = document.getElementById('opProcedure');
    const spec = procSel.selectedOptions[0]?.dataset.spec || 'أخرى';
    const rec = {
      caseId: document.getElementById('opCaseId').value.trim(),
      patient: document.getElementById('opPatient').value.trim(),
      phone: document.getElementById('opPhone').value.trim(),
      diagnosis: document.getElementById('opDiagnosis').value.trim(),
      specialty: spec,
      procedure: procSel.value,
      hospital: document.getElementById('opHospital').value,
      date: document.getElementById('opDate').value,
      time: document.getElementById('opTime').value,
      anesthesia: document.getElementById('opAnesthesia').value,
      status: document.getElementById('opStatus').value,
      surgeonFee: Number(document.getElementById('opSurgeonFee').value || 0),
      hospitalEst: Number(document.getElementById('opHospitalEst').value || 0),
      paid: Number(document.getElementById('opPaid').value || 0),
      notes: document.getElementById('opNotes').value.trim()
    };
    const followUp = document.getElementById('opFollowUp').value;

    if (editIdx >= 0) {
      db.operations[editIdx] = rec;
      const chk = db.checklists.find((c) => c.caseId === rec.caseId);
      if (chk) { chk.patient = rec.patient; chk.date = rec.date; chk.followUpDate = followUp; }
    } else {
      db.operations.unshift(rec);
      db.checklists.unshift({
        caseId: rec.caseId,
        patient: rec.patient,
        date: rec.date,
        labs: 'ناقص',
        imaging: 'ناقص',
        anesthesia: 'ناقص',
        bloodIcu: 'غير مطلوب',
        insurance: 'غير مطلوب',
        followUpDate: followUp
      });
    }
    document.getElementById('opModal').classList.remove('open');
    saveDB();
  });

  // Add Manual Appointment
  document.getElementById('addApptBtn').addEventListener('click', () => {
    const name = prompt('اسم المريض:');
    if (!name) return;
    const phone = prompt('رقم الهاتف / واتساب:') || '';
    db.appointments.unshift({
      id: `APT-${String(db.appointments.length + 1).padStart(3, '0')}`,
      createdAt: new Date().toISOString().slice(0, 10),
      name: name.trim(),
      phone: phone.trim(),
      branch: 'عيادة مدينة نصر (ميدان الساعة)',
      specialty: 'أورام الثدي التجميلية وإعادة البناء',
      preferredDate: new Date().toISOString().slice(0, 10),
      notes: 'حجز مسجل من العيادة',
      status: 'مؤكد'
    });
    saveDB();
  });

  // Add Hospital
  document.getElementById('addHospBtn').addEventListener('click', () => document.getElementById('hospModal').classList.add('open'));
  document.getElementById('hospForm').addEventListener('submit', (e) => {
    e.preventDefault();
    db.hospitals.push({
      id: `H-${String(db.hospitals.length + 1).padStart(2, '0')}`,
      name: document.getElementById('hName').value.trim(),
      location: document.getElementById('hLoc').value.trim(),
      tier: document.getElementById('hTier').value,
      coordinator: document.getElementById('hCoord').value.trim(),
      phone: document.getElementById('hPhone').value.trim(),
      notes: document.getElementById('hNotes').value.trim()
    });
    document.getElementById('hospForm').reset();
    document.getElementById('hospModal').classList.remove('open');
    saveDB();
  });

  // Add Procedure
  document.getElementById('addProcBtn').addEventListener('click', () => {
    const name = prompt('اسم العملية الجراحية الجديدة:');
    if (!name) return;
    const specialty = prompt('التخصص (أورام الثدي / الرأس والرقبة / أورام نسائية / الجهاز الهضمي والكلى / أخرى):', 'أورام الثدي') || 'أخرى';
    const stay = prompt('مدة الإقامة بالمستشفى:', 'يوم واحد') || 'يوم واحد';
    const labs = prompt('التحاليل المطلوبة:', 'صورة دم كاملة، وظائف كبد وكلى، سيولة') || '';
    const instructions = prompt('تعليمات المريض:', 'صيام 8 ساعات قبل العملية') || '';
    db.procedures.push({
      id: `OP-${String(db.procedures.length + 1).padStart(2, '0')}`,
      specialty, name: name.trim(), stay, labs, instructions
    });
    saveDB();
  });

  // CSV Export (Excel-compatible UTF-8 BOM)
  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const headers = ['Case_ID', 'Patient_Name', 'Phone', 'Diagnosis', 'Specialty', 'Procedure', 'Hospital', 'Date', 'Time', 'Anesthesia', 'Status', 'Surgeon_Fee', 'Hospital_Estimate', 'Paid', 'Remaining', 'Notes'];
    const rows = db.operations.map((o) => [
      o.caseId, o.patient, o.phone, o.diagnosis, o.specialty, o.procedure, o.hospital, o.date, o.time, o.anesthesia, o.status,
      o.surgeonFee, o.hospitalEst, o.paid, Math.max(0, Number(o.surgeonFee || 0) - Number(o.paid || 0)), o.notes
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dr-ahmed-hegazy-operations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });

  // Google Sheets Apps Script Sync
  const syncPill = document.getElementById('syncStatusPill');
  function updateSyncPill() {
    if (config.sheetApiUrl) {
      syncPill.classList.add('connected');
      syncPill.textContent = '✓ مربوط بـ Google Sheet';
    } else {
      syncPill.classList.remove('connected');
      syncPill.textContent = '⚡ وضع محلي (اضغط للربط بـ Google Sheet)';
    }
  }

  function openSyncModal() {
    document.getElementById('sheetApiUrl').value = config.sheetApiUrl || '';
    document.getElementById('setDoctorPin').value = config.doctorPin;
    document.getElementById('setSecPin').value = config.secretaryPin;
    document.getElementById('syncModal').classList.add('open');
  }
  syncPill.addEventListener('click', openSyncModal);
  document.getElementById('openSyncBtn').addEventListener('click', openSyncModal);

  document.getElementById('syncForm').addEventListener('submit', (e) => {
    e.preventDefault();
    config.sheetApiUrl = document.getElementById('sheetApiUrl').value.trim();
    const dPin = document.getElementById('setDoctorPin').value.trim();
    const sPin = document.getElementById('setSecPin').value.trim();
    if (dPin) config.doctorPin = dPin;
    if (sPin) config.secretaryPin = sPin;
    saveConfig();
    document.getElementById('syncModal').classList.remove('open');
    if (config.sheetApiUrl) pushToSheet();
  });

  async function pullFromSheet() {
    if (!config.sheetApiUrl) return;
    try {
      syncPill.textContent = '↻ جاري التحديث من Google Sheet...';
      const res = await fetch(`${config.sheetApiUrl}?action=getAll`);
      const data = await res.json();
      if (data && data.ok && data.db) {
        db = Object.assign(db, data.db);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        renderAll();
      }
    } catch (err) {
      console.warn('Sheet pull skipped:', err);
    } finally {
      updateSyncPill();
    }
  }

  async function pushToSheet() {
    if (!config.sheetApiUrl) return;
    try {
      syncPill.textContent = '↻ جاري الحفظ في Google Sheet...';
      await fetch(config.sheetApiUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'syncAll', db })
      });
    } catch (err) {
      console.warn('Sheet push warning:', err);
    } finally {
      updateSyncPill();
    }
  }

  document.getElementById('syncNowBtn').addEventListener('click', () => {
    if (!config.sheetApiUrl) { openSyncModal(); return; }
    pullFromSheet();
  });

  renderAll();
})();
