/* ==========================================================================
   Dr. Ahmed Hegazy — Stage 3 Protected Patient Portal Logic
   ========================================================================== */
(function () {
  'use strict';

  const PORTAL_KEY = 'dr_hegazy_patient_portal_v1';
  const CLINIC_DB_KEY = 'dr_hegazy_clinic_db_v3';
  const REPORTS_KEY = 'dr_hegazy_patient_reports_v1';
  const OFFICIAL_CFG_KEY = 'dr_hegazy_official_site_cfg_v1';
  const IDLE_LIMIT_SEC = 15 * 60; // 15 minutes auto-logout on inactivity

  const SEED_ACCOUNTS = [
    {
      id: 'PT-01',
      caseId: 'CASE-01',
      bookingRef: 'HGY-1001',
      name: 'مريض 1 (نموذج تجريبي)',
      phone: '01011110001',
      password: '123456',
      status: 'مفعّل',
      statusReason: '',
      requireOtp: true,
      consentAt: '2026-12-28 09:00',
      approvedBy: 'د. أحمد حجازي',
      approvedAt: '2026-12-28 09:15',
      instructions: [
        'إحضار جميع الأشعة السابقة (الماموجرام والسونار) مع الأفلام أو الـ CD.',
        'إحضار تقرير تحليل الأنسجة (الباثولوجي) والصبغات المناعية إن وُجدت.',
        'الصيام 8 ساعات قبل موعد العملية المحدد (يُؤكد التوقيت قبلها بـ 24 ساعة).',
        'عدم إيقاف أي دواء سيولة أو ضغط أو سكر إلا بتعليمات مباشرة من الطبيب.'
      ],
      notifications: [
        { date: '2026-12-28 10:00', channel: 'واتساب', text: 'تم تأكيد موعدك القادم في عيادة د. أحمد حجازي. لمراجعة التفاصيل والتعليمات يُرجى الدخول إلى صفحتك الخاصة.' },
        { date: '2026-12-27 18:30', channel: 'رسالة نصية', text: 'تذكير لطيف بموعد المراجعة وتجهيز التقارير عبر صفحتك الخاصة قبل الزيارة.' }
      ],
      activityLog: [
        { time: '2026-12-28 09:15', actor: 'إدارة العيادة (د. أحمد حجازي)', action: 'اعتماد وتفعيل الصفحة الخاصة للمريض' }
      ]
    },
    {
      id: 'PT-02',
      caseId: 'CASE-02',
      bookingRef: 'HGY-1002',
      name: 'مريض 2 (نموذج تجريبي)',
      phone: '01022220002',
      password: '123456',
      status: 'قيد انتظار موافقة الإدارة',
      statusReason: '',
      requireOtp: false,
      consentAt: '2026-12-28 11:00',
      instructions: [],
      notifications: [],
      activityLog: [
        { time: '2026-12-28 11:00', actor: 'المريض', action: 'إرسال طلب فتح صفحة خاصة مؤمّنة' }
      ]
    },
    {
      id: 'PT-03',
      caseId: 'CASE-03',
      bookingRef: 'HGY-1003',
      name: 'مريض 3 (نموذج تجريبي)',
      phone: '01033330003',
      password: '123456',
      status: 'موقوف',
      statusReason: 'تم إيقاف الصفحة مؤقتاً لحين تأكيد رقم الهاتف الجديد مع منسق العيادة حفاظاً على سرية البيانات.',
      requireOtp: false,
      consentAt: '2026-12-26 14:00',
      instructions: [],
      notifications: [],
      activityLog: [
        { time: '2026-12-27 16:00', actor: 'إدارة العيادة', action: 'إيقاف مؤقت للصفحة الخاصة لحين تحديث رقم الهاتف' }
      ]
    }
  ];

  function loadAccounts() {
    try {
      const saved = JSON.parse(localStorage.getItem(PORTAL_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    localStorage.setItem(PORTAL_KEY, JSON.stringify(SEED_ACCOUNTS));
    return JSON.parse(JSON.stringify(SEED_ACCOUNTS));
  }

  function saveAccounts(accounts) {
    try {
      localStorage.setItem(PORTAL_KEY, JSON.stringify(accounts));
    } catch {}
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function getClinicContactLink() {
    try {
      const cfg = JSON.parse(localStorage.getItem(OFFICIAL_CFG_KEY) || '{}') || {};
      const digits = (cfg.whatsapp || cfg.phone || '').replace(/[^\d]/g, '').replace(/^0/, '20');
      const msg = encodeURIComponent('السلام عليكم، أتواصل بخصوص صفحتي الخاصة في عيادة د. أحمد حجازي.');
      return digits ? `https://wa.me/${digits}?text=${msg}` : `index.html#booking`;
    } catch {
      return 'index.html#booking';
    }
  }

  function logActivity(accountId, actor, action) {
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) return;
    if (!Array.isArray(acc.activityLog)) acc.activityLog = [];
    acc.activityLog.unshift({
      time: new Date().toISOString().slice(0, 16).replace('T', ' '),
      actor,
      action
    });
    acc.activityLog = acc.activityLog.slice(0, 60);
    saveAccounts(accounts);
  }

  function setFieldErr(inputId, msg) {
    const el = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    if (errEl) errEl.textContent = msg || '';
    el?.closest('.pfield')?.classList.toggle('has-error', Boolean(msg));
  }

  // DOM Elements
  const authScreen = document.getElementById('portalAuthScreen');
  const appScreen = document.getElementById('portalAppScreen');
  const tabLoginBtn = document.getElementById('tabLoginBtn');
  const tabRegisterBtn = document.getElementById('tabRegisterBtn');
  const loginForm = document.getElementById('patientLoginForm');
  const otpForm = document.getElementById('patientOtpForm');
  const regForm = document.getElementById('patientRegisterForm');
  const authStatusBanner = document.getElementById('authStatusBanner');
  const regFeedbackBanner = document.getElementById('regFeedbackBanner');
  const otpInfoBox = document.getElementById('otpInfoBox');
  const sessionTimerPill = document.getElementById('sessionTimerPill');

  let activeAccountId = null;
  let pendingOtpAccount = null;
  let generatedOtp = '';
  let idleRemaining = IDLE_LIMIT_SEC;
  let idleInterval = null;

  // Auth Tab Switching
  function showAuthTab(mode) {
    const isLogin = mode === 'login';
    tabLoginBtn.classList.toggle('active', isLogin);
    tabLoginBtn.setAttribute('aria-selected', String(isLogin));
    tabRegisterBtn.classList.toggle('active', !isLogin);
    tabRegisterBtn.setAttribute('aria-selected', String(!isLogin));
    loginForm.style.display = isLogin ? '' : 'none';
    regForm.style.display = isLogin ? 'none' : '';
    otpForm.style.display = 'none';
    authStatusBanner.style.display = 'none';
    regFeedbackBanner.style.display = 'none';
  }
  tabLoginBtn?.addEventListener('click', () => showAuthTab('login'));
  tabRegisterBtn?.addEventListener('click', () => showAuthTab('register'));

  // Demo quick fill
  document.querySelectorAll('.js-fill-demo').forEach((btn) => {
    btn.addEventListener('click', () => {
      showAuthTab('login');
      document.getElementById('loginIdentifier').value = btn.dataset.id || '';
      document.getElementById('loginPassword').value = btn.dataset.pw || '';
      setFieldErr('loginIdentifier', '');
      setFieldErr('loginPassword', '');
      authStatusBanner.style.display = 'none';
    });
  });

  function showAuthBanner(typeClass, html) {
    authStatusBanner.className = `auth-status-banner ${typeClass}`;
    authStatusBanner.innerHTML = html;
    authStatusBanner.style.display = 'block';
  }

  // Login Submit
  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    authStatusBanner.style.display = 'none';
    const ident = (document.getElementById('loginIdentifier').value || '').trim();
    const pw = (document.getElementById('loginPassword').value || '').trim();
    let invalid = false;

    if (!ident) {
      setFieldErr('loginIdentifier', 'يُرجى إدخال رقم الموبايل أو كود المريض.');
      invalid = true;
    } else setFieldErr('loginIdentifier', '');

    if (!pw) {
      setFieldErr('loginPassword', 'يُرجى إدخال كلمة المرور.');
      invalid = true;
    } else setFieldErr('loginPassword', '');

    if (invalid) return;

    const accounts = loadAccounts();
    const identDigits = ident.replace(/\D/g, '');
    const match = accounts.find((a) => {
      const phoneDigits = String(a.phone || '').replace(/\D/g, '');
      const sameId = String(a.caseId || '').toUpperCase() === ident.toUpperCase() ||
        String(a.bookingRef || '').toUpperCase() === ident.toUpperCase() ||
        (identDigits.length >= 6 && phoneDigits === identDigits);
      return sameId && a.password === pw;
    });

    if (!match) {
      showAuthBanner('status-danger', 'بيانات الدخول غير صحيحة. تأكد من رقم الموبايل أو كود المريض وكلمة المرور، أو أرسل طلب تفعيل جديد.');
      return;
    }

    const contactHref = getClinicContactLink();
    if (match.status === 'قيد انتظار موافقة الإدارة') {
      showAuthBanner('status-pending', `
        <strong>طلبك قيد المراجعة لدى إدارة العيادة</strong><br/>
        لا تُعرض أي بيانات طبية قبل اعتماد وتفعيل الصفحة الخاصة من إدارة العيادة.<br/>
        <a href="${contactHref}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800;">التواصل مع منسق العيادة للاستفسار</a>
      `);
      return;
    }

    if (match.status === 'مرفوض') {
      showAuthBanner('status-danger', `
        <strong>لم يتم تفعيل الصفحة الخاصة</strong><br/>
        السبب: ${escapeHtml(match.statusReason || 'يُرجى مراجعة بياناتك مع إدارة العيادة.')}<br/>
        <a href="${contactHref}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800;">التواصل مع إدارة العيادة</a>
      `);
      return;
    }

    if (match.status === 'موقوف') {
      showAuthBanner('status-danger', `
        <strong>تم إيقاف الصفحة الخاصة مؤقتاً</strong><br/>
        سبب الإيقاف: ${escapeHtml(match.statusReason || 'يُرجى التواصل مع إدارة العيادة لإعادة التفعيل.')}<br/>
        <a href="${contactHref}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800;">التواصل مع إدارة العيادة لإعادة التفعيل</a>
      `);
      return;
    }

    // Approved account — check if OTP extra verification is enabled
    if (match.requireOtp) {
      pendingOtpAccount = match;
      generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
      loginForm.style.display = 'none';
      otpForm.style.display = '';
      document.getElementById('otpCodeInput').value = '';
      setFieldErr('otpCodeInput', '');
      const maskedPhone = String(match.phone || '').replace(/(\d{3})\d+(\d{3})/, '$1****$2');
      otpInfoBox.innerHTML = `
        <strong>تحقق إضافي لحماية ملفك الطبي:</strong><br/>
        تم إرسال كود تحقق مؤقت إلى موبايل المريض (<code>${escapeHtml(maskedPhone)}</code>).<br/>
        <span style="font-size:0.82rem; color:var(--teal-700);">كود التجربة الحالي (قبل ربط بوابة SMS/WhatsApp): <strong style="font-size:1rem; letter-spacing:2px;">${generatedOtp}</strong></span>
      `;
      return;
    }

    enterPortal(match.id, 'دخول المريض إلى الصفحة الخاصة');
  });

  // OTP Submit
  otpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = (document.getElementById('otpCodeInput').value || '').trim();
    if (code !== generatedOtp) {
      setFieldErr('otpCodeInput', 'كود التحقق غير مطابق، يُرجى التأكد وإعادة المحاولة.');
      return;
    }
    setFieldErr('otpCodeInput', '');
    const accId = pendingOtpAccount?.id;
    pendingOtpAccount = null;
    generatedOtp = '';
    if (accId) enterPortal(accId, 'دخول المريض إلى الصفحة الخاصة (بعد التحقق بكود OTP)');
  });

  document.getElementById('cancelOtpBtn')?.addEventListener('click', () => {
    pendingOtpAccount = null;
    generatedOtp = '';
    showAuthTab('login');
  });

  // New Portal Request Registration
  regForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    regFeedbackBanner.style.display = 'none';
    const name = (document.getElementById('regName').value || '').trim();
    const phone = (document.getElementById('regPhone').value || '').trim();
    const bookingRef = (document.getElementById('regBookingRef').value || '').trim().toUpperCase();
    const pw = (document.getElementById('regPassword').value || '').trim();
    const consent = document.getElementById('regPortalConsent').checked;

    let firstInvalid = null;
    if (!name || name.length < 3) {
      setFieldErr('regName', 'يُرجى كتابة اسم المريض بالكامل.');
      firstInvalid = firstInvalid || document.getElementById('regName');
    } else setFieldErr('regName', '');

    if (!phone || phone.replace(/\D/g, '').length < 8) {
      setFieldErr('regPhone', 'يُرجى إدخال رقم موبايل صحيح.');
      firstInvalid = firstInvalid || document.getElementById('regPhone');
    } else setFieldErr('regPhone', '');

    if (!pw || pw.length < 6) {
      setFieldErr('regPassword', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      firstInvalid = firstInvalid || document.getElementById('regPassword');
    } else setFieldErr('regPassword', '');

    if (!consent) {
      setFieldErr('regPortalConsent', 'الموافقة الصريحة شرط أساسي لإنشاء الصفحة الخاصة.');
      firstInvalid = firstInvalid || document.getElementById('regPortalConsent');
    } else setFieldErr('regPortalConsent', '');

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const accounts = loadAccounts();
    const newAcc = {
      id: 'PT-' + String(Date.now()).slice(-4),
      caseId: bookingRef || ('PT-' + String(Date.now()).slice(-4)),
      bookingRef,
      name,
      phone,
      password: pw,
      status: 'قيد انتظار موافقة الإدارة',
      statusReason: '',
      requireOtp: true,
      consentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      instructions: [
        'إحضار جميع الأشعة السابقة (الأفلام أو الـ CD) وتقارير الباثولوجي إن وُجدت.',
        'الحضور قبل الموعد بـ 15 دقيقة لتسجيل الملف الطبي.'
      ],
      notifications: [
        { date: new Date().toISOString().slice(0, 16).replace('T', ' '), channel: 'النظام', text: 'تم استلام طلب فتح صفحتك الخاصة، وسيصلك إشعار فور اعتمادها من إدارة العيادة.' }
      ],
      activityLog: [
        { time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: name, action: 'إرسال طلب فتح صفحة خاصة مؤمّنة مع الموافقة الصريحة' }
      ]
    };
    accounts.unshift(newAcc);
    saveAccounts(accounts);

    regForm.reset();
    regFeedbackBanner.className = 'auth-status-banner status-ok';
    regFeedbackBanner.innerHTML = `<strong>تم إرسال طلبك بنجاح!</strong><br/>حالة الحساب الآن: <strong>قيد انتظار موافقة الإدارة</strong>. فور اعتماد إدارة العيادة لطلبك من لوحة التحكم، يمكنك الدخول مباشرة برقم هاتفك وكلمة المرور.`;
    regFeedbackBanner.style.display = 'block';
  });

  // Session Idle Timer
  function resetIdleTimer() {
    idleRemaining = IDLE_LIMIT_SEC;
    updateTimerLabel();
  }

  function updateTimerLabel() {
    if (!sessionTimerPill) return;
    const m = String(Math.floor(idleRemaining / 60)).padStart(2, '0');
    const s = String(idleRemaining % 60).padStart(2, '0');
    sessionTimerPill.textContent = `انتهاء الجلسة بعد خمول: ${m}:${s}`;
  }

  function startIdleWatch() {
    stopIdleWatch();
    resetIdleTimer();
    idleInterval = setInterval(() => {
      idleRemaining -= 1;
      updateTimerLabel();
      if (idleRemaining <= 0) {
        logoutPortal('انتهت جلستك تلقائياً بعد فترة خمول لحماية خصوصية بياناتك الطبية. يُرجى تسجيل الدخول مجدداً.');
      }
    }, 1000);
  }

  function stopIdleWatch() {
    if (idleInterval) {
      clearInterval(idleInterval);
      idleInterval = null;
    }
  }

  ['click', 'keydown', 'mousemove', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, () => {
      if (activeAccountId) resetIdleTimer();
    }, { passive: true });
  });

  // Render Authenticated Portal
  function enterPortal(accountId, logMsg) {
    activeAccountId = accountId;
    logActivity(accountId, 'المريض', logMsg);
    authScreen.style.display = 'none';
    appScreen.style.display = 'block';
    renderPortalData();
    startIdleWatch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function logoutPortal(reasonMsg) {
    if (activeAccountId) {
      logActivity(activeAccountId, 'المريض', reasonMsg ? 'انتهاء الجلسة تلقائياً بسبب الخمول' : 'تسجيل خروج آمن من الصفحة الخاصة');
    }
    activeAccountId = null;
    stopIdleWatch();
    appScreen.style.display = 'none';
    authScreen.style.display = 'block';
    showAuthTab('login');
    if (reasonMsg) {
      showAuthBanner('status-pending', escapeHtml(reasonMsg));
    }
  }

  document.getElementById('portalLogoutBtn')?.addEventListener('click', () => logoutPortal(''));

  // Portal Tabs
  document.querySelectorAll('.pnav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pnav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.ptab-panel').forEach((p) => p.classList.toggle('active', p.id === btn.dataset.ptab));
    });
  });

  function renderPortalData() {
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!acc) return logoutPortal('');

    document.getElementById('portalPatientName').textContent = acc.name;
    document.getElementById('portalPatientMeta').textContent = `كود الملف: ${acc.caseId || acc.id} • الهاتف: ${acc.phone} • حالة الصفحة: ${acc.status}`;

    // 1. Appointments (synced from Clinic DB)
    const db = (() => {
      try { return JSON.parse(localStorage.getItem(CLINIC_DB_KEY) || '{}') || {}; } catch { return {}; }
    })();
    const phoneDigits = String(acc.phone || '').replace(/\D/g, '');
    const appts = (db.appointments || []).filter((a) =>
      String(a.caseId || '').toUpperCase() === String(acc.caseId || '').toUpperCase() ||
      String(a.id || '').toUpperCase() === String(acc.bookingRef || '').toUpperCase() ||
      (phoneDigits.length >= 6 && String(a.phone || '').replace(/\D/g, '') === phoneDigits)
    );
    const apptList = document.getElementById('portalAppointmentsList');
    if (!appts.length) {
      apptList.innerHTML = '<div class="pitem">لا توجد مواعيد مسجلة حالياً على هذا الرقم. يمكنك حجز موعد جديد من الزر أعلاه.</div>';
    } else {
      apptList.innerHTML = appts.map((a) => `
        <div class="pitem">
          <div class="pitem-top">
            <div>
              <strong>${escapeHtml(a.branch)}</strong> — ${escapeHtml(a.specialty || '')}
              <div style="font-size:0.84rem; color:var(--ink-500);">رقم الحجز: ${escapeHtml(a.id)} • الموعد: ${escapeHtml(a.preferredDate || a.createdAt || '—')}</div>
            </div>
            <span class="pbadge ${a.status === 'مؤكد' || a.status === 'تم الكشف' ? 'pbadge-teal' : 'pbadge-amber'}">${escapeHtml(a.status || 'جديد')}</span>
          </div>
          ${a.address ? `<div style="font-size:0.84rem; color:var(--ink-700);">${escapeHtml(a.address)} ${a.maps ? `<a href="${a.maps}" target="_blank" rel="noopener noreferrer" style="color:var(--teal-700); font-weight:800; text-decoration:underline; margin-right:6px;">خرائط جوجل</a>` : ''}</div>` : ''}
        </div>
      `).join('');
    }

    // 2. Reports & Radiology (synced from Stage 2)
    const allReports = (() => {
      try { return JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]') || []; } catch { return []; }
    })();
    const matchingRefs = new Set([
      String(acc.bookingRef || '').toUpperCase(),
      String(acc.caseId || '').toUpperCase(),
      ...appts.map((a) => String(a.id || '').toUpperCase())
    ].filter(Boolean));
    const myReports = allReports.filter((r) => matchingRefs.has(String(r.bookingRef || '').toUpperCase()));
    const repEl = document.getElementById('portalReportsList');
    if (!myReports.length) {
      repEl.innerHTML = '<div class="pitem">لم تُرفع تقارير أو أشعات مرتبطة بملفك بعد. يمكنك رفعها من زر «رفع تقرير أو أشعة جديدة» أعلاه.</div>';
    } else {
      repEl.innerHTML = myReports.map((r) => {
        const badgeCls = r.status === 'اطّلع عليه الدكتور' ? 'pbadge-teal' : r.status === 'قيد المراجعة' ? 'pbadge-amber' : 'pbadge-slate';
        return `
          <div class="pitem">
            <div class="pitem-top">
              <div>
                <strong>${escapeHtml(r.fileName)}</strong>
                <div style="font-size:0.82rem; color:var(--ink-500);">التصنيف: ${escapeHtml(r.category)} • الحجز: ${escapeHtml(r.bookingRef)} ${r.examDate ? `• تاريخ الفحص: ${escapeHtml(r.examDate)}` : ''} • الحجم: ${escapeHtml(r.sizeLabel)}</div>
              </div>
              <span class="pbadge ${badgeCls}">${escapeHtml(r.status)}</span>
            </div>
            ${r.note ? `<div style="font-size:0.85rem; color:var(--ink-700);">${escapeHtml(r.note)}</div>` : ''}
          </div>
        `;
      }).join('');
    }

    // 3. Treatment & Surgery Plan
    const ops = (db.operations || []).filter((o) =>
      String(o.caseId || '').toUpperCase() === String(acc.caseId || '').toUpperCase() ||
      (phoneDigits.length >= 6 && String(o.phone || '').replace(/\D/g, '') === phoneDigits)
    );
    const planEl = document.getElementById('portalPlanBody');
    if (!ops.length) {
      planEl.innerHTML = `
        <div class="pitem">
          <strong>مسار المتابعة الحالي:</strong>
          <div class="plan-steps">
            <div class="plan-step done"><span class="plan-step-num">1</span><div><strong>تقييم أولي ومراجعة التقارير</strong><div style="font-size:0.84rem; color:var(--ink-500);">يتم تحديد خطة العلاج التفصيلية بعد الكشف ومراجعة الأشعة والباثولوجي.</div></div></div>
            <div class="plan-step"><span class="plan-step-num">2</span><div><strong>تأكيد الخطة الجراحية أو المتابعة الدورية</strong><div style="font-size:0.84rem; color:var(--ink-500);">تُحدّث هذه الخطوات تلقائياً من ملفك لدى د. أحمد حجازي.</div></div></div>
          </div>
        </div>
      `;
    } else {
      planEl.innerHTML = ops.map((o) => `
        <div class="pitem">
          <div class="pitem-top">
            <div>
              <strong>${escapeHtml(o.procedure)}</strong>
              <div style="font-size:0.84rem; color:var(--ink-500);">المستشفى: ${escapeHtml(o.hospital)} • الموعد: ${escapeHtml(o.date || 'يُحدد بالتنسيق')}</div>
            </div>
            <span class="pbadge pbadge-teal">${escapeHtml(o.status || 'قيد المتابعة')}</span>
          </div>
          <div class="plan-steps">
            <div class="plan-step done"><span class="plan-step-num">1</span><div><strong>التقييم ومراجعة الفحوصات والأشعة</strong></div></div>
            <div class="plan-step ${o.status !== 'تحضير' ? 'done' : ''}"><span class="plan-step-num">2</span><div><strong>التحضير للعملية والتنسيق مع المستشفى</strong></div></div>
            <div class="plan-step ${o.status === 'تمت العملية' || o.status === 'متابعة ما بعد العملية' ? 'done' : ''}"><span class="plan-step-num">3</span><div><strong>إجراء العملية والمتابعة الدورية حتى تمام الشفاء</strong></div></div>
          </div>
        </div>
      `).join('');
    }

    // 4. Pre-Visit / Pre-Op Instructions
    const prepEl = document.getElementById('portalPrepBody');
    const instr = (acc.instructions && acc.instructions.length) ? acc.instructions : [
      'إحضار جميع الأشعة السابقة (الأفلام أو الـ CD) وتقارير الباثولوجي إن وُجدت.',
      'إحضار قائمة بالأدوية الحالية خاصة أدوية السيولة أو الضغط أو السكر.',
      'الحضور قبل الموعد بـ 15 دقيقة لتحديث الملف الطبي.'
    ];
    prepEl.innerHTML = instr.map((line, i) => `
      <div class="pitem" style="display:flex; gap:10px; align-items:flex-start;">
        <span class="plan-step-num">${i + 1}</span>
        <span>${escapeHtml(line)}</span>
      </div>
    `).join('');

    // 5. Sent Notifications (non-sensitive text)
    const notifsEl = document.getElementById('portalNotifsList');
    const notifs = acc.notifications || [];
    notifsEl.innerHTML = notifs.length
      ? notifs.map((n) => `
        <div class="pitem">
          <div class="pitem-top">
            <strong>${escapeHtml(n.channel || 'تنبيه')}</strong>
            <span style="font-size:0.8rem; color:var(--ink-500);">${escapeHtml(n.date || '')}</span>
          </div>
          <div style="font-size:0.9rem; color:var(--ink-700);">${escapeHtml(n.text)}</div>
        </div>
      `).join('')
      : '<div class="pitem">لا توجد تنبيهات مرسلة حالياً.</div>';

    // 6. Activity Audit Log
    const actEl = document.getElementById('portalActivityList');
    const logs = acc.activityLog || [];
    actEl.innerHTML = logs.length
      ? logs.map((l) => `
        <div class="pitem">
          <div class="pitem-top">
            <strong>${escapeHtml(l.actor)}</strong>
            <span style="font-size:0.8rem; color:var(--ink-500);">${escapeHtml(l.time)}</span>
          </div>
          <div style="font-size:0.88rem; color:var(--ink-700);">${escapeHtml(l.action)}</div>
        </div>
      `).join('')
      : '<div class="pitem">لا توجد سجلات نشاط بعد.</div>';
  }

  // Ensure initial accounts are seeded
  loadAccounts();
})();
