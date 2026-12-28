/* ==========================================================================
   Dr. Ahmed Hegazy — v2 Interactive Behavior
   ========================================================================== */
(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 14);
    const pos = window.scrollY + 135;
    sections.forEach((sec) => {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${sec.id}`));
      }
    });
  });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('mobile-open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navAnchors.forEach((a) => a.addEventListener('click', () => navLinks.classList.remove('mobile-open')));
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
      kicker: 'مقال طبي — أورام الثدي',
      title: 'جراحات الثدي التجميلية وإعادة البناء: كيف نجمع بين الأمان والجمال؟',
      spec: 'أورام الثدي التجميلية وإعادة البناء',
      html: `<p>شهدت جراحة أورام الثدي تطوراً هائلاً؛ فبفضل تقنيات الأونكوبلاستي أصبح بالإمكان استئصال الورم بحدود أمان كاملة مع إعادة تشكيل الثدي ليبدو طبيعياً ومتناسقاً دون التأثير على الأمان الجراحي.</p>`
    },
    'art-colon': {
      kicker: 'مقال طبي — الجهاز الهضمي',
      title: 'أورام القولون والمستقيم: علامات مبكرة لا ينبغي تجاهلها',
      spec: 'أورام الجهاز الهضمي والقولون',
      html: `<p>تغير طبيعة الإخراج لفترة مستمرة، أو وجود دم مع البراز، أو أنيميا نقص حديد غير مفسرة هي علامات تستدعي الفحص المبكر بالمنظار لتحقيق أعلى نسب الشفاء.</p>`
    },
    'art-thyroid': {
      kicker: 'مقال طبي — جراحة الغدد',
      title: 'عقيدات الغدة الدرقية: متى تكون حميدة ومتى تستدعي الجراحة؟',
      spec: 'أورام الغدة الدرقية والنكافية',
      html: `<p>معظم عقيدات الغدة الدرقية حميدة، ويتم تقييمها بدقة عبر السونار (TI-RADS) وتحليل وظائف الغدة (TSH) والعينة بالإبرة عند الحاجة قبل اتخاذ أي قرار جراحي.</p>`
    }
  };

  const modal = document.getElementById('detailModal');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalBookBtn = document.getElementById('modalBookBtn');
  const specialtySelect = document.getElementById('specialtySelect');
  const clinicBranch = document.getElementById('clinicBranch');

  function openDetail(key) {
    const item = DETAILS[key];
    if (!item || !modal) return;
    modalKicker.textContent = item.kicker;
    modalTitle.textContent = item.title;
    modalBody.innerHTML = item.html;
    modalBookBtn.dataset.spec = item.spec || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDetail() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.js-open-detail').forEach((el) => {
    el.addEventListener('click', () => openDetail(el.dataset.key));
  });
  document.getElementById('modalClose')?.addEventListener('click', closeDetail);
  document.getElementById('modalDismissBtn')?.addEventListener('click', closeDetail);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeDetail(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDetail(); });
  modalBookBtn?.addEventListener('click', () => {
    if (specialtySelect && modalBookBtn.dataset.spec) specialtySelect.value = modalBookBtn.dataset.spec;
    closeDetail();
  });

  // Branch Card Selection Sync
  const branchCards = document.querySelectorAll('.js-pick-branch');
  function selectBranch(branchName) {
    if (clinicBranch) clinicBranch.value = branchName;
    branchCards.forEach((c) => c.classList.toggle('selected', c.dataset.branch === branchName));
  }
  branchCards.forEach((card) => {
    card.addEventListener('click', () => selectBranch(card.dataset.branch));
  });
  clinicBranch?.addEventListener('change', () => selectBranch(clinicBranch.value));
  document.querySelectorAll('.js-quick-book').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.dataset.selectBranch) selectBranch(el.dataset.selectBranch);
    });
  });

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

  // Booking Form
  const form = document.getElementById('bookingForm');
  const confirmBox = document.getElementById('bookingConfirm');
  const confirmSummary = document.getElementById('confirmSummary');
  const waConfirmLink = document.getElementById('waConfirmLink');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('patientName').value.trim();
    const phone = document.getElementById('patientPhone').value.trim();
    const branch = clinicBranch.value;
    const spec = specialtySelect.value;
    const date = document.getElementById('preferredDate').value;
    const notes = document.getElementById('patientNotes').value.trim();

    if (!name || !phone) {
      alert('يُرجى إدخال اسم المريض ورقم الهاتف لتأكيد طلب الحجز.');
      return;
    }

    confirmSummary.textContent = `شكراً لك (${name}). تم تسجيل طلب الحجز في نظام العيادة (${branch} — تخصص: ${spec} — ${date ? `بتاريخ مفضل ${date}` : 'أقرب موعد متاح'}).`;

    // Save booking directly into the Clinic Dashboard DB + optional Google Sheet API
    try {
      const STORAGE_KEY = 'dr_hegazy_clinic_db_v1';
      const CONFIG_KEY = 'dr_hegazy_clinic_cfg_v1';
      const newAppt = {
        id: 'APT-' + String(Date.now()).slice(-4),
        createdAt: new Date().toISOString().slice(0, 10),
        name,
        phone,
        branch,
        specialty: spec,
        preferredDate: date || '',
        notes: notes || 'حجز من الموقع الإلكتروني',
        status: 'جديد'
      };
      const existingDb = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (existingDb && Array.isArray(existingDb.appointments)) {
        existingDb.appointments.unshift(newAppt);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(existingDb));
      }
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

    const msg = [
      'السلام عليكم، أرغب في حجز موعد مع د. أحمد حجازي:',
      `• الاسم: ${name}`,
      `• الهاتف: ${phone}`,
      `• الفرع / النوع: ${branch}`,
      `• التخصص: ${spec}`,
      `• الموعد المفضل: ${date || 'أقرب موعد متاح'}`,
      notes ? `• ملاحظات: ${notes}` : ''
    ].filter(Boolean).join('\n');

    waConfirmLink.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    confirmBox.classList.add('visible');
    confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.getElementById('resetBookingBtn')?.addEventListener('click', () => {
    form?.reset();
    confirmBox?.classList.remove('visible');
  });

  // Interactive Vertical Video Player Modal
  const videoModal = document.getElementById('videoModal');
  const videoPlayer = document.getElementById('videoPlayer');
  const videoModalTitle = document.getElementById('videoModalTitle');

  function openVideo(src, poster, title) {
    if (!videoModal || !videoPlayer) return;
    videoModalTitle.textContent = title || 'فيديو توعوي — د. أحمد حجازي';
    videoPlayer.poster = poster || '';
    videoPlayer.src = src;
    videoModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    videoPlayer.play().catch(() => {});
  }

  function closeVideo() {
    if (!videoModal || !videoPlayer) return;
    videoPlayer.pause();
    videoPlayer.removeAttribute('src');
    videoPlayer.load();
    videoModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.js-play-video').forEach((btn) => {
    btn.addEventListener('click', () => openVideo(btn.dataset.video, btn.dataset.poster, btn.dataset.title));
  });
  document.getElementById('videoModalClose')?.addEventListener('click', closeVideo);
  videoModal?.addEventListener('click', (e) => { if (e.target === videoModal) closeVideo(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(); });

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
})();
