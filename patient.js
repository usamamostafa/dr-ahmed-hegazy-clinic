/* ==========================================================================
   Dr. Ahmed Hegazy — Stage 3 + Stage 4 (Companion) + Stage 5 (Notifications)
   Protected Patient Portal Logic
   ========================================================================== */
(function () {
  'use strict';

  const PORTAL_KEY = 'dr_hegazy_patient_portal_v1';
  const CLINIC_DB_KEY = 'dr_hegazy_clinic_db_v3';
  const REPORTS_KEY = 'dr_hegazy_patient_reports_v1';
  const OFFICIAL_CFG_KEY = 'dr_hegazy_official_site_cfg_v1';
  const IDLE_LIMIT_SEC = 15 * 60; // 15 minutes auto-logout on inactivity

  const NOTIF_TYPES = [
    { key: 'confirm', label: 'تأكيد الموعد والمكان' },
    { key: 'reminder', label: 'تذكير قبل الموعد' },
    { key: 'prep', label: 'تحضير وصيام قبل العملية أو الكشف' },
    { key: 'change', label: 'تغيير أو إلغاء الموعد' },
    { key: 'postop', label: 'تعليمات ومتابعة ما بعد العملية' }
  ];

  function defaultNotifPrefs() {
    return {
      consent: true,
      consentAt: '2026-12-28 09:15',
      rules: {
        confirm: { target: 'both', channel: 'واتساب' },
        reminder: { target: 'both', channel: 'واتساب' },
        prep: { target: 'both', channel: 'واتساب' },
        change: { target: 'both', channel: 'واتساب' },
        postop: { target: 'patient', channel: 'واتساب' }
      }
    };
  }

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
      companion: {
        name: 'أ. سارة (ابنة المريض)',
        relation: 'ابن / ابنة',
        phone: '01099990001',
        email: 'sara.family@example.com',
        password: '123456',
        active: true,
        grantedAt: '2026-12-28 09:20'
      },
      notifPrefs: defaultNotifPrefs(),
      instructions: [
        'إحضار جميع الأشعة السابقة (الماموجرام والسونار) مع الأفلام أو الـ CD.',
        'إحضار تقرير تحليل الأنسجة (الباثولوجي) والصبغات المناعية إن وُجدت.',
        'الصيام 8 ساعات قبل موعد العملية المحدد (يُؤكد التوقيت قبلها بـ 24 ساعة).',
        'عدم إيقاف أي دواء سيولة أو ضغط أو سكر إلا بتعليمات مباشرة من الطبيب.'
      ],
      notifications: [
        {
          id: 'NTF-101',
          type: 'تأكيد الموعد والمكان',
          date: '2026-12-28 10:00',
          channel: 'واتساب',
          recipientLabel: 'المريض والمرافق معاً',
          text: 'تم تأكيد موعدك القادم في عيادة د. أحمد حجازي. لمراجعة التفاصيل والتعليمات يُرجى الدخول إلى صفحتك الخاصة.',
          response: ''
        },
        {
          id: 'NTF-102',
          type: 'تذكير قبل الموعد',
          date: '2026-12-27 18:30',
          channel: 'رسالة نصية',
          recipientLabel: 'المريض والمرافق معاً',
          text: 'تذكير لطيف بموعد المراجعة وتجهيز التقارير عبر صفحتك الخاصة قبل الزيارة.',
          response: ''
        }
      ],
      activityLog: [
        { time: '2026-12-28 09:20', actor: 'مريض 1 (نموذج تجريبي)', action: 'اعتماد المرافق «أ. سارة (ابنة المريض)» بكامل صلاحيات المريض' },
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
      companion: null,
      notifPrefs: defaultNotifPrefs(),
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
      companion: null,
      notifPrefs: defaultNotifPrefs(),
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
      if (Array.isArray(saved) && saved.length) {
        let dirty = false;
        saved.forEach((acc) => {
          if (!acc.notifPrefs || !acc.notifPrefs.rules) {
            acc.notifPrefs = defaultNotifPrefs();
            dirty = true;
          }
          if (acc.id === 'PT-01' && acc.companion === undefined) {
            acc.companion = JSON.parse(JSON.stringify(SEED_ACCOUNTS[0].companion));
            dirty = true;
          }
        });
        if (dirty) localStorage.setItem(PORTAL_KEY, JSON.stringify(saved));
        return saved;
      }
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

  function getClinicWhatsAppDigits() {
    try {
      const cfg = JSON.parse(localStorage.getItem(OFFICIAL_CFG_KEY) || '{}') || {};
      const items = Array.isArray(cfg.items) ? cfg.items : [];
      const waItem = items.find((i) => i.key === 'clinicWhatsapp')?.value || items.find((i) => i.key === 'clinicPhone')?.value || cfg.whatsapp || cfg.phone || '';
      return String(waItem).replace(/[^\d]/g, '').replace(/^0/, '20');
    } catch {
      return '';
    }
  }

  function getClinicContactLink(customText) {
    const digits = getClinicWhatsAppDigits();
    const msg = encodeURIComponent(customText || 'السلام عليكم، أتواصل بخصوص صفحتي الخاصة في عيادة د. أحمد حجازي.');
    return digits ? `https://wa.me/${digits}?text=${msg}` : `https://wa.me/?text=${msg}`;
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
    acc.activityLog = acc.activityLog.slice(0, 80);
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
  const companionModeStrip = document.getElementById('companionModeStrip');
  const navTabCompanion = document.getElementById('navTabCompanion');

  let activeAccountId = null;
  let activeActor = { isCompanion: false, name: 'المريض', label: 'المريض' };
  let pendingOtpSession = null;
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

  document.getElementById('googlePatientSignInBtn')?.addEventListener('click', async () => {
    authStatusBanner.style.display = 'none';
    if (!window.ClinicCloud) {
      showAuthBanner('status-pending', 'جارٍ تهيئة الاتصال السحابي... يُرجى المحاولة بعد ثانية.');
      return;
    }
    try {
      const user = await window.ClinicCloud.signInWithGoogle();
      if (!user) return;
      const cloudProfile = await window.ClinicCloud.loadOrCreatePatientPortalCloud(user);
      if (!cloudProfile) {
        showAuthBanner('status-danger', 'تعذّر قراءة ملف المريض من قاعدة البيانات. يُرجى المحاولة مجدداً.');
        return;
      }
      const accounts = loadAccounts();
      const idx = accounts.findIndex((a) => a.id === cloudProfile.uid || a.uid === cloudProfile.uid);
      if (idx >= 0) accounts[idx] = { ...accounts[idx], ...cloudProfile };
      else accounts.unshift(cloudProfile);
      saveAccounts(accounts);

      if (cloudProfile.status !== 'مفعّل') {
        const contactHref = getClinicContactLink();
        showAuthBanner(
          cloudProfile.status === 'قيد انتظار موافقة الإدارة' ? 'status-pending' : 'status-danger',
          `<strong>حالة صفحتك الخاصة: ${escapeHtml(cloudProfile.status)}</strong><br/>${escapeHtml(cloudProfile.statusReason || 'لا تُعرض أي بيانات طبية قبل اعتماد وتفعيل الصفحة الخاصة من إدارة العيادة.')}<br/><a href="${contactHref}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800;">التواصل مع إدارة العيادة</a>`
        );
        return;
      }
      enterPortal(cloudProfile.id || cloudProfile.uid, { isCompanion: false, name: cloudProfile.name, relation: '', label: `المريض: ${cloudProfile.name}` }, 'دخول آمن بحساب جوجل (Cloud Sync)');
    } catch {
      showAuthBanner('status-pending', 'تعذّر فتح نافذة تسجيل الدخول بحساب جوجل.');
    }
  });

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

  // Login Submit (Supports Both Patient & Authorized Companion)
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

    // 1. Check Patient credentials
    let match = accounts.find((a) => {
      const phoneDigits = String(a.phone || '').replace(/\D/g, '');
      const sameId = String(a.caseId || '').toUpperCase() === ident.toUpperCase() ||
        String(a.bookingRef || '').toUpperCase() === ident.toUpperCase() ||
        (identDigits.length >= 6 && phoneDigits === identDigits);
      return sameId && a.password === pw;
    });
    let isCompanionLogin = false;

    // 2. If not patient, check Authorized Companion credentials
    if (!match) {
      match = accounts.find((a) => {
        if (!a.companion) return false;
        const compDigits = String(a.companion.phone || '').replace(/\D/g, '');
        return identDigits.length >= 6 && compDigits === identDigits && a.companion.password === pw;
      });
      if (match) isCompanionLogin = true;
    }

    if (!match) {
      showAuthBanner('status-danger', 'بيانات الدخول غير صحيحة. تأكد من رقم الموبايل أو كود المريض وكلمة المرور، أو أرسل طلب تفعيل جديد.');
      return;
    }

    const contactHref = getClinicContactLink();
    if (isCompanionLogin && match.companion && match.companion.active === false) {
      showAuthBanner('status-danger', '<strong>تم إلغاء صلاحية المرافق</strong><br/>قام المريض بإلغاء صلاحية دخول هذا الحساب إلى صفحته الخاصة.');
      return;
    }

    if (match.status === 'قيد انتظار موافقة الإدارة') {
      showAuthBanner('status-pending', `
        <strong>طلب الصفحة الخاصة قيد المراجعة لدى إدارة العيادة</strong><br/>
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

    const actorInfo = isCompanionLogin
      ? { isCompanion: true, name: match.companion.name, relation: match.companion.relation, label: `المرافق: ${match.companion.name} (${match.companion.relation})` }
      : { isCompanion: false, name: match.name, relation: '', label: `المريض: ${match.name}` };

    // Approved account — check if OTP extra verification is enabled (for patient login)
    if (match.requireOtp && !isCompanionLogin) {
      pendingOtpSession = { accountId: match.id, actor: actorInfo };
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

    enterPortal(match.id, actorInfo, isCompanionLogin
      ? `دخول المرافق (${match.companion.name} — ${match.companion.relation}) إلى الصفحة الخاصة بكامل الصلاحيات`
      : 'دخول المريض إلى الصفحة الخاصة');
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
    const sess = pendingOtpSession;
    pendingOtpSession = null;
    generatedOtp = '';
    if (sess) enterPortal(sess.accountId, sess.actor, 'دخول المريض إلى الصفحة الخاصة (بعد التحقق بكود OTP)');
  });

  document.getElementById('cancelOtpBtn')?.addEventListener('click', () => {
    pendingOtpSession = null;
    generatedOtp = '';
    showAuthTab('login');
  });

  function isStrongPassword(pw) {
    return typeof pw === 'string' && pw.length >= 8 && /[A-Za-z\u0600-\u06FF]/.test(pw) && /\d/.test(pw);
  }

  // Password Recovery via OTP
  const recoverForm = document.getElementById('patientRecoverForm');
  const recoverStep2 = document.getElementById('recoverStep2');
  const recoverInfoBox = document.getElementById('recoverInfoBox');
  const recoverSubmitBtn = document.getElementById('recoverSubmitBtn');
  const recoverFeedback = document.getElementById('recoverFeedback');
  let recoverTargetId = null;
  let recoverOtpCode = '';

  const recoverIdentField = document.getElementById('recoverIdentifier')?.closest('.pfield');
  const cancelRecoverBtn = document.getElementById('cancelRecoverBtn');

  document.getElementById('forgotPasswordBtn')?.addEventListener('click', () => {
    loginForm.style.display = 'none';
    regForm.style.display = 'none';
    otpForm.style.display = 'none';
    if (recoverForm) recoverForm.style.display = '';
    if (recoverInfoBox) {
      recoverInfoBox.style.display = '';
      recoverInfoBox.textContent = 'أدخل رقم موبايل المريض أو كود الملف لإرسال كود تحقق مؤقت وإعادة تعيين كلمة مرور قوية جديدة.';
    }
    if (recoverIdentField) recoverIdentField.style.display = '';
    if (recoverStep2) recoverStep2.style.display = 'none';
    if (recoverSubmitBtn) {
      recoverSubmitBtn.style.display = '';
      recoverSubmitBtn.textContent = 'إرسال كود الاسترداد';
    }
    if (cancelRecoverBtn) cancelRecoverBtn.textContent = 'رجوع للدخول';
    if (recoverFeedback) recoverFeedback.style.display = 'none';
    recoverTargetId = null;
    recoverOtpCode = '';
  });

  document.getElementById('cancelRecoverBtn')?.addEventListener('click', () => {
    if (recoverForm) recoverForm.style.display = 'none';
    showAuthTab('login');
  });

  recoverForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (recoverFeedback) recoverFeedback.style.display = 'none';
    const ident = (document.getElementById('recoverIdentifier')?.value || '').trim();
    const identDigits = ident.replace(/\D/g, '');
    const accounts = loadAccounts();

    if (!recoverTargetId) {
      const match = accounts.find((a) =>
        String(a.caseId || '').toUpperCase() === ident.toUpperCase() ||
        (identDigits.length >= 6 && String(a.phone || '').replace(/\D/g, '') === identDigits)
      );
      if (!match) {
        setFieldErr('recoverIdentifier', 'لم يتم العثور على حساب مطابق لهذا الرقم أو الكود.');
        return;
      }
      setFieldErr('recoverIdentifier', '');
      recoverTargetId = match.id;
      recoverOtpCode = String(Math.floor(100000 + Math.random() * 900000));
      if (recoverStep2) recoverStep2.style.display = 'grid';
      if (recoverSubmitBtn) recoverSubmitBtn.textContent = 'تحديث كلمة المرور';
      if (recoverInfoBox) {
        recoverInfoBox.innerHTML = `تم إرسال كود استرداد مؤقت إلى موبايل المريض.<br/><span style="font-size:0.82rem; color:var(--teal-700);">كود الاسترداد التجريبي: <strong style="letter-spacing:2px;">${recoverOtpCode}</strong></span>`;
      }
      return;
    }

    const enteredOtp = (document.getElementById('recoverOtpInput')?.value || '').trim();
    const newPw = (document.getElementById('recoverNewPassword')?.value || '').trim();
    let invalid = false;
    if (enteredOtp !== recoverOtpCode) {
      setFieldErr('recoverOtpInput', 'كود الاسترداد غير صحيح.');
      invalid = true;
    } else setFieldErr('recoverOtpInput', '');

    if (!isStrongPassword(newPw)) {
      setFieldErr('recoverNewPassword', 'كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حروف وأرقام.');
      invalid = true;
    } else setFieldErr('recoverNewPassword', '');

    if (invalid) return;
    const acc = accounts.find((a) => a.id === recoverTargetId);
    if (acc) {
      acc.password = newPw;
      saveAccounts(accounts);
      logActivity(acc.id, acc.name, 'إعادة تعيين كلمة المرور بنجاح عبر كود التحقق (OTP)');
    }
    recoverTargetId = null;
    recoverOtpCode = '';
    recoverForm.reset();
    if (recoverInfoBox) recoverInfoBox.style.display = 'none';
    if (recoverIdentField) recoverIdentField.style.display = 'none';
    if (recoverStep2) recoverStep2.style.display = 'none';
    if (recoverSubmitBtn) recoverSubmitBtn.style.display = 'none';
    if (cancelRecoverBtn) cancelRecoverBtn.textContent = 'العودة لتسجيل الدخول بكلمة المرور الجديدة';
    if (recoverFeedback) {
      recoverFeedback.className = 'auth-status-banner status-ok';
      recoverFeedback.textContent = 'تم تحديث كلمة المرور بنجاح! اضغط الزر أعلاه لتسجيل الدخول بكلمة المرور الجديدة.';
      recoverFeedback.style.display = 'block';
    }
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

    if (!isStrongPassword(pw)) {
      setFieldErr('regPassword', 'كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حروف وأرقام (مثال: Care2026).');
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
      companion: null,
      notifPrefs: defaultNotifPrefs(),
      instructions: [
        'إحضار جميع الأشعة السابقة (الأفلام أو الـ CD) وتقارير الباثولوجي إن وُجدت.',
        'الحضور قبل الموعد بـ 15 دقيقة لتسجيل الملف الطبي.'
      ],
      notifications: [
        { id: 'NTF-' + String(Date.now()).slice(-4), type: 'تأكيد الطلب', date: new Date().toISOString().slice(0, 16).replace('T', ' '), channel: 'النظام', recipientLabel: 'المريض', text: 'تم استلام طلب فتح صفحتك الخاصة، وسيصلك إشعار فور اعتمادها من إدارة العيادة.', response: '' }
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

  // Enter / Exit Portal
  function enterPortal(accountId, actorInfo, logMsg) {
    activeAccountId = accountId;
    activeActor = actorInfo || { isCompanion: false, name: 'المريض', label: 'المريض' };
    logActivity(accountId, activeActor.label, logMsg);
    authScreen.style.display = 'none';
    appScreen.style.display = 'block';

    if (companionModeStrip) {
      if (activeActor.isCompanion) {
        companionModeStrip.style.display = 'block';
        companionModeStrip.innerHTML = `<strong>دخول بصفتك مرافقاً مخوّلاً:</strong> ${escapeHtml(activeActor.name)} (${escapeHtml(activeActor.relation)}) — لديك كامل صلاحيات المريض، وكل اطلاع لك يُسجّل تلقائياً في سجل نشاط ملف المريض.`;
      } else {
        companionModeStrip.style.display = 'none';
      }
    }
    if (navTabCompanion) {
      navTabCompanion.style.display = activeActor.isCompanion ? 'none' : '';
    }

    // Reset to first tab
    document.querySelectorAll('.pnav-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
    document.querySelectorAll('.ptab-panel').forEach((p, i) => p.classList.toggle('active', i === 0));

    renderPortalData();
    startIdleWatch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function logoutPortal(reasonMsg) {
    if (activeAccountId) {
      logActivity(activeAccountId, activeActor.label, reasonMsg ? 'انتهاء الجلسة تلقائياً بسبب الخمول' : 'تسجيل خروج آمن من الصفحة الخاصة');
    }
    activeAccountId = null;
    activeActor = { isCompanion: false, name: 'المريض', label: 'المريض' };
    stopIdleWatch();
    appScreen.style.display = 'none';
    authScreen.style.display = 'block';
    showAuthTab('login');
    if (reasonMsg) {
      showAuthBanner('status-pending', escapeHtml(reasonMsg));
    }
  }

  document.getElementById('portalLogoutBtn')?.addEventListener('click', () => logoutPortal(''));

  // Portal Tabs (Logs every companion view into Patient's Activity Log!)
  const TAB_TITLES = {
    'ptab-appointments': 'المواعيد',
    'ptab-reports': 'التقارير والأشعات',
    'ptab-plan': 'خطة العلاج والعمليات',
    'ptab-prep': 'تعليمات ما قبل الكشف/العملية',
    'ptab-notifs': 'التنبيهات وإعداداتها',
    'ptab-companion': 'المرافق المخوّل',
    'ptab-activity': 'سجل نشاط الملف'
  };
  document.querySelectorAll('.pnav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.ptab;
      document.querySelectorAll('.pnav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.ptab-panel').forEach((p) => p.classList.toggle('active', p.id === targetTab));
      if (activeAccountId && activeActor.isCompanion && targetTab !== 'ptab-activity') {
        logActivity(activeAccountId, activeActor.label, `اطّلع المرافق على قسم: ${TAB_TITLES[targetTab] || targetTab}`);
        renderActivityLogOnly();
      }
    });
  });

  function renderActivityLogOnly() {
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    const actEl = document.getElementById('portalActivityList');
    if (!acc || !actEl) return;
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

  function renderPortalData() {
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!acc) return logoutPortal('');

    document.getElementById('portalPatientName').textContent = acc.name;
    document.getElementById('portalPatientMeta').textContent = `كود الملف: ${acc.caseId || acc.id} • الهاتف: ${acc.phone} • حالة الصفحة: ${acc.status}`;

    // 1. Appointments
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

    // 2. Reports & Radiology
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

    // 5. Stage 5: Notification Preferences & Sent Notifications with Direct Actions
    const prefs = acc.notifPrefs || defaultNotifPrefs();
    const prefsGrid = document.getElementById('notifPrefsGrid');
    const hasActiveComp = Boolean(acc.companion && acc.companion.active !== false);
    if (prefsGrid) {
      prefsGrid.innerHTML = NOTIF_TYPES.map((t) => {
        const rule = prefs.rules?.[t.key] || { target: 'patient', channel: 'واتساب' };
        return `
          <div class="pitem" style="display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,0.8fr); gap:10px; align-items:center;">
            <strong style="font-size:0.9rem; color:var(--navy-900);">${t.label}</strong>
            <select class="js-notif-target" data-key="${t.key}" style="padding:8px 10px; border-radius:8px; border:1px solid var(--border); font-family:var(--font-body);">
              <option value="patient" ${rule.target === 'patient' ? 'selected' : ''}>رقم المريض فقط</option>
              <option value="companion" ${rule.target === 'companion' ? 'selected' : ''}>رقم المرافق فقط${hasActiveComp ? '' : ' (أضف مرافقاً أولاً)'}</option>
              <option value="both" ${rule.target === 'both' ? 'selected' : ''}>المريض والمرافق معاً</option>
            </select>
            <select class="js-notif-channel" data-key="${t.key}" style="padding:8px 10px; border-radius:8px; border:1px solid var(--border); font-family:var(--font-body);">
              <option value="واتساب" ${rule.channel === 'واتساب' ? 'selected' : ''}>واتساب</option>
              <option value="رسالة نصية" ${rule.channel === 'رسالة نصية' ? 'selected' : ''}>رسالة نصية (SMS)</option>
            </select>
          </div>
        `;
      }).join('');
    }
    const consentCheck = document.getElementById('notifConsentCheck');
    if (consentCheck) consentCheck.checked = Boolean(prefs.consent);

    const notifsEl = document.getElementById('portalNotifsList');
    const notifs = acc.notifications || [];
    notifsEl.innerHTML = notifs.length
      ? notifs.map((n, idx) => {
        const waConfirm = getClinicContactLink(`تأكيد حضور الموعد — كود الملف: ${acc.caseId || acc.id}`);
        const waResched = getClinicContactLink(`طلب تغيير موعد — كود الملف: ${acc.caseId || acc.id}`);
        const waCancel = getClinicContactLink(`طلب إلغاء موعد — كود الملف: ${acc.caseId || acc.id}`);
        return `
        <div class="pitem">
          <div class="pitem-top">
            <div>
              <strong>${escapeHtml(n.type || n.channel || 'تنبيه')}</strong>
              <span class="pbadge pbadge-slate" style="margin-right:6px;">${escapeHtml(n.channel || 'واتساب')}</span>
              ${n.recipientLabel ? `<span style="font-size:0.78rem; color:var(--ink-500); margin-right:6px;">الجهة: ${escapeHtml(n.recipientLabel)}</span>` : ''}
            </div>
            <span style="font-size:0.8rem; color:var(--ink-500);">${escapeHtml(n.date || '')}</span>
          </div>
          <div style="font-size:0.9rem; color:var(--ink-700);">${escapeHtml(n.text)}</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:4px;">
            ${n.response ? `<span class="pbadge pbadge-teal">${escapeHtml(n.response)}</span>` : ''}
            <button type="button" class="pbtn pbtn-teal pbtn-sm js-notif-reply" data-idx="${idx}" data-action="تم تأكيد الحضور" data-wa="${waConfirm}">تأكيد الحضور</button>
            <button type="button" class="pbtn pbtn-outline pbtn-sm js-notif-reply" data-idx="${idx}" data-action="تم إرسال طلب تغيير الموعد" data-wa="${waResched}">طلب تغيير الموعد</button>
            <button type="button" class="pbtn pbtn-outline pbtn-sm js-notif-reply" data-idx="${idx}" data-action="تم إرسال طلب إلغاء الموعد" data-wa="${waCancel}" style="color:#B91C1C; border-color:#FECACA;">إلغاء الموعد</button>
          </div>
        </div>
      `;
      }).join('')
      : '<div class="pitem">لا توجد تنبيهات مرسلة حالياً.</div>';

    // 6. Stage 4: Authorized Companion Card (Single Full-Access Companion)
    const compCardEl = document.getElementById('companionActiveCard');
    const compFormEl = document.getElementById('companionManageForm');
    if (compCardEl) {
      if (acc.companion && acc.companion.active !== false) {
        compCardEl.innerHTML = `
          <div class="pitem" style="border-right:4px solid var(--teal-600); background:#F0FDFA;">
            <div class="pitem-top">
              <div>
                <strong>${escapeHtml(acc.companion.name)}</strong> — ${escapeHtml(acc.companion.relation)}
                <div style="font-size:0.84rem; color:var(--ink-700); margin-top:3px;">
                  رقم الموبايل (للدخول): <strong>${escapeHtml(acc.companion.phone)}</strong>
                  ${acc.companion.email ? ` • البريد: ${escapeHtml(acc.companion.email)}` : ''}
                </div>
                <div style="font-size:0.8rem; color:var(--teal-700); margin-top:4px;">الصلاحيات: <strong>كامل صلاحيات المريض</strong> (المواعيد، الصفحة الخاصة، رفع التقارير، واستلام التنبيهات) • تفعيل منذ: ${escapeHtml(acc.companion.grantedAt || '—')}</div>
              </div>
              <span class="pbadge pbadge-teal">مرافق مفعّل</span>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
              <button type="button" id="revokeCompanionBtn" class="pbtn pbtn-outline pbtn-sm" style="color:#B91C1C; border-color:#FECACA;">إلغاء صلاحية المرافق فوراً</button>
            </div>
          </div>
        `;
        if (compFormEl) compFormEl.style.display = 'none';
      } else {
        compCardEl.innerHTML = acc.companion && acc.companion.active === false
          ? `<div class="pitem" style="background:#FEF2F2; border-color:#FECACA; color:#991B1B;">تم إلغاء صلاحية المرافق السابق (${escapeHtml(acc.companion.name)}). يمكنك إضافة مرافق جديد أدناه في أي وقت.</div>`
          : `<div class="pitem">لا يوجد مرافق مضاف حالياً. يمكنك إضافة مرافق واحد موثوق أدناه ليحصل على كامل صلاحياتك بحساب مستقل.</div>`;
        if (compFormEl) compFormEl.style.display = '';
      }
    }

    // 7. Activity Audit Log
    renderActivityLogOnly();
  }

  // Stage 4: Add or Revoke Companion
  document.getElementById('companionActiveCard')?.addEventListener('click', (e) => {
    if (e.target.id === 'revokeCompanionBtn' && activeAccountId) {
      const accounts = loadAccounts();
      const acc = accounts.find((a) => a.id === activeAccountId);
      if (!acc || !acc.companion) return;
      const oldName = acc.companion.name;
      acc.companion.active = false;
      acc.companion.revokedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      saveAccounts(accounts);
      logActivity(activeAccountId, activeActor.label, `إلغاء صلاحية المرافق «${oldName}» وإيقاف دخوله فوراً`);
      renderPortalData();
    }
  });

  document.getElementById('companionManageForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeAccountId) return;
    const fb = document.getElementById('compFeedback');
    if (fb) fb.style.display = 'none';

    const name = (document.getElementById('compName').value || '').trim();
    const relation = document.getElementById('compRelation').value;
    const phone = (document.getElementById('compPhone').value || '').trim();
    const email = (document.getElementById('compEmail').value || '').trim();
    const password = (document.getElementById('compPassword').value || '').trim();
    const consent = document.getElementById('compConsent').checked;

    let invalid = false;
    if (!name || name.length < 3) { setFieldErr('compName', 'يُرجى إدخال اسم المرافق بالكامل.'); invalid = true; } else setFieldErr('compName', '');
    if (!phone || phone.replace(/\D/g, '').length < 8) { setFieldErr('compPhone', 'يُرجى إدخال رقم موبايل صحيح للمرافق.'); invalid = true; } else setFieldErr('compPhone', '');
    if (!password || password.length < 6) { setFieldErr('compPassword', 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.'); invalid = true; } else setFieldErr('compPassword', '');
    if (!consent) { setFieldErr('compConsent', 'الموافقة الصريحة مطلوبة لمنح المرافق صلاحية الدخول.'); invalid = true; } else setFieldErr('compConsent', '');
    if (invalid) return;

    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!acc) return;
    acc.companion = {
      name,
      relation,
      phone,
      email,
      password,
      active: true,
      grantedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    saveAccounts(accounts);
    logActivity(activeAccountId, activeActor.label, `اعتماد المرافق «${name}» (${relation}) بكامل صلاحيات المريض`);
    e.target.reset();
    renderPortalData();
  });

  // Stage 5: Save Notification Preferences
  document.getElementById('notifPrefsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeAccountId) return;
    const fb = document.getElementById('notifPrefsFeedback');
    if (fb) fb.style.display = 'none';
    const consentOk = document.getElementById('notifConsentCheck')?.checked;
    if (!consentOk) {
      setFieldErr('notifConsentCheck', 'يُرجى تأكيد الموافقة الصريحة على استلام التنبيهات للجهات المختارة.');
      return;
    }
    setFieldErr('notifConsentCheck', '');

    const rules = {};
    NOTIF_TYPES.forEach((t) => {
      const target = document.querySelector(`.js-notif-target[data-key="${t.key}"]`)?.value || 'patient';
      const channel = document.querySelector(`.js-notif-channel[data-key="${t.key}"]`)?.value || 'واتساب';
      rules[t.key] = { target, channel };
    });

    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!acc) return;
    acc.notifPrefs = {
      consent: true,
      consentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      rules
    };
    saveAccounts(accounts);
    logActivity(activeAccountId, activeActor.label, 'تحديث إعدادات جهة إرسال التنبيهات (المريض / المرافق / الاثنين)');
    if (fb) {
      fb.className = 'auth-status-banner status-ok';
      fb.textContent = 'تم حفظ إعدادات التنبيهات وجهة الإرسال بنجاح.';
      fb.style.display = 'block';
    }
    renderActivityLogOnly();
  });

  // Stage 5: Direct Confirm / Reschedule / Cancel on Notification Card
  document.getElementById('portalNotifsList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.js-notif-reply');
    if (!btn || !activeAccountId) return;
    const idx = Number(btn.dataset.idx);
    const actionText = btn.dataset.action;
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.id === activeAccountId);
    if (!acc || !acc.notifications?.[idx]) return;
    acc.notifications[idx].response = `${actionText} (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`;
    saveAccounts(accounts);
    logActivity(activeAccountId, activeActor.label, `رد على تنبيه «${acc.notifications[idx].type || 'الموعد'}»: ${actionText}`);
    renderPortalData();
  });

  // Ensure initial accounts are seeded
  loadAccounts();
})();
