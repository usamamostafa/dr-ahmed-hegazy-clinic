/* ==========================================================================
   Dr. Ahmed Hegazy — v2 Interactive Behavior
   ========================================================================== */
(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const allMainSections = Array.from(document.querySelectorAll('main > section[id]'));
  const sectionToNavHref = {
    home: '#home',
    about: '#about',
    services: '#services',
    journey: '#journey',
    articles: '#articles',
    myths: '#articles',
    videos: '#articles',
    testimonials: '#testimonials',
    clinics: '#clinics',
    booking: '#clinics',
    'patient-reports': '#clinics',
    'prep-checklist': '#clinics',
    faq: ''
  };

  const updateScrollSpy = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 14);
    const pos = window.scrollY + 150;
    let currentId = 'home';
    for (const sec of allMainSections) {
      if (sec.offsetTop <= pos) {
        currentId = sec.id;
      }
    }
    const targetHref = sectionToNavHref[currentId] ?? '';
    navAnchors.forEach((a) => {
      const href = a.getAttribute('href') || '';
      a.classList.toggle('active', Boolean(targetHref) && href === targetHref);
    });
  };
  window.addEventListener('scroll', updateScrollSpy, { passive: true });
  updateScrollSpy();

  if (menuToggle && navLinks) {
    const closeMobileMenu = () => {
      navLinks.classList.remove('mobile-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = navLinks.classList.toggle('mobile-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navAnchors.forEach((a) => a.addEventListener('click', closeMobileMenu));
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('mobile-open') && !navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
        closeMobileMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('mobile-open')) closeMobileMenu();
    });
  }

  // Details Repository (Services + Articles)
  const DETAILS = {
    breast: {
      kicker: 'تخصص دقيق — أورام الثدي',
      title: 'جراحات أورام الثدي التجميلية وإعادة البناء',
      spec: 'أورام الثدي التجميلية وإعادة البناء',
      html: `<p>تجمع جراحات الأونكوبلاستي الحديثة بين الاستئصال الجذري الآمن للورم وفق أعلى المعايير العالمية والحفاظ على الشكل الطبيعي المتناسق للثدي في نفس الإجراء.</p>
      <h4>أبرز الإجراءات:</h4>
      <ul>
        <li>الاستئصال التحفظي للورم مع إعادة تشكيل أنسجة الثدي تجميلياً.</li>
        <li>إعادة بناء الثدي الفوري أو المؤجل بعد الاستئصال الكلي عند الحاجة.</li>
        <li>فحص العقدة الليمفاوية الحارسة لتجنب التورم الليمفاوي للذراع.</li>
      </ul>`
    },
    colon: {
      kicker: 'جراحات الجهاز الهضمي والمناظير',
      title: 'جراحات أورام القولون والمستقيم والمعدة',
      spec: 'أورام الجهاز الهضمي والقولون',
      html: `<p>تُعد الجراحة الدقيقة حجر الأساس في علاج أورام القولون والمستقيم والمعدة، مع التركيز على استئصال الورم والغدد المحيطة بحدود أمان كاملة.</p>
      <h4>مزايا التدخل الجراحي الحديث:</h4>
      <ul>
        <li>استخدام المنظار الجراحي لتقليل الألم وسرعة التعافي.</li>
        <li>الحفاظ على عضلات التحكم في أورام المستقيم المنخفضة قدر الإمكان.</li>
        <li>تنسيق كامل مع العلاج الإشعاعي والكيميائي قبل أو بعد الجراحة.</li>
      </ul>`
    },
    gyn: {
      kicker: 'تخصص دقيق — أورام النساء',
      title: 'جراحات أورام المبيض والرحم وعنق الرحم',
      spec: 'أورام النساء (المبيض والرحم)',
      html: `<p>استئصال دقيق لأورام المبيض وبطانة الرحم وعنق الرحم وتصنيف المراحل الجراحية بأحدث الأساليب لتعزيز نسب الشفاء التام.</p>`
    },
    thyroid: {
      kicker: 'جراحة الرأس والرقبة والغدد',
      title: 'أورام الغدة الدرقية والغدة النكافية',
      spec: 'أورام الغدة الدرقية والنكافية',
      html: `<p>استئصال أورام الغدة الدرقية والغدة النكافية بدقة ميكروسكوبية عالية لحماية أعصاب الصوت والوجه والغدد الجار درقية، مع جرح تجميلي دقيق في ثنيات الرقبة.</p>`
    },
    'uro-soft': {
      kicker: 'المسالك والأنسجة الرخوة',
      title: 'أورام الكلى والغدة الكظرية والأنسجة الرخوة',
      spec: 'أورام الكلى والأنسجة الرخوة',
      html: `<p>استئصال جزئي أو كلي لأورام الكلى والغدة الكظرية، واستئصال أورام الأنسجة الرخوة والجلد (الساركوما) بحدود أمان جراحية دقيقة تمنع الارتجاع.</p>`
    },
    early: {
      kicker: 'الوقاية والاكتشاف المبكر',
      title: 'الكشف المبكر والمتابعة الدورية بعد الجراحة',
      spec: 'الكشف المبكر أو رأي طبي ثانٍ',
      html: `<p>برامج فحص دوري للثدي والقولون والغدة الدرقية لاكتشاف أي تغيرات مبكراً، إلى جانب متابعة منظمة بعد العمليات لضمان التعافي التام.</p>`
    },
    'art-breast': {
      kicker: 'مقال طبي — أورام الثدي (قراءة 4 دقائق)',
      title: 'جراحات الثدي التجميلية وإعادة البناء: كيف نجمع بين الأمان والجمال؟',
      spec: 'أورام الثدي التجميلية وإعادة البناء',
      html: `<p>على عكس الاعتقاد القديم بأن استئصال الورم يعني بالضرورة استئصال الثدي بالكامل، أحدثت <strong>جراحات الأونكوبلاستي (Oncoplastic Breast Surgery)</strong> نقلة نوعية تجمع بين الاستئصال الجذري الآمن للورم بحدود أمان كاملة، وبين إعادة تشكيل الثدي تجميلياً في نفس العملية الجراحية.</p>
      <h4>1. متى تكون الجراحة التحفظية التجميلية مناسبة؟</h4>
      <ul>
        <li>عند اكتشاف الورم في مرحلة مبكرة أو بعد تصغير حجمه بالعلاج التمهيدي (Neoadjuvant Therapy).</li>
        <li>يُجرى تقييم دقيق بالماموجرام والسونار وأحياناً الرنين المغناطيسي لتحديد أبعاد الورم بدقة قبل الجراحة.</li>
      </ul>
      <h4>2. كيف نحمي الذراع من التورم الليمفاوي؟</h4>
      <ul>
        <li>نعتمد على <strong>خزعة العقدة الليمفاوية الحارسة (Sentinel Lymph Node Biopsy)</strong> لفحص أول عقدة فقط بدلاً من إزالة جميع الغدد تحت الإبط، مما يقلل احتمالية تورم الذراع بنسبة كبيرة جداً.</li>
      </ul>
      <h4>3. ماذا لو كان استئصال الثدي ضرورياً طبياً؟</h4>
      <ul>
        <li>يمكن إجراء <strong>إعادة بناء فوري للثدي</strong> في نفس العملية أو إعادة بناء مؤجل بعد استكمال العلاج التكميلي، باستخدام حشوات طبية آمنة أو أنسجة ذاتية من الجسم.</li>
      </ul>
      <p><strong>الخلاصة:</strong> الهدف دائماً هو أعلى نسبة شفاء مع الحفاظ على ثقتك بنفسك وجودة حياتك اليومية.</p>`
    },
    'art-colon': {
      kicker: 'مقال طبي — الجهاز الهضمي (قراءة 5 دقائق)',
      title: 'أورام القولون والمستقيم: علامات مبكرة لا ينبغي تجاهلها',
      spec: 'أورام الجهاز الهضمي والقولون',
      html: `<p>تُعد أورام القولون والمستقيم من أكثر الأورام القابلة للشفاء الكامل عند اكتشافها مبكراً، بل يمكن الوقاية منها تماماً عند إزالة الزوائد اللحمية (Polyps) بالمنظار قبل تحولها.</p>
      <h4>1. علامات تستدعي استشارة متخصصة فوراً:</h4>
      <ul>
        <li>تغيّر مستمر في طبيعة الإخراج (إمساك أو إسهال غير معتاد) لأكثر من 3 أسابيع.</li>
        <li>وجود دم مع البراز أو نزول دم داكن دون سبب واضح.</li>
        <li>أنيميا نقص حديد غير مفسرة أو إرهاق مستمر وفقدان وزن غير مقصود.</li>
      </ul>
      <h4>2. كيف يتم التشخيص الدقيق؟</h4>
      <ul>
        <li>منظار القولون هو الفحص الذهبي لأنه يسمح برؤية القولون كاملاً وأخذ عينة دقيقة في نفس الجلسة.</li>
        <li>أشعة مقطعية بالصبغة (ورنين مغناطيسي للحوض في حالات المستقيم) لتحديد المرحلة بدقة وفق بروتوكولات NCCN.</li>
      </ul>
      <h4>3. دور جراحة المناظير والحفاظ على عضلات التحكم:</h4>
      <ul>
        <li>تسمح جراحة المناظير المتقدمة باستئصال الورم مع الغدد الليمفاوية المحيطة بدقة عالية وبجروح صغيرة، مما يقلل الألم ويسرّع العودة للحياة الطبيعية.</li>
        <li>في أغلب حالات أورام المستقيم المنخفضة يمكن الحفاظ على عضلات التحكم وتجنب الفتحة الجانبية الدائمة بالتنسيق الجيد قبل الجراحة.</li>
      </ul>`
    },
    'art-thyroid': {
      kicker: 'مقال طبي — جراحة الغدد (قراءة 4 دقائق)',
      title: 'عقيدات الغدة الدرقية: متى تكون حميدة ومتى تستدعي الجراحة؟',
      spec: 'أورام الغدة الدرقية والنكافية',
      html: `<p>اكتشاف عقيدة (عقدة) في الغدة الدرقية أمر شائع جداً ولا يعني بالضرورة وجود ورم خبيث؛ إذ إن النسبة الغالبة من عقيدات الغدة الدرقية تكون حميدة وتحتاج فقط لمتابعة دورية.</p>
      <h4>1. خطوات التقييم العلمي الصحيح:</h4>
      <ul>
        <li><strong>تحليل وظائف الغدة (TSH):</strong> لمعرفة نشاط الغدة قبل أي إجراء.</li>
        <li><strong>سونار عالي الدقة على الرقبة (نظام TI-RADS):</strong> يحدد شكل وحجم وخصائص العقيدة بدقة.</li>
        <li><strong>العينة بالإبرة الدقيقة (FNA — نظام Bethesda):</strong> إجراء بسيط وآمن يحدد بدقة هل العقيدة حميدة أم تحتاج لجراحة.</li>
      </ul>
      <h4>2. متى نلجأ للجراحة؟</h4>
      <ul>
        <li>عند وجود اشتباه أو تأكيد لورم بالغدة، أو عندما يسبب تضخم الغدة ضغطاً على القصبة الهوائية أو صعوبة في البلع أو تغيراً واضحاً في شكل الرقبة.</li>
      </ul>
      <h4>3. الأمان على الصوت والغدد الجار درقية:</h4>
      <ul>
        <li>تُجرى العملية عبر جرح تجميلي دقيق في ثنية الرقبة، مع عزل وحماية أعصاب الأحبال الصوتية والغدد الجار درقية المسؤولة عن الكالسيوم، وغالباً ما يغادر المريض المستشفى في اليوم التالي.</li>
      </ul>`
    },
    'art-myths': {
      kicker: 'تصحيح المفاهيم الشائعة — حقائق طبية (قراءة 4 دقائق)',
      title: 'خرافات شائعة عن الأورام.. والحقيقة العلمية الموثوقة',
      spec: 'الكشف المبكر أو رأي طبي ثانٍ',
      html: `<p>كثير من القلق والتردد في بدء العلاج الصحيح ينبع من شائعات طبية منتشرة لا تستند إلى أي دليل علمي. إليك أهم المفاهيم التي يصححها د. أحمد حجازي يومياً للمرضى وأسرهم:</p>
      <h4>1. هل قطع السكر تماماً يقضي على الورم؟</h4>
      <ul>
        <li><strong>الحقيقة:</strong> جميع خلايا الجسم (السليمة والمصابة) تستخدم الجلوكوز كمصدر للطاقة. الحرمان العشوائي يضعف مناعة المريض أثناء العلاج؛ والصحيح هو الاعتدال الغذائي وتجنب السمنة والسكريات المصنعة.</li>
      </ul>
      <h4>2. هل أخذ العينة بالإبرة يسبب انتشار الورم؟</h4>
      <ul>
        <li><strong>الحقيقة:</strong> العينة بالإبرة (Tru-Cut / FNA) إجراء تشخيصي عالمي آمن تماماً، ولا تسبب انتشار الورم، بل هي الأساس لتحديد نوع الورم ووضع خطة علاج دقيقة.</li>
      </ul>
      <h4>3. هل جراحة أورام الثدي تعني الاستئصال الكلي دائماً؟</h4>
      <ul>
        <li><strong>الحقيقة:</strong> بفضل الاكتشاف المبكر وجراحات الأونكوبلاستي التجميلية وإعادة البناء، أصبح الحفاظ على الثدي أو إعادة بنائه ممكناً في النسبة الغالبة من الحالات بأمان تام.</li>
      </ul>`
    }
  };

  const modal = document.getElementById('detailModal');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalBookBtn = document.getElementById('modalBookBtn');
  const specialtySelect = document.getElementById('specialtySelect');
  const clinicBranch = document.getElementById('clinicBranch');

  let detailHistoryPushed = false;

  function openDetail(key) {
    const item = DETAILS[key];
    if (!item || !modal) return;
    modalKicker.textContent = item.kicker;
    modalTitle.textContent = item.title;
    modalBody.innerHTML = item.html;
    modalBookBtn.dataset.spec = item.spec || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (!detailHistoryPushed) {
      history.pushState({ hegazyModal: 'detail' }, '');
      detailHistoryPushed = true;
    }
  }

  function closeDetail(fromPopState = false) {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (detailHistoryPushed) {
      detailHistoryPushed = false;
      if (!fromPopState && history.state && history.state.hegazyModal === 'detail') {
        history.back();
      }
    }
  }

  document.querySelectorAll('.js-open-detail').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.key));
  });
  document.getElementById('modalClose')?.addEventListener('click', () => closeDetail(false));
  document.getElementById('modalDismissBtn')?.addEventListener('click', () => closeDetail(false));
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeDetail(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetail(false); });
  modalBookBtn?.addEventListener('click', () => {
    if (specialtySelect && modalBookBtn.dataset.spec) specialtySelect.value = modalBookBtn.dataset.spec;
    closeDetail(true);
  });

  // Official Site Config Loader (Live 2-Way Sync from Admin Dashboard -> Public Site)
  const OFFICIAL_CFG_KEY = 'dr_hegazy_official_site_cfg_v1';
  let officialCfg = {};
  try {
    officialCfg = JSON.parse(localStorage.getItem(OFFICIAL_CFG_KEY) || '{}') || {};
  } catch {}
  const cfgItems = Array.isArray(officialCfg.items) ? officialCfg.items : [];
  const getCfgVal = (key, fallback = '') => {
    const found = cfgItems.find((it) => it.key === key);
    const val = found && found.value !== undefined ? String(found.value).trim() : '';
    return val || fallback;
  };

  const cleanClinicPhone = (getCfgVal('clinicWhatsapp') || getCfgVal('clinicPhone') || officialCfg.whatsapp || officialCfg.phone || '').replace(/[^\d+]/g, '');
  const waClinicDigits = cleanClinicPhone.replace(/^\+/, '').replace(/^0/, '20');

  const clinicFeeVal = getCfgVal('clinicFee', '500 ج.م');
  const onlineFeeVal = getCfgVal('onlineFee', '500 ج.م');
  const nasrAddressVal = getCfgVal('nasrAddress', '13 عمارات رابعة الاستثماري، ميدان الساعة، الدور الثاني (شارع النزهة) — مدينة نصر، القاهرة');
  const nasrHoursVal = getCfgVal('nasrHours', 'الأحد والثلاثاء: 6:00 م – 9:30 م');
  const nasrMapsVal = getCfgVal('nasrMaps', 'https://www.google.com/maps/search/?api=1&query=13+%D8%B9%D9%85%D8%A7%D8%B1%D8%A7%D8%AA+%D8%B1%D8%A7%D8%A8%D8%B9%D8%A9+%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D8%AB%D9%85%D8%A7%D8%B1%D9%8A+%D9%85%D9%8A%D8%AF%D8%A7%D9%86+%D8%A7%D9%84%D8%B3%D8%A7%D8%B9%D8%A9+%D9%85%D8%AF%D9%8A%D9%86%D8%A9+%D9%86%D8%B5%D8%B1+%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9');
  const dokkiAddressVal = getCfgVal('dokkiAddress', '139 ب شارع التحرير، فوق صيدلية محسن، مركز كابيتال مصر للأورام — الدقي، الجيزة');
  const dokkiHoursVal = getCfgVal('dokkiHours', 'السبت والاثنين والأربعاء: 6:00 م – 9:00 م');
  const dokkiMapsVal = getCfgVal('dokkiMaps', 'https://www.google.com/maps/search/?api=1&query=139+%D8%B4%D8%A7%D8%B1%D8%B9+%D8%A7%D9%84%D8%AA%D8%AD%D8%B1%D9%8A%D8%B1+%D8%A7%D9%84%D8%AF%D9%82%D9%8A+%D8%A7%D9%84%D8%AC%D9%8A%D8%B2%D8%A9');
  const onlineHoursVal = getCfgVal('onlineHours', 'الخميس والجمعة: 7:00 م – 10:00 م');

  // Apply live edits to DOM cards, badges, maps & social links
  const setText = (id, txt) => { const el = document.getElementById(id); if (el && txt) el.textContent = txt; };
  setText('nasrAddrText', nasrAddressVal);
  setText('nasrHoursText', nasrHoursVal);
  setText('nasrFeeText', `قيمة الكشف: ${clinicFeeVal}`);
  setText('dokkiAddrText', dokkiAddressVal);
  setText('dokkiHoursText', dokkiHoursVal);
  setText('dokkiFeeText', `قيمة الكشف: ${clinicFeeVal}`);
  setText('onlineFeeBadge', onlineFeeVal);
  setText('onlineHoursText', onlineHoursVal);

  const nasrMapsEl = document.getElementById('nasrMapsLink');
  if (nasrMapsEl && nasrMapsVal) nasrMapsEl.href = nasrMapsVal;
  const dokkiMapsEl = document.getElementById('dokkiMapsLink');
  if (dokkiMapsEl && dokkiMapsVal) dokkiMapsEl.href = dokkiMapsVal;

  // Apply Social Media URLs dynamically when entered in Admin Dashboard
  [
    { key: 'tiktokUrl', cls: '.social-tiktok' },
    { key: 'facebookUrl', cls: '.social-facebook' },
    { key: 'instagramUrl', cls: '.social-instagram' },
    { key: 'youtubeUrl', cls: '.social-youtube' }
  ].forEach(({ key, cls }) => {
    const url = getCfgVal(key);
    if (url && /^https?:\/\//i.test(url)) {
      document.querySelectorAll(cls).forEach((a) => {
        a.href = url;
        a.removeAttribute('onclick');
        a.classList.remove('pending');
      });
    }
  });

  // Sync Public Hospitals Card Live from Admin Dashboard (Active Only; Auto-Hide if None Active)
  (function syncPublicHospitals() {
    const card = document.getElementById('publicHospitalsCard');
    const listEl = document.getElementById('publicHospitalsList');
    const countEl = document.getElementById('publicHospitalsCount');
    if (!card || !listEl) return;
    try {
      const savedDb = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v3') || 'null');
      if (!savedDb || !Array.isArray(savedDb.hospitals)) return;
      const activeHospitals = savedDb.hospitals.filter((h) => h.active !== false);
      if (!activeHospitals.length) {
        card.style.display = 'none';
        return;
      }
      card.style.display = '';
      if (countEl) countEl.textContent = `${activeHospitals.length} مستشفى معتمد`;
      const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
      listEl.innerHTML = activeHospitals.map((h, i) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span><strong>${i + 1}. ${esc(h.name)}</strong>${h.location ? ` — ${esc(h.location)}` : ''}</span>
          ${h.maps ? `<a href="${esc(h.maps)}" target="_blank" rel="noopener noreferrer" style="color:var(--teal-700); font-weight:700;">خرائط جوجل</a>` : ''}
        </div>
      `).join('');
    } catch {}
  })();

  // Branch Fee, Address, Maps, Allowed Weekdays & Real Time Slots Directory
  const DAY_NAMES_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const BRANCH_INFO = {
    'عيادة مدينة نصر (ميدان الساعة)': {
      address: nasrAddressVal,
      maps: nasrMapsVal,
      fee: `${clinicFeeVal} (تشمل استشارة مجانية خلال 10 أيام من الكشف)`,
      wait: '15 – 20 دقيقة تقريباً',
      allowedDays: [0, 2],
      daysLabel: nasrHoursVal,
      slots: ['6:00 م – 7:00 م', '7:00 م – 8:00 م', '8:00 م – 9:00 م', '9:00 م – 9:30 م']
    },
    'عيادة الدقي (مركز كابيتال مصر للأورام)': {
      address: dokkiAddressVal,
      maps: dokkiMapsVal,
      fee: `${clinicFeeVal} (تشمل استشارة مجانية خلال 10 أيام من الكشف)`,
      wait: '10 – 15 دقيقة (الكشف بموعد مسبق)',
      allowedDays: [6, 1, 3],
      daysLabel: dokkiHoursVal,
      slots: ['6:00 م – 7:00 م', '7:00 م – 8:00 م', '8:00 م – 9:00 م']
    },
    'استشارة أونلاين (30 دقيقة)': {
      address: 'جلسة فيديو مباشرة عبر المتصفح (سيتم إرسال رابط الجلسة قبل الموعد)',
      maps: '',
      fee: `${onlineFeeVal} (مدة 30 دقيقة + ملخص طبي مكتوب)`,
      wait: 'في الموعد المحدد بالضبط',
      allowedDays: [4, 5],
      daysLabel: onlineHoursVal,
      slots: ['7:00 م – 8:00 م', '8:00 م – 9:00 م', '9:00 م – 10:00 م']
    }
  };

  // Branch Card & Booking Schedule Sync
  const branchPickBtns = document.querySelectorAll('.js-pick-branch');
  const branchCardEls = document.querySelectorAll('.branch-card[data-branch]');
  const preferredDateEl = document.getElementById('preferredDate');
  const preferredTimeEl = document.getElementById('preferredTime');
  const branchDaysHintEl = document.getElementById('branchDaysHint');

  if (preferredDateEl) {
    preferredDateEl.min = new Date().toISOString().slice(0, 10);
  }

  function populateBranchSchedule(branchName) {
    const info = BRANCH_INFO[branchName] || BRANCH_INFO['عيادة مدينة نصر (ميدان الساعة)'];
    if (branchDaysHintEl) {
      branchDaysHintEl.textContent = `الأيام المتاحة: ${info.daysLabel}`;
    }
    if (preferredTimeEl) {
      preferredTimeEl.innerHTML = info.slots
        .map((slot) => `<option value="${slot}">${slot}</option>`)
        .join('');
    }
  }

  function selectBranch(branchName) {
    if (clinicBranch) clinicBranch.value = branchName;
    branchCardEls.forEach((card) => {
      card.classList.toggle('selected', card.dataset.branch === branchName);
    });
    branchPickBtns.forEach((btn) => {
      const isSelected = btn.dataset.branch === branchName;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.classList.toggle('btn-navy', isSelected);
      btn.classList.toggle('btn-outline', !isSelected);
    });
    populateBranchSchedule(branchName);
    if (preferredDateEl && preferredDateEl.value) {
      validateDateForBranch();
    }
  }

  branchPickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectBranch(btn.dataset.branch);
      document.getElementById('bookingForm')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
  clinicBranch?.addEventListener('change', () => selectBranch(clinicBranch.value));
  document.querySelectorAll('.js-quick-book').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.selectBranch) selectBranch(el.dataset.selectBranch);
    });
  });
  if (clinicBranch) populateBranchSchedule(clinicBranch.value);

  // FAQ Accordion
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const panel = item.querySelector('.faq-panel');
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-panel').style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  // Companion Booking Toggle
  const isCompanionEl = document.getElementById('isCompanionBooking');
  const companionFields = document.querySelectorAll('.companion-field');
  const companionNameEl = document.getElementById('companionName');
  const companionRelationEl = document.getElementById('companionRelation');

  function toggleCompanionFields() {
    const show = Boolean(isCompanionEl?.checked);
    companionFields.forEach((f) => { f.style.display = show ? '' : 'none'; });
    if (!show) setFieldError('companionName', '');
  }
  isCompanionEl?.addEventListener('change', toggleCompanionFields);

  // Inline Field-Level Validation Helpers
  function setFieldError(inputId, message) {
    const inputEl = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    const fieldWrap = inputEl?.closest('.field');
    if (errEl) errEl.textContent = message || '';
    if (fieldWrap) fieldWrap.classList.toggle('has-error', Boolean(message));
    if (inputEl) inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateDateForBranch() {
    if (!preferredDateEl) return true;
    const val = preferredDateEl.value;
    const branch = clinicBranch?.value || 'عيادة مدينة نصر (ميدان الساعة)';
    const info = BRANCH_INFO[branch] || BRANCH_INFO['عيادة مدينة نصر (ميدان الساعة)'];
    if (!val) {
      setFieldError('preferredDate', `يُرجى اختيار تاريخ مناسب (${info.daysLabel}).`);
      return false;
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (val < todayStr) {
      setFieldError('preferredDate', 'لا يمكن اختيار تاريخ سابق لليوم، يُرجى اختيار يوم قادم.');
      return false;
    }
    const parsed = new Date(`${val}T12:00:00`);
    const dayIdx = parsed.getDay();
    if (!info.allowedDays.includes(dayIdx)) {
      setFieldError('preferredDate', `يوم ${DAY_NAMES_AR[dayIdx]} غير متاح في هذا الفرع. الأيام المتاحة: ${info.daysLabel}.`);
      return false;
    }
    setFieldError('preferredDate', '');
    return true;
  }

  ['patientName', 'patientPhone', 'companionName'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => setFieldError(id, ''));
  });
  preferredDateEl?.addEventListener('change', validateDateForBranch);
  document.getElementById('bookingConsent')?.addEventListener('change', () => setFieldError('bookingConsent', ''));

  // Booking Form
  const form = document.getElementById('bookingForm');
  const confirmBox = document.getElementById('bookingConfirm');
  const confirmRefBadge = document.getElementById('confirmRefBadge');
  const confirmTicketBody = document.getElementById('confirmTicketBody');
  const waConfirmLink = document.getElementById('waConfirmLink');
  const copyTicketBtn = document.getElementById('copyTicketBtn');
  let lastTicketText = '';

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('patientName');
    const phoneEl = document.getElementById('patientPhone');
    const consentEl = document.getElementById('bookingConsent');
    const name = (nameEl?.value || '').trim();
    const phone = (phoneEl?.value || '').trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const email = (document.getElementById('patientEmail')?.value || '').trim();
    const isCompanion = Boolean(isCompanionEl?.checked);
    const companionName = (companionNameEl?.value || '').trim();
    const companionRelation = companionRelationEl?.value || '';
    const branch = clinicBranch.value;
    const spec = specialtySelect.value;
    const date = preferredDateEl?.value || '';
    const timeSlot = preferredTimeEl?.value || 'أقرب موعد متاح';
    const notes = document.getElementById('patientNotes').value.trim();

    const errSummaryEl = document.getElementById('bookingErrorSummary');
    if (errSummaryEl) { errSummaryEl.style.display = 'none'; errSummaryEl.innerHTML = ''; }

    let firstInvalid = null;
    const errorMsgs = [];
    if (!name || name.length < 3) {
      const m = 'يُرجى كتابة اسم المريض بالكامل (3 أحرف على الأقل).';
      setFieldError('patientName', m);
      errorMsgs.push(m);
      firstInvalid = firstInvalid || nameEl;
    } else {
      setFieldError('patientName', '');
    }

    if (!phone || phoneDigits.length < 8) {
      const m = 'يُرجى إدخال رقم هاتف أو واتساب صحيح (مثال: 010XXXXXXXX).';
      setFieldError('patientPhone', m);
      errorMsgs.push(m);
      firstInvalid = firstInvalid || phoneEl;
    } else {
      setFieldError('patientPhone', '');
    }

    if (isCompanion && (!companionName || companionName.length < 2)) {
      const m = 'يُرجى كتابة اسم المرافق المتابع للحجز.';
      setFieldError('companionName', m);
      errorMsgs.push(m);
      firstInvalid = firstInvalid || companionNameEl;
    } else {
      setFieldError('companionName', '');
    }

    if (!validateDateForBranch()) {
      const dateErrTxt = document.getElementById('err-preferredDate')?.textContent || 'يُرجى اختيار يوم متاح للفرع.';
      errorMsgs.push(dateErrTxt);
      firstInvalid = firstInvalid || preferredDateEl;
    }

    if (consentEl && !consentEl.checked) {
      const m = 'يُرجى الموافقة على إقرار الخصوصية وسرية البيانات الطبية قبل إرسال الحجز.';
      setFieldError('bookingConsent', m);
      errorMsgs.push(m);
      firstInvalid = firstInvalid || consentEl;
    } else {
      setFieldError('bookingConsent', '');
    }

    // Prevent duplicate booking for same patient phone + branch + date
    if (!firstInvalid && date && phoneDigits.length >= 8) {
      try {
        const existingDb = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v3') || 'null');
        const duplicate = existingDb && Array.isArray(existingDb.appointments)
          ? existingDb.appointments.find((a) =>
              a.status !== 'ملغى' &&
              String(a.phone || '').replace(/\D/g, '') === phoneDigits &&
              a.branch === branch &&
              String(a.preferredDate || '').includes(date)
            )
          : null;
        if (duplicate) {
          const m = `يوجد حجز مسجّل بالفعل لهذا الرقم في نفس الفرع واليوم (رقم الحجز: ${duplicate.id}). لتعديل الموعد يُرجى التواصل مع منسق العيادة.`;
          setFieldError('preferredDate', m);
          errorMsgs.push(m);
          firstInvalid = preferredDateEl;
        }
      } catch {}
    }

    if (firstInvalid) {
      if (errSummaryEl && errorMsgs.length) {
        errSummaryEl.innerHTML = `<strong>يُرجى مراجعة البيانات التالية قبل تأكيد الحجز (${errorMsgs.length}):</strong><ul>${errorMsgs.map((t) => `<li>${t}</li>`).join('')}</ul>`;
        errSummaryEl.style.display = 'block';
      }
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const refCode = 'HGY-' + String(Date.now()).slice(-4);
    try { localStorage.setItem('dr_hegazy_last_booking_phone', phone); } catch {}
    const info = BRANCH_INFO[branch] || BRANCH_INFO['عيادة مدينة نصر (ميدان الساعة)'];
    const parsedDay = date ? DAY_NAMES_AR[new Date(`${date}T12:00:00`).getDay()] : '';
    const dateLabel = date ? `${parsedDay} ${date}` : 'أقرب موعد متاح';

    if (confirmRefBadge) confirmRefBadge.textContent = `رقم الحجز: ${refCode}`;
    if (confirmTicketBody) {
      confirmTicketBody.innerHTML = `
        <div style="background:#FFFFFF; border:1px solid rgba(11,32,59,0.12); border-radius:12px; padding:14px 16px; display:grid; gap:6px;">
          <div><strong>اسم المريض:</strong> ${name} (${phone})</div>
          ${isCompanion ? `<div><strong>المرافق المتابع للحجز:</strong> ${companionName} (${companionRelation})</div>` : ''}
          <div><strong>الفرع / النوع:</strong> ${branch}</div>
          <div><strong>العنوان:</strong> ${info.address} ${info.maps ? `<a href="${info.maps}" target="_blank" rel="noopener noreferrer" style="color:var(--teal-700); font-weight:800; text-decoration:underline; margin-right:6px;">خرائط جوجل</a>` : ''}</div>
          <div><strong>التخصص:</strong> ${spec}</div>
          <div><strong>الموعد والتوقيت المتوقع:</strong> ${dateLabel} — ${timeSlot}</div>
          <div><strong>متوسط الانتظار المتوقع:</strong> ${info.wait}</div>
          <div><strong>قيمة الكشف:</strong> <span style="color:var(--teal-700); font-weight:800;">${info.fee}</span></div>
          <div style="margin-top:6px; padding-top:8px; border-top:1px dashed rgba(11,32,59,0.16);">
            <strong style="color:var(--navy-900);">المطلوب إحضاره عند الوصول للعيادة:</strong>
            <ul style="padding-right:18px; margin-top:4px; font-size:0.86rem; color:var(--ink-700);">
              <li>جميع الأشعة السابقة مع الأفلام أو الـ CD (سونار / ماموجرام / مقطعية / رنين).</li>
              <li>تقرير تحليل الأنسجة (الباثولوجي) والصبغات المناعية إن وُجدت.</li>
              <li>أحدث تحاليل دم وقائمة بالأدوية الحالية (خاصة أدوية السيولة أو الضغط/السكر).</li>
              <li>الحضور قبل الموعد بـ 15 دقيقة لتسجيل الملف الطبي.</li>
            </ul>
          </div>
        </div>
      `;
    }

    // Save booking reliably into Clinic Dashboard DB (v3) + optional Google Sheet API
    try {
      const STORAGE_KEY = 'dr_hegazy_clinic_db_v3';
      const CONFIG_KEY = 'dr_hegazy_clinic_cfg_v1';
      const companionPhoneVal = (document.getElementById('companionPhone')?.value || '').trim();
      const newAppt = {
        id: refCode,
        createdAt: new Date().toISOString().slice(0, 10),
        name,
        phone,
        email,
        isCompanion,
        companionName: isCompanion ? companionName : '',
        companionRelation: isCompanion ? companionRelation : '',
        companionPhone: isCompanion ? companionPhoneVal : '',
        branch,
        specialty: spec,
        preferredDate: `${dateLabel} (${timeSlot})`,
        fee: info.fee,
        address: info.address,
        maps: info.maps,
        wait: info.wait,
        notes: notes || (isCompanion ? `طلب حجز بواسطة مرافق (${companionName} — ${companionRelation}${companionPhoneVal ? ' · ' + companionPhoneVal : ''})` : 'طلب حجز من الموقع الإلكتروني'),
        status: 'جديد',
        reports: []
      };
      let existingDb = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!existingDb || !Array.isArray(existingDb.appointments)) {
        existingDb = { appointments: [] };
      }
      existingDb.appointments.unshift(newAppt);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existingDb));
      fetch('/api/public/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAppt)
      }).then((r) => {
        if (!r.ok && window.ClinicCloud && window.ClinicCloud.getCurrentUser && window.ClinicCloud.getCurrentUser()) {
          window.ClinicCloud.saveAppointmentCloud(newAppt).catch(() => {});
        }
      }).catch(() => {
        if (window.ClinicCloud && window.ClinicCloud.getCurrentUser && window.ClinicCloud.getCurrentUser()) {
          window.ClinicCloud.saveAppointmentCloud(newAppt).catch(() => {});
        }
      });

      const cfg = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
      if (cfg.sheetApiUrl) {
        fetch(cfg.sheetApiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'addAppointment', appointment: newAppt })
        }).catch(() => {});
      }
    } catch {}

    // Auto-link new booking reference to Stage 2 Report Upload Hub
    try {
      localStorage.setItem('dr_hegazy_last_booking_ref', refCode);
      const refInput = document.getElementById('reportBookingRef');
      if (refInput) {
        refInput.value = refCode;
        refInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch {}

    const companionPhoneSummary = (document.getElementById('companionPhone')?.value || '').trim();
    lastTicketText = [
      `طلب حجز موعد — عيادة د. أحمد حجازي (استشاري ومدرس جراحة الأورام)`,
      `• رقم الطلب المرجعي: ${refCode}`,
      `• الحالة: قيد مراجعة مسؤول الحجز`,
      `• اسم المريض: ${name}`,
      `• هاتف المريض: ${phone}`,
      isCompanion ? `• المرافق: ${companionName} (${companionRelation})${companionPhoneSummary ? ' — واتساب: ' + companionPhoneSummary : ''}` : '',
      `• الفرع: ${branch}`,
      `• العنوان: ${info.address}`,
      info.maps ? `• الموقع على خرائط جوجل: ${info.maps}` : '',
      `• التخصص: ${spec}`,
      `• الموعد المفضل: ${dateLabel} — ${timeSlot}`,
      `• قيمة الكشف: ${info.fee}`,
      notes ? `• ملاحظات: ${notes}` : ''
    ].filter((l) => l !== '').join('\n');

    const staffRequestText = [
      `🔔 طلب حجز كشف جديد — عيادة د. أحمد حجازي`,
      `• رقم الطلب المرجعي: ${refCode}`,
      `• اسم المريض: ${name}`,
      `• رقم واتساب المريض: ${phone}`,
      isCompanion ? `• بيانات المرافق: ${companionName} (${companionRelation})${companionPhoneSummary ? ' — رقم المرافق: ' + companionPhoneSummary : ''}` : '',
      `• الفرع / نوع الكشف: ${branch}`,
      `• التخصص: ${spec}`,
      `• الموعد المطلوب: ${dateLabel} — ${timeSlot}`,
      `• قيمة الكشف المعلنة: ${info.fee}`,
      notes ? `• ملاحظات المريض: ${notes}` : '',
      ``,
      `يرجى مراجعة الطلب والرد على المريض والمرافق بالتأكيد أو التعديل.`
    ].filter((l) => l !== '').join('\n');

    waConfirmLink.href = waClinicDigits
      ? `https://wa.me/${waClinicDigits}?text=${encodeURIComponent(staffRequestText)}`
      : `https://wa.me/?text=${encodeURIComponent(staffRequestText)}`;
    waConfirmLink.textContent = 'إرسال طلب الحجز لمسؤول الحجز (واتساب)';
    confirmBox.classList.add('visible');
    confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  copyTicketBtn?.addEventListener('click', () => {
    if (!lastTicketText) return;
    navigator.clipboard?.writeText(lastTicketText).then(() => {
      const old = copyTicketBtn.textContent;
      copyTicketBtn.textContent = '✓ تم نسخ التذكرة';
      setTimeout(() => { copyTicketBtn.textContent = old; }, 2500);
    }).catch(() => {});
  });

  document.getElementById('resetBookingBtn')?.addEventListener('click', () => {
    form?.reset();
    toggleCompanionFields();
    if (clinicBranch) populateBranchSchedule(clinicBranch.value);
    ['patientName', 'patientPhone', 'companionName', 'preferredDate', 'bookingConsent'].forEach((id) => setFieldError(id, ''));
    confirmBox?.classList.remove('visible');
  });

  // Interactive Vertical Video Player Modal
  const videoModal = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoPlayer');
  const videoModalTitle = document.getElementById('videoModalTitle');
  let videoHistoryPushed = false;

  function openVideo(src, poster, title) {
    if (!videoModal || !videoPlayer) return;
    videoModalTitle.textContent = title || 'فيديو توعوي — د. أحمد حجازي';
    videoPlayer.poster = poster || '';
    videoPlayer.src = src;
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (!videoHistoryPushed) {
      history.pushState({ hegazyModal: 'video' }, '');
      videoHistoryPushed = true;
    }
    videoPlayer.play().catch(() => {});
  }

  function closeVideo(fromPopState = false) {
    if (!videoModal || !videoPlayer || !videoModal.classList.contains('open')) return;
    videoPlayer.pause();
    videoPlayer.removeAttribute('src');
    videoPlayer.load();
    videoModal.classList.remove('open');
    document.body.style.overflow = '';
    if (videoHistoryPushed) {
      videoHistoryPushed = false;
      if (!fromPopState && history.state && history.state.hegazyModal === 'video') {
        history.back();
      }
    }
  }

  window.addEventListener('popstate', () => {
    if (videoModal?.classList.contains('open')) closeVideo(true);
    if (modal?.classList.contains('open')) closeDetail(true);
  });

  document.querySelectorAll('.js-play-video').forEach((btn) => {
    btn.addEventListener('click', () => openVideo(btn.dataset.video, btn.dataset.poster, btn.dataset.title));
  });
  document.getElementById('videoModalClose')?.addEventListener('click', () => closeVideo(false));
  videoModal?.addEventListener('click', (e) => { if (e.target === videoModal) closeVideo(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(false); });

  // Interactive Patient Pathway Triage ("ابدأ من هنا")
  const PATHWAYS = {
    new: {
      badge: 'أولوية التقييم الدقيق',
      title: 'نبدأ بمراجعة هادئة وشاملة لكل التقارير قبل اتخاذ أي قرار',
      desc: 'في أول زيارة، يراجع د. أحمد حجازي الأشعة وتقارير الباثولوجي بالتفصيل ويشرح لك الخيارات الجراحية الآمنة والتجميلية المتاحة، وهل الجراحة هي الخطوة الأولى أم يُفضل التنسيق مع العلاج التكميلي أولاً.',
      points: [
        'تحديد المرحلة بدقة وفق البروتوكولات العالمية (NCCN / ESMO)',
        'مناقشة الخيارات التحفظية والتجميلية للحفاظ على جودة الحياة',
        'استشارة مجانية خلال 10 أيام لمتابعة الفحوصات المطلوبة'
      ],
      ctaText: 'احجز كشف تقييم وخطة علاج',
      branch: 'عيادة مدينة نصر (ميدان الساعة)',
      spec: 'أورام الثدي التجميلية وإعادة البناء'
    },
    second: {
      badge: 'رأي طبي ثانٍ موثوق (Second Opinion)',
      title: 'مراجعة استشارية دقيقة قبل اتخاذ قرار العملية أو تغيير الخطة',
      desc: 'الحصول على رأي طبي ثانٍ حق أصيل للمريض ومعمول به في أكبر مراكز الأورام العالمية. يمكنك حجز زيارة عاجلة في العيادة أو استشارة أونلاين (30 دقيقة) لمراجعة الأشعة والتقارير قبل موعد عمليتك.',
      points: [
        'تقييم ما إذا كانت الجراحة التحفظية أو المنظار بديلاً آمناً لحالتك',
        'مراجعة شاملة لتقارير الباثولوجي والأشعة قبل السفر أو الجراحة',
        'متاح حضورياً في القاهرة أو أونلاين من أي محافظة أو دولة عربية'
      ],
      ctaText: 'احجز جلسة رأي طبي ثانٍ',
      branch: 'استشارة أونلاين (30 دقيقة)',
      spec: 'الكشف المبكر أو رأي طبي ثانٍ'
    },
    check: {
      badge: 'التشخيص المبكر = شجاعة واطمئنان',
      title: 'فحص مبكر مطمئن.. لأن أغلب الأعراض تكون حميدة تماماً',
      desc: 'لا تترك القلق يسيطر عليك؛ الفحص الإكلينيكي السريع وطلب السونار أو الماموجرام المناسب يمنحك راحة بال فورية، وفي حال وجود أي تغير مبكر يكون العلاج أبسط وأسرع بكثير.',
      points: [
        'تقييم فوري للكتل أو الأعراض المقلقة بدون فحوصات غير ضرورية',
        'وضع جدول متابعة وقائي مناسب لعمرك وتاريخك العائلي',
        'متوسط انتظار قصير (15–20 دقيقة) وخصوصية تامة'
      ],
      ctaText: 'احجز موعد كشف مبكر للاطمئنان',
      branch: 'عيادة مدينة نصر (ميدان الساعة)',
      spec: 'الكشف المبكر أو رأي طبي ثانٍ'
    },
    family: {
      badge: 'للبطل الخفي — دعم أسرة المريض',
      title: 'نسهّل عليك تنسيق ملف والدك أو قريبك خطوة بخطوة',
      desc: 'نقدّر الدور الكبير الذي يقوم به المرافق وأسرة المريض. يمكنك تجهيز الأوراق مسبقاً من قائمة التجهيز بالأسفل، وحجز موعد مسبق بالعيادة أو أونلاين لتجنب إرهاق المريض في الانتظار.',
      points: [
        'قائمة تجهيز جاهزة للمشاركة على واتساب الأسرة',
        'شرح واضح ومكتوب للخطوات التالية لمساعدة الأسرة في التنسيق',
        'إمكانية البدء باستشارة أونلاين لمراجعة التقارير قبل إحضار المريض'
      ],
      ctaText: 'احجز موعداً لمرافق / أسرة مريض',
      branch: 'عيادة الدقي (مركز كابيتال مصر للأورام)',
      spec: 'الكشف المبكر أو رأي طبي ثانٍ'
    }
  };

  const pathwayTabs = document.querySelectorAll('.pathway-tab');
  const pathwayBadge = document.getElementById('pathwayBadge');
  const pathwayTitle = document.getElementById('pathwayTitle');
  const pathwayDesc = document.getElementById('pathwayDesc');
  const pathwayPoints = document.getElementById('pathwayPoints');
  const pathwayCta = document.getElementById('pathwayCta');

  const pathwayPanel = document.getElementById('pathwayPanel');

  pathwayTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const data = PATHWAYS[tab.dataset.pathway];
      if (!data) return;
      pathwayTabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      pathwayBadge.textContent = data.badge;
      pathwayTitle.textContent = data.title;
      pathwayDesc.textContent = data.desc;
      pathwayPoints.innerHTML = data.points.map((pt) => `<li>${pt}</li>`).join('');
      pathwayCta.textContent = data.ctaText;
      pathwayCta.dataset.branch = data.branch;
      pathwayCta.dataset.spec = data.spec;

      if (pathwayPanel) {
        const top = pathwayPanel.getBoundingClientRect().top + window.scrollY - 92;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        pathwayPanel.style.boxShadow = '0 0 0 3px rgba(15, 118, 110, 0.35)';
        setTimeout(() => { pathwayPanel.style.boxShadow = ''; }, 900);
      }
    });
  });

  pathwayCta?.addEventListener('click', () => {
    if (pathwayCta.dataset.branch) selectBranch(pathwayCta.dataset.branch);
    if (specialtySelect && pathwayCta.dataset.spec) specialtySelect.value = pathwayCta.dataset.spec;
  });

  // Interactive First-Visit Preparation Checklist
  const checklistEl = document.getElementById('prepChecklist');
  const progressEl = document.getElementById('checklistProgress');
  const copyBtn = document.getElementById('copyChecklistBtn');
  const copyFeedback = document.getElementById('copyFeedback');

  if (checklistEl && progressEl) {
    const boxes = Array.from(checklistEl.querySelectorAll('input[type="checkbox"]'));
    const updateProgress = () => {
      const done = boxes.filter((b) => b.checked).length;
      progressEl.textContent = `${done} / ${boxes.length} جاهز`;
      boxes.forEach((b) => b.closest('label')?.classList.toggle('checked', b.checked));
    };
    boxes.forEach((b) => b.addEventListener('change', updateProgress));

    copyBtn?.addEventListener('click', () => {
      const lines = [
        '📋 قائمة تجهيز أول زيارة لعيادة د. أحمد حجازي (جراحة الأورام):',
        ...boxes.map((b) => `${b.checked ? '✅' : '⬜'} ${b.nextElementSibling?.textContent || ''}`)
      ].join('\n');
      navigator.clipboard?.writeText(lines).then(() => {
        if (copyFeedback) {
          copyFeedback.textContent = '✓ تم نسخ القائمة — جاهزة للّصق في واتساب';
          setTimeout(() => { copyFeedback.textContent = ''; }, 3500);
        }
      }).catch(() => {});
    });
  }

  // Interactive Care Journey Accordion
  document.querySelectorAll('.journey-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const card = trigger.closest('.journey-step-card');
      const panel = card.querySelector('.journey-panel');
      const isOpen = card.classList.contains('open');

      document.querySelectorAll('.journey-step-card').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.journey-trigger')?.setAttribute('aria-expanded', 'false');
        other.querySelector('.journey-panel').style.maxHeight = null;
      });

      if (!isOpen) {
        card.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });

  // Clean up any previously cached senior-mode state
  document.documentElement.classList.remove('senior-mode');
  try { localStorage.removeItem('dr_hegazy_senior_mode'); } catch {}

  // =========================================================================
  // Clinic Single-Photo Slider (Caption Below + Dots + Counter + Touch Swipe)
  // =========================================================================
  const clinicCarousel = document.getElementById('clinicCarousel');
  const clinicSlides = clinicCarousel ? Array.from(clinicCarousel.querySelectorAll('.clinic-slide')) : [];
  const clinicDots = Array.from(document.querySelectorAll('#clinicDots .carousel-dot'));
  const clinicCounter = document.getElementById('clinicCounter');
  let clinicIndex = 0;

  function showClinicSlide(idx) {
    if (!clinicSlides.length) return;
    clinicIndex = (idx + clinicSlides.length) % clinicSlides.length;
    clinicSlides.forEach((s, i) => s.classList.toggle('active', i === clinicIndex));
    clinicDots.forEach((d, i) => {
      d.classList.toggle('active', i === clinicIndex);
      d.setAttribute('aria-selected', String(i === clinicIndex));
    });
    if (clinicCounter) clinicCounter.textContent = `${clinicIndex + 1} / ${clinicSlides.length}`;
  }
  document.getElementById('clinicPrevBtn')?.addEventListener('click', () => showClinicSlide(clinicIndex - 1));
  document.getElementById('clinicNextBtn')?.addEventListener('click', () => showClinicSlide(clinicIndex + 1));
  clinicDots.forEach((dot) => {
    dot.addEventListener('click', () => showClinicSlide(Number(dot.dataset.slide || 0)));
  });
  if (clinicCarousel) {
    let touchStartX = 0;
    clinicCarousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.clientX || 0;
    }, { passive: true });
    clinicCarousel.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
      if (Math.abs(dx) > 40) {
        // RTL: swipe right -> next, swipe left -> prev
        showClinicSlide(dx > 0 ? clinicIndex + 1 : clinicIndex - 1);
      }
    }, { passive: true });
  }

  // =========================================================================
  // Slim Fixed Side Rail (Slides in after scroll, auto-hides near #booking)
  // =========================================================================
  const sideRail = document.getElementById('sideRail');
  const railCallBtn = document.getElementById('railCallBtn');
  const railWaBtn = document.getElementById('railWaBtn');
  const bookingSectionEl = document.getElementById('booking');

  if (railCallBtn && cleanClinicPhone) {
    railCallBtn.href = `tel:${cleanClinicPhone}`;
  }
  if (railWaBtn) {
    const waGreet = encodeURIComponent('السلام عليكم، أرغب في الاستفسار أو حجز موعد في عيادة د. أحمد حجازي لجراحة الأورام.');
    railWaBtn.href = waClinicDigits
      ? `https://wa.me/${waClinicDigits}?text=${waGreet}`
      : `https://wa.me/?text=${waGreet}`;
  }

  if (sideRail) {
    const hiddenZones = [
      bookingSectionEl,
      document.getElementById('patient-reports'),
      document.getElementById('prep-checklist'),
      document.querySelector('footer')
    ].filter(Boolean);
    const activeHiddenZones = new Set();

    const syncSideRail = () => {
      const scrolledEnough = window.scrollY > 220;
      const shouldHide = activeHiddenZones.size > 0;
      sideRail.classList.toggle('rail-visible', scrolledEnough && !shouldHide);
      sideRail.classList.toggle('rail-hidden', shouldHide);
    };
    window.addEventListener('scroll', syncSideRail, { passive: true });
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) activeHiddenZones.add(entry.target);
          else activeHiddenZones.delete(entry.target);
        });
        syncSideRail();
      }, { threshold: 0.05 });
      hiddenZones.forEach((z) => obs.observe(z));
    }
    syncSideRail();

    // Gentle touch peek feedback on mobile
    sideRail.querySelectorAll('.rail-btn').forEach((btn) => {
      btn.addEventListener('touchstart', () => {
        btn.classList.add('rail-peek');
        setTimeout(() => btn.classList.remove('rail-peek'), 900);
      }, { passive: true });
    });
  }

  // =========================================================================
  // Stage 2: Pre-Visit Medical Reports & Radiology Upload (Linked to Booking & EMR)
  // =========================================================================
  (function initPreVisitReports() {
    const reportForm = document.getElementById('patientReportForm');
    if (!reportForm) return;

    const REPORTS_KEY = 'dr_hegazy_patient_reports_v1';
    const CLINIC_DB_KEY = 'dr_hegazy_clinic_db_v3';
    const MAX_FILES_PER_BOOKING = 5;
    const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
    const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const ALLOWED_EXT = /\.(pdf|jpe?g|png|webp)$/i;

    const refInput = document.getElementById('reportBookingRef');
    const catSelect = document.getElementById('reportCategory');
    const examDateInput = document.getElementById('reportExamDate');
    const noteInput = document.getElementById('reportNote');
    const fileInput = document.getElementById('reportFileInput');
    const fileNameDisplay = document.getElementById('reportFileNameDisplay');
    if (fileInput && fileNameDisplay) {
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        fileNameDisplay.textContent = f
          ? `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} ميجابايت)`
          : 'لم يتم اختيار ملف بعد';
      });
      reportForm.addEventListener('reset', () => {
        fileNameDisplay.textContent = 'لم يتم اختيار ملف بعد';
      });
    }
    const medConsent = document.getElementById('medicalUploadConsent');
    const errBox = document.getElementById('reportUploadError');
    const okBox = document.getElementById('reportUploadSuccess');
    const listEl = document.getElementById('patientReportsList');
    const countHint = document.getElementById('reportsCountHint');

    function getAllReports() {
      try {
        const list = JSON.parse(localStorage.getItem(REPORTS_KEY) || '[]');
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    }

    function saveAllReports(reports) {
      try {
        localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
        // Mirror onto matching appointments in Clinic Dashboard DB
        const db = JSON.parse(localStorage.getItem(CLINIC_DB_KEY) || 'null');
        if (db && Array.isArray(db.appointments)) {
          db.appointments.forEach((appt) => {
            appt.reports = reports.filter((r) => r.bookingRef.toUpperCase() === String(appt.id || '').toUpperCase());
          });
          localStorage.setItem(CLINIC_DB_KEY, JSON.stringify(db));
        }
      } catch {
        if (errBox) errBox.textContent = 'تعذر حفظ نسخة المعاينة بالكامل في مساحة المتصفح؛ يُرجى تقليل حجم الصورة أو حذف ملفات قديمة.';
      }
    }

    function formatSize(bytes) {
      if (bytes < 1024) return `${bytes} بايت`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} م.ب`;
    }

    function statusClass(status) {
      if (status === 'اطّلع عليه الدكتور') return 'status-viewed';
      if (status === 'قيد المراجعة') return 'status-reviewing';
      return 'status-uploaded';
    }

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }

    function readFilePreview(file) {
      return new Promise((resolve) => {
        const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);
        if (isImage) {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              try {
                const maxDim = 900;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.78));
              } catch {
                resolve(String(reader.result || ''));
              }
            };
            img.onerror = () => resolve('');
            img.src = String(reader.result || '');
          };
          reader.onerror = () => resolve('');
          reader.readAsDataURL(file);
        } else if (file.size <= 1200 * 1024) {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => resolve('');
          reader.readAsDataURL(file);
        } else {
          // Larger PDF: store metadata safely without blowing localStorage quota
          resolve('');
        }
      });
    }

    function renderReportsList() {
      if (!listEl) return;
      const currentRef = (refInput?.value || '').trim().toUpperCase();
      const all = getAllReports();
      const filtered = currentRef
        ? all.filter((r) => r.bookingRef.toUpperCase() === currentRef)
        : all;

      if (countHint) {
        countHint.textContent = currentRef
          ? `${filtered.length} / ${MAX_FILES_PER_BOOKING} ملفات للحجز ${currentRef}`
          : `${filtered.length} ملف مرفوع إجمالاً`;
      }

      if (!filtered.length) {
        listEl.innerHTML = `<div class="reports-empty-state">لم يتم رفع أي ملفات ${currentRef ? `للحجز (${escapeHtml(currentRef)})` : ''} بعد. ارفع تقاريرك من النموذج المجاور لمتابعة حالتها (اترفع / قيد المراجعة / اطّلع عليه الدكتور).</div>`;
        return;
      }

      listEl.innerHTML = filtered.map((r) => {
        const isViewed = r.status === 'اطّلع عليه الدكتور';
        const deleteControl = !isViewed
          ? `<button type="button" class="report-del-btn js-del-report" data-id="${escapeHtml(r.id)}">حذف الملف</button>`
          : r.deleteRequested
            ? `<span class="report-req-sent">تم إرسال طلب حذف للإدارة للمراجعة</span>`
            : `<button type="button" class="report-req-del-btn js-req-del-report" data-id="${escapeHtml(r.id)}">طلب حذف من الإدارة</button>`;

        const previewBtn = r.dataUrl
          ? `<a href="${r.dataUrl}" target="_blank" rel="noopener noreferrer" download="${escapeHtml(r.fileName)}" class="btn btn-outline btn-sm" style="padding:5px 10px; font-size:0.8rem;">معاينة / تحميل</a>`
          : '';

        return `
          <div class="report-item-card">
            <div class="report-item-top">
              <div>
                <div class="report-file-name">${escapeHtml(r.fileName)}</div>
                <div class="report-file-meta">
                  <span class="report-cat-tag">${escapeHtml(r.category)}</span>
                  <span>رقم الحجز: <strong>${escapeHtml(r.bookingRef)}</strong></span>
                  ${r.examDate ? `<span>تاريخ الفحص: ${escapeHtml(r.examDate)}</span>` : ''}
                  <span>الحجم: ${escapeHtml(r.sizeLabel)}</span>
                </div>
                ${r.note ? `<div style="font-size:0.84rem; color:var(--ink-700); margin-top:4px;">${escapeHtml(r.note)}</div>` : ''}
              </div>
              <span class="report-status-badge ${statusClass(r.status)}">${escapeHtml(r.status)}</span>
            </div>
            <div class="report-actions">
              ${previewBtn}
              ${deleteControl}
            </div>
          </div>
        `;
      }).join('');
    }

    const reportPhoneInput = document.getElementById('reportPatientPhone');
    // Restore last booking ref & phone if present
    try {
      const lastRef = localStorage.getItem('dr_hegazy_last_booking_ref') || '';
      const lastPhone = localStorage.getItem('dr_hegazy_last_booking_phone') || '';
      if (refInput && lastRef && !refInput.value) refInput.value = lastRef;
      if (reportPhoneInput && lastPhone && !reportPhoneInput.value) reportPhoneInput.value = lastPhone;
    } catch {}

    refInput?.addEventListener('input', () => {
      setFieldError('reportBookingRef', '');
      renderReportsList();
    });
    reportPhoneInput?.addEventListener('input', () => setFieldError('reportPatientPhone', ''));
    fileInput?.addEventListener('change', () => {
      setFieldError('reportFileInput', '');
      if (errBox) errBox.textContent = '';
    });
    medConsent?.addEventListener('change', () => setFieldError('medicalUploadConsent', ''));

    reportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errBox) errBox.textContent = '';
      if (okBox) okBox.textContent = '';

      const bookingRef = (refInput?.value || '').trim().toUpperCase();
      const phoneVal = (reportPhoneInput?.value || '').trim();
      const phoneDigits = phoneVal.replace(/\D/g, '');
      const file = fileInput?.files?.[0] || null;
      let firstInvalid = null;

      if (!bookingRef || bookingRef.length < 3) {
        setFieldError('reportBookingRef', 'يُرجى إدخال رقم الحجز المرجعي (مثال: HGY-4821) لربط الملف بموعدك.');
        firstInvalid = firstInvalid || refInput;
      } else {
        setFieldError('reportBookingRef', '');
      }

      if (!phoneVal || phoneDigits.length < 8) {
        setFieldError('reportPatientPhone', 'يُرجى إدخال رقم موبايل المريض المرتبط بالحجز للتحقق من هويتك.');
        firstInvalid = firstInvalid || reportPhoneInput;
      } else {
        // If booking exists in Clinic DB, verify phone matches that booking!
        let phoneMismatch = false;
        try {
          const db = JSON.parse(localStorage.getItem(CLINIC_DB_KEY) || 'null');
          const foundAppt = db && Array.isArray(db.appointments)
            ? db.appointments.find((a) => String(a.id || '').toUpperCase() === bookingRef)
            : null;
          if (foundAppt && String(foundAppt.phone || '').replace(/\D/g, '') !== phoneDigits) {
            phoneMismatch = true;
          }
        } catch {}
        if (phoneMismatch) {
          setFieldError('reportPatientPhone', 'رقم الموبايل غير مطابق لرقم صاحب هذا الحجز. يُرجى التأكد أو الدخول من صفحتك الخاصة.');
          firstInvalid = firstInvalid || reportPhoneInput;
        } else {
          setFieldError('reportPatientPhone', '');
        }
      }

      if (!file) {
        setFieldError('reportFileInput', 'يُرجى اختيار ملف PDF أو صورة (JPG / PNG / WEBP) قبل الرفع.');
        firstInvalid = firstInvalid || fileInput;
      } else {
        const typeOk = ALLOWED_MIME.includes(file.type) || ALLOWED_EXT.test(file.name);
        if (!typeOk) {
          setFieldError('reportFileInput', 'تم رفض الملف: النوع غير مدعوم. الأنواع المقبولة فقط هي PDF أو صور (JPG / PNG / WEBP).');
          firstInvalid = firstInvalid || fileInput;
        } else if (file.size > MAX_FILE_BYTES) {
          setFieldError('reportFileInput', `تم رفض الملف: حجمه (${formatSize(file.size)}) يتجاوز الحد الأقصى المسموح به (5 ميجابايت).`);
          firstInvalid = firstInvalid || fileInput;
        } else {
          setFieldError('reportFileInput', '');
        }
      }

      if (!medConsent?.checked) {
        setFieldError('medicalUploadConsent', 'يُرجى تأكيد الموافقة الصريحة على حفظ ومعالجة البيانات الطبية قبل رفع الملف.');
        firstInvalid = firstInvalid || medConsent;
      } else {
        setFieldError('medicalUploadConsent', '');
      }

      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      const all = getAllReports();
      const bookingCount = all.filter((r) => r.bookingRef.toUpperCase() === bookingRef).length;
      if (bookingCount >= MAX_FILES_PER_BOOKING) {
        if (errBox) errBox.textContent = `تم رفض الرفع: وصلت للحد الأقصى المسموح به (${MAX_FILES_PER_BOOKING} ملفات لهذا الحجز). يمكنك حذف ملف قبل اطلاع الدكتور أو التواصل مع العيادة.`;
        return;
      }

      const dataUrl = await readFilePreview(file);
      const newReport = {
        id: 'REP-' + String(Date.now()).slice(-6),
        bookingRef,
        category: catSelect?.value || 'أشعة',
        examDate: examDateInput?.value || '',
        note: (noteInput?.value || '').trim(),
        fileName: file.name,
        fileType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        sizeBytes: file.size,
        sizeLabel: formatSize(file.size),
        uploadedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        medicalConsentAt: new Date().toISOString(),
        status: 'اترفع',
        deleteRequested: false,
        dataUrl
      };

      all.unshift(newReport);
      saveAllReports(all);
      if (window.ClinicCloud && typeof window.ClinicCloud.saveReportCloud === 'function') {
        window.ClinicCloud.saveReportCloud(newReport).catch(() => {});
      }

      fileInput.value = '';
      if (noteInput) noteInput.value = '';
      if (examDateInput) examDateInput.value = '';
      if (okBox) okBox.textContent = `تم رفع الملف «${newReport.fileName}» بنجاح وربطه بالحجز (${bookingRef}) بحالة: اترفع.`;
      renderReportsList();
    });

    listEl?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.js-del-report');
      if (delBtn) {
        const id = delBtn.dataset.id;
        const all = getAllReports();
        const target = all.find((r) => r.id === id);
        if (!target || target.status === 'اطّلع عليه الدكتور') return;
        const updated = all.filter((r) => r.id !== id);
        saveAllReports(updated);
        if (okBox) okBox.textContent = `تم حذف الملف «${target.fileName}» قبل اطلاع الدكتور.`;
        renderReportsList();
        return;
      }

      const reqBtn = e.target.closest('.js-req-del-report');
      if (reqBtn) {
        const id = reqBtn.dataset.id;
        const all = getAllReports();
        const target = all.find((r) => r.id === id);
        if (!target) return;
        target.deleteRequested = true;
        target.deleteRequestedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
        saveAllReports(all);
        if (okBox) okBox.textContent = `تم إرسال طلب حذف الملف «${target.fileName}» لإدارة العيادة للمراجعة.`;
        renderReportsList();
      }
    });

    renderReportsList();
  })();

  // =========================================================================
  // Lightweight Privacy-Friendly Site Usage Analytics (Synced to Dashboard)
  // =========================================================================
  (function initSiteAnalytics() {
    try {
      const KEY = 'dr_hegazy_analytics_v1';
      const ua = navigator.userAgent || '';
      const isTablet = /iPad|Tablet|PlayBook/i.test(ua);
      const isMobile = !isTablet && /Android|iPhone|iPod|Mobile|Windows Phone/i.test(ua);
      const device = isTablet ? 'تابلت' : isMobile ? 'موبايل' : 'كمبيوتر';
      const os = /iPhone|iPad|iPod/i.test(ua) ? 'iPhone (iOS)'
        : /Android/i.test(ua) ? 'Android'
        : /Windows/i.test(ua) ? 'Windows'
        : /Mac OS X/i.test(ua) ? 'macOS'
        : /Linux/i.test(ua) ? 'Linux' : 'أخرى';
      const browser = /Edg\//i.test(ua) ? 'Edge'
        : /SamsungBrowser/i.test(ua) ? 'Samsung Internet'
        : /OPR|Opera/i.test(ua) ? 'Opera'
        : /Chrome|CriOS/i.test(ua) ? 'Chrome'
        : /Firefox|FxiOS/i.test(ua) ? 'Firefox'
        : /Safari/i.test(ua) ? 'Safari' : 'أخرى';

      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const tzMap = {
        'Africa/Cairo': { country: 'مصر', city: 'القاهرة' },
        'Asia/Kuwait': { country: 'الكويت', city: 'مدينة الكويت' },
        'Asia/Riyadh': { country: 'السعودية', city: 'الرياض' },
        'Asia/Dubai': { country: 'الإمارات', city: 'دبي' },
        'Asia/Qatar': { country: 'قطر', city: 'الدوحة' }
      };
      const loc = tzMap[tz] || { country: tz ? tz.split('/')[0] : 'غير محدد', city: tz ? (tz.split('/')[1] || '—') : '—' };
      const refRaw = document.referrer || '';
      const source = /tiktok/i.test(refRaw) ? 'تيك توك'
        : /vezeeta/i.test(refRaw) ? 'فيزيتا'
        : /google/i.test(refRaw) ? 'بحث جوجل'
        : /facebook|fb/i.test(refRaw) ? 'فيسبوك'
        : /whatsapp|wa\.me/i.test(refRaw) ? 'واتساب'
        : refRaw ? 'رابط خارجي' : 'مباشر';

      const startTs = Date.now();
      const visitId = 'VIS-' + String(startTs).slice(-6);
      const visit = {
        id: visitId,
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toTimeString().slice(0, 5),
        page: 'الموقع العام (الرئيسية)',
        section: window.location.hash || '#home',
        device,
        os,
        browser,
        country: loc.country,
        city: loc.city,
        source,
        durationSec: 5,
        events: [],
        real: true
      };

      const saveVisit = () => {
        visit.durationSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
        const list = JSON.parse(localStorage.getItem(KEY) || '[]');
        const idx = list.findIndex((v) => v.id === visitId);
        if (idx >= 0) list[idx] = visit;
        else list.unshift(visit);
        localStorage.setItem(KEY, JSON.stringify(list.slice(0, 300)));
      };

      document.querySelectorAll('.js-play-video').forEach((b) => b.addEventListener('click', () => {
        if (!visit.events.includes('مشاهدة فيديو')) visit.events.push('مشاهدة فيديو');
        saveVisit();
      }));
      document.getElementById('bookingForm')?.addEventListener('submit', () => {
        if (!visit.events.includes('إرسال حجز')) visit.events.push('إرسال حجز');
        saveVisit();
      });
      window.addEventListener('hashchange', () => {
        visit.section = window.location.hash || '#home';
        saveVisit();
      });
      document.addEventListener('visibilitychange', saveVisit);
      window.addEventListener('pagehide', saveVisit);
      saveVisit();
    } catch {}
  })();
})();
