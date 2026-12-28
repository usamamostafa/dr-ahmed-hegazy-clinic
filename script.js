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

    confirmSummary.textContent = `شكراً لك (${name}). تم تجهيز طلب الحجز في ${branch} — تخصص: ${spec} (${date ? `بتاريخ مفضل ${date}` : 'أقرب موعد متاح'}).`;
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
})();
