/* ==========================================================================
   Dr. Ahmed Hegazy — Clinic Smart Assistant & Operations System (JS)
   Features:
   - Email OTP Login (Real Gmail OTP via Google Apps Script + instant local test fallback)
   - Granular Per-User Permissions Matrix (7 permissions x 4 clinical roles)
   - Full Operations, Appointments, Pre-Op Checklist, Procedures, Hospitals & Financials
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'dr_hegazy_clinic_db_v3';
  const CONFIG_KEY = 'dr_hegazy_clinic_cfg_v1';
  const SESSION_KEY = 'dr_hegazy_clinic_session_v1';

  const ROLE_LABELS = {
    doctor: 'الطبيب الاستشاري (مدير النظام)',
    admin: 'أدمن — إدارة النظام (Admin)',
    supervisor: 'سوبرفايزر — إشراف ومتابعة (Supervisor)',
    manager: 'مدير العيادة / مساعد طبيب',
    secretary: 'سكرتارية / منسق حجوزات',
    accountant: 'محاسب / مسؤول مالي'
  };

  const PERM_KEYS = [
    'viewDashboard',
    'manageAppointments',
    'manageOperations',
    'manageChecklist',
    'viewFinancials',
    'applyDiscount',
    'manageCatalogs',
    'manageUsers'
  ];

  const ROLE_PRESETS = {
    doctor:     { viewDashboard: true, manageAppointments: true,  manageOperations: true,  manageChecklist: true,  viewFinancials: true,  applyDiscount: true,  manageCatalogs: true,  manageUsers: true  },
    admin:      { viewDashboard: true, manageAppointments: true,  manageOperations: true,  manageChecklist: true,  viewFinancials: true,  applyDiscount: true,  manageCatalogs: true,  manageUsers: true  },
    supervisor: { viewDashboard: true, manageAppointments: true,  manageOperations: true,  manageChecklist: true,  viewFinancials: false, applyDiscount: false, manageCatalogs: true,  manageUsers: false },
    manager:    { viewDashboard: true, manageAppointments: true,  manageOperations: true,  manageChecklist: true,  viewFinancials: false, applyDiscount: false, manageCatalogs: true,  manageUsers: false },
    secretary:  { viewDashboard: true, manageAppointments: true,  manageOperations: false, manageChecklist: true,  viewFinancials: false, applyDiscount: false, manageCatalogs: true,  manageUsers: false },
    accountant: { viewDashboard: true, manageAppointments: false, manageOperations: false, manageChecklist: false, viewFinancials: true,  applyDiscount: false, manageCatalogs: false, manageUsers: false }
  };

  const DEFAULT_CONFIG = { sheetApiUrl: '' };

  const DEFAULT_DB = {
    users: [
      {
        id: 'USR-001',
        name: 'د. أحمد حجازي',
        role: 'doctor',
        email: 'dr.ahmed.hegazy@clinic.eg',
        active: true,
        verified: true,
        permissions: { ...ROLE_PRESETS.doctor }
      },
      {
        id: 'USR-002',
        name: 'أ. سارة محمد',
        role: 'secretary',
        email: 'reception@clinic.eg',
        active: true,
        verified: true,
        permissions: { ...ROLE_PRESETS.secretary }
      },
      {
        id: 'USR-003',
        name: 'د. كريم أشرف',
        role: 'manager',
        email: 'manager@clinic.eg',
        active: true,
        verified: true,
        permissions: { ...ROLE_PRESETS.manager }
      },
      {
        id: 'USR-004',
        name: 'أ. طارق محمود',
        role: 'accountant',
        email: 'finance@clinic.eg',
        active: true,
        verified: true,
        permissions: { ...ROLE_PRESETS.accountant }
      }
    ],
    appointments: [
      {
        id: 'APT-001',
        caseId: 'CASE-001',
        createdAt: '2026-12-18',
        name: 'مريض 1 (نموذج تجريبي)',
        phone: '01011000001',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'أورام الثدي',
        preferredDate: '2026-12-20',
        notes: 'تاريخ مرضي: كتلة غير مؤلمة بالثدي الأيمن 1.8 سم، سونار وماموجرام BI-RADS 4C.',
        status: 'تم الكشف'
      },
      {
        id: 'APT-002',
        caseId: 'CASE-002',
        createdAt: '2026-12-19',
        name: 'مريض 2 (نموذج تجريبي)',
        phone: '01011000002',
        branch: 'عيادة الدقي (مركز كابيتال مصر للأورام)',
        specialty: 'أورام الثدي',
        preferredDate: '2026-12-22',
        notes: 'تاريخ مرضي: ورم بالثدي الأيسر 2.2 سم بعد علاج كيماوي تمهيدي، مرشحة للاستئصال التجميلي.',
        status: 'تم الكشف'
      },
      {
        id: 'APT-003',
        caseId: 'CASE-003',
        createdAt: '2026-12-20',
        name: 'مريض 3 (نموذج تجريبي)',
        phone: '01122000003',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'أورام الثدي',
        preferredDate: '2026-12-23',
        notes: 'تاريخ مرضي: متابعة لإعادة بناء الثدي بعد استئصال سابق، لا أمراض مزمنة.',
        status: 'تم الكشف'
      },
      {
        id: 'APT-004',
        caseId: 'CASE-004',
        createdAt: '2026-12-21',
        name: 'مريض 4 (نموذج تجريبي)',
        phone: '01233000004',
        branch: 'عيادة الدقي (مركز كابيتال مصر للأورام)',
        specialty: 'الرأس والرقبة',
        preferredDate: '2026-12-25',
        notes: 'تاريخ مرضي: عقيدة بالغدة الدرقية 2.6 سم مع نتيجة عينة إبرة Bethesda V.',
        status: 'تم الكشف'
      },
      {
        id: 'APT-005',
        caseId: 'CASE-005',
        createdAt: '2026-12-22',
        name: 'مريض 5 (نموذج تجريبي)',
        phone: '01044000005',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'الرأس والرقبة',
        preferredDate: '2026-12-26',
        notes: 'تاريخ مرضي: تورم تدريجي بالغدة النكافية اليمنى منذ 8 أشهر بدون ضعف بعصب الوجه.',
        status: 'مؤكد'
      },
      {
        id: 'APT-006',
        caseId: 'CASE-006',
        createdAt: '2026-12-23',
        name: 'مريض 6 (نموذج تجريبي)',
        phone: '01155000006',
        branch: 'عيادة الدقي (مركز كابيتال مصر للأورام)',
        specialty: 'الرأس والرقبة',
        preferredDate: '2026-12-27',
        notes: 'تاريخ مرضي: قرحة مزمنة بالجانب الأيمن من اللسان منذ 4 أشهر مع خزعة مؤكدة.',
        status: 'مؤكد'
      },
      {
        id: 'APT-007',
        caseId: 'CASE-007',
        createdAt: '2026-12-24',
        name: 'مريض 7 (نموذج تجريبي)',
        phone: '01266000007',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'أورام نسائية',
        preferredDate: '2026-12-28',
        notes: 'تاريخ مرضي: كيس مركب بالمبيض الأيمن 7 سم مع ارتفاع طفيف في دلالة CA-125.',
        status: 'مؤكد'
      },
      {
        id: 'APT-008',
        caseId: 'CASE-008',
        createdAt: '2026-12-25',
        name: 'مريض 8 (نموذج تجريبي)',
        phone: '01077000008',
        branch: 'عيادة الدقي (مركز كابيتال مصر للأورام)',
        specialty: 'الجهاز الهضمي والكلى',
        preferredDate: '2026-12-29',
        notes: 'تاريخ مرضي: أنيميا نقص حديد وتغير بحركة الأمعاء، منظار قولون أظهر ورماً بالقولون الصاعد.',
        status: 'جديد'
      },
      {
        id: 'APT-009',
        caseId: 'CASE-009',
        createdAt: '2026-12-26',
        name: 'مريض 9 (نموذج تجريبي)',
        phone: '01588000009',
        branch: 'استشارة أونلاين (30 دقيقة)',
        specialty: 'الجهاز الهضمي والكلى',
        preferredDate: '2026-12-30',
        notes: 'تاريخ مرضي: اكتشاف عرضي لكتلة 3.4 سم بالقطب العلوي للكلية اليسرى بالسونار والأشعة المقطعية.',
        status: 'جديد'
      },
      {
        id: 'APT-010',
        caseId: 'CASE-010',
        createdAt: '2026-12-27',
        name: 'مريض 10 (نموذج تجريبي)',
        phone: '01099000010',
        branch: 'عيادة مدينة نصر (ميدان الساعة)',
        specialty: 'أورام الثدي',
        preferredDate: '2026-12-31',
        notes: 'تاريخ مرضي: سيدة 44 عاماً، تاريخ عائلي لأورام الثدي، استئصال تحفظي مقترح مع العقدة الحارسة.',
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
      { id: 'H-01', name: 'مستشفى كليوباترا (نموذج تجريبي)', location: 'شارع صلاح سالم، مصر الجديدة — القاهرة', tier: 'فندقي', coordinator: 'أ. محمد علي (نموذج)', phone: '01000000001', maps: 'https://www.google.com/maps/search/?api=1&query=Cleopatra+Hospital+Heliopolis+Cairo', notes: 'غرف عمليات مجهزة بالكامل + رعاية مركزة + تأمين طبي وكاش' },
      { id: 'H-02', name: 'مستشفى دار الفؤاد (نموذج تجريبي)', location: 'تقاطع طريق النصر مع يوسف عباس، مدينة نصر — القاهرة', tier: 'فندقي', coordinator: 'أ. سارة أحمد (نموذج)', phone: '01000000002', maps: 'https://www.google.com/maps/search/?api=1&query=Dar+Al+Fouad+Hospital+Nasr+City+Cairo', notes: 'كاش + أغلب شركات التأمين الطبي + جناح عمليات مناظير متقدم' },
      { id: 'H-03', name: 'مستشفى الصفا التخصصي (نموذج تجريبي)', location: 'ميدان الحجاز، المهندسين — الجيزة', tier: 'درجة أولى', coordinator: 'أ. خالد حسن (نموذج)', phone: '01000000003', maps: 'https://www.google.com/maps/search/?api=1&query=El+Safa+Hospital+Mohandessin+Giza', notes: 'تأكيد أكياس الدم مسبقاً + رعاية ما بعد الجراحة' },
      { id: 'H-04', name: 'مستشفى السلام الدولي (نموذج تجريبي)', location: 'كورنيش النيل، المعادي — القاهرة', tier: 'فندقي', coordinator: 'أ. رنا طارق (نموذج)', phone: '01000000004', maps: 'https://www.google.com/maps/search/?api=1&query=As+Salam+International+Hospital+Maadi+Cairo', notes: 'اعتماد JCI + وحدة عناية مركزة أورام + حجز قبل 48 ساعة' },
      { id: 'H-05', name: 'المستشفى السعودي الألماني (نموذج تجريبي)', location: 'شارع جوزيف تيتو، النزهة الجديدة — القاهرة', tier: 'فندقي', coordinator: 'أ. محمود سامي (نموذج)', phone: '01000000005', maps: 'https://www.google.com/maps/search/?api=1&query=Saudi+German+Hospital+Cairo', notes: 'غرف عمليات حديثة + قسم أشعة وباثولوجي سريع (Frozen Section)' },
      { id: 'H-06', name: 'مستشفى وادي النيل (نموذج تجريبي)', location: 'حدائق القبة — القاهرة', tier: 'درجة أولى', coordinator: 'أ. هبة إبراهيم (نموذج)', phone: '01000000006', maps: 'https://www.google.com/maps/search/?api=1&query=Wadi+El+Nil+Hospital+Cairo', notes: 'مناسب لجراحات الأورام الكبرى + توفر بنك دم ورعاية مركزة' }
    ],
    operations: [
      {
        caseId: 'CASE-001',
        patient: 'مريض 1 (نموذج تجريبي)',
        phone: '01011000001',
        visitDate: '2026-12-20',
        diagnosis: 'ورم موضعي بالربع العلوي الخارجي للثدي الأيمن (1.8 سم)',
        medicalHistory: 'سيدة 42 عاماً — لا تعاني من ضغط أو سكر. اكتشفت كتلة غير مؤلمة بالثدي الأيمن منذ شهرين. عينة الإبرة (Tru-Cut) أظهرت IDC Grade II، مستقبلات هرمونية إيجابية (ER+/PR+, HER2-). خطة الجراحة: استئصال تحفظي مع فحص العقدة الحارسة.',
        specialty: 'أورام الثدي',
        procedure: 'جراحات أورام الثدي',
        hospital: 'مستشفى كليوباترا (نموذج تجريبي)',
        date: '2026-12-24',
        time: '09:30',
        anesthesia: 'كلي',
        status: 'تمت',
        surgeonFee: 28000,
        hospitalEst: 22000,
        paid: 28000,
        notes: 'تمت الجراحة بنجاح مع حدود أمان سليمة، المتابعة لفك الغرز ومراجعة الباثولوجي.',
        radiology: [
          { title: 'ماموجرام وسونار ثدي رقمي', date: '2026-12-18', src: 'assets/samples/rad-mammogram.svg', note: 'كتلة 1.8×1.4 سم بالربع العلوي الخارجي — BI-RADS 4C' }
        ],
        prescriptions: [
          { title: 'روشتة ما بعد الجراحة والمتابعة', date: '2026-12-24', src: 'assets/samples/rx-postop.svg', note: 'مضاد حيوي + مسكن + غيار معقم + موعد متابعة بعد أسبوع' }
        ]
      },
      {
        caseId: 'CASE-002',
        patient: 'مريض 2 (نموذج تجريبي)',
        phone: '01011000002',
        visitDate: '2026-12-22',
        diagnosis: 'ورم بالثدي الأيسر بعد استجابة ممتازة للعلاج التمهيدي',
        medicalHistory: 'سيدة 38 عاماً — أتمت 6 جلسات علاج كيماوي تمهيدي (Neoadjuvant) مع انكماش الورم من 4 سم إلى 1.2 سم. تم التخطيط لجراحة أونكوبلاستي تجميلية للحفاظ على التناسق الكامل للثديين.',
        specialty: 'أورام الثدي',
        procedure: 'جراحات أورام الثدي التجميلية',
        hospital: 'مستشفى دار الفؤاد (نموذج تجريبي)',
        date: '2026-12-26',
        time: '11:00',
        anesthesia: 'كلي',
        status: 'تمت',
        surgeonFee: 35000,
        hospitalEst: 26000,
        paid: 30000,
        notes: 'نتيجة تجميلية ممتازة، متبقي 5,000 ج.م عند زيارة المتابعة.',
        radiology: [
          { title: 'ماموجرام متابعة بعد الكيماوي التمهيدي', date: '2026-12-20', src: 'assets/samples/rad-mammogram.svg', note: 'استجابة جزئية ممتازة وتراجع حجم الكتلة إلى 1.2 سم' }
        ],
        prescriptions: [
          { title: 'روشتة علاج ما بعد الأونكوبلاستي', date: '2026-12-26', src: 'assets/samples/rx-postop.svg', note: 'تعليمات الحمالة الطبية والعلاج الدوائي' }
        ]
      },
      {
        caseId: 'CASE-003',
        patient: 'مريض 3 (نموذج تجريبي)',
        phone: '01122000003',
        visitDate: '2026-12-23',
        diagnosis: 'إعادة بناء مؤجل للثدي الأيمن بعد استئصال سابق',
        medicalHistory: 'سيدة 45 عاماً — خضعت لاستئصال ثدي منذ عامين وأتمت العلاج الإشعاعي والهرموني بنجاح، الفحوصات الدورية سليمة تماماً ولا توجد أي بؤر نشطة. راغبة في إعادة بناء الثدي.',
        specialty: 'أورام الثدي',
        procedure: 'إعادة بناء الثدي',
        hospital: 'مستشفى السلام الدولي (نموذج تجريبي)',
        date: '2026-12-30',
        time: '10:00',
        anesthesia: 'كلي',
        status: 'مؤكد',
        surgeonFee: 42000,
        hospitalEst: 32000,
        paid: 20000,
        notes: 'تم حجز المشد الطبي وتأكيد غرفة العمليات.',
        radiology: [
          { title: 'أشعة متابعة قبل إعادة البناء', date: '2026-12-21', src: 'assets/samples/rad-mammogram.svg', note: 'فحص سليم بالكامل قبل إجراء إعادة البناء' }
        ],
        prescriptions: [
          { title: 'روشتة تحضير ما قبل الجراحة', date: '2026-12-23', src: 'assets/samples/rx-preop.svg', note: 'التحاليل المطلوبة وتقييم التخدير والصيام' }
        ]
      },
      {
        caseId: 'CASE-004',
        patient: 'مريض 4 (نموذج تجريبي)',
        phone: '01233000004',
        visitDate: '2026-12-25',
        diagnosis: 'عقيدة مشتبهة بالفص الأيمن للغدة الدرقية (2.6 سم)',
        medicalHistory: 'مريض 36 عاماً — يشكو من تورم بسيط بأسفل الرقبة منذ 5 أشهر بدون صعوبة بلع أو بحة صوت. وظائف الغدة الدرقية طبيعية (Euthyroid)، عينة الإبرة Bethesda V (Papillary Thyroid Carcinoma suspected).',
        specialty: 'الرأس والرقبة',
        procedure: 'جراحات أورام الغدة الدرقية',
        hospital: 'المستشفى السعودي الألماني (نموذج تجريبي)',
        date: '2026-12-29',
        time: '09:00',
        anesthesia: 'كلي',
        status: 'مؤكد',
        surgeonFee: 26000,
        hospitalEst: 19000,
        paid: 15000,
        notes: 'استخدام جهاز مراقبة العصب الصوتي (Nerve Monitor) أثناء الجراحة.',
        radiology: [
          { title: 'سونار دوبلر عالي الدقة على الغدة الدرقية والرقبة', date: '2026-12-22', src: 'assets/samples/rad-neck-us.svg', note: 'عقيدة 2.6 سم بالفص الأيمن مع تكلسات دقيقة (TI-RADS 5)' }
        ],
        prescriptions: [
          { title: 'روشتة تحضير جراحة الغدة الدرقية', date: '2026-12-25', src: 'assets/samples/rx-preop.svg', note: 'تحليل كالسيوم + TSH/FT4 + تقييم الأحبال الصوتية' }
        ]
      },
      {
        caseId: 'CASE-005',
        patient: 'مريض 5 (نموذج تجريبي)',
        phone: '01044000005',
        visitDate: '2026-12-26',
        diagnosis: 'ورم مختلط بالفص السطحي للغدة النكافية اليمنى',
        medicalHistory: 'مريض 49 عاماً — مدخن سابق، ضغط دم مضبوط بالعلاج. تورم غير مؤلم أسفل الأذن اليمنى منذ 8 أشهر، حركة عصب الوجه سليمة 100%. أشعة الرنين تؤكد وجود Pleomorphic Adenoma.',
        specialty: 'الرأس والرقبة',
        procedure: 'جراحات أورام الغدة النكافية',
        hospital: 'مستشفى الصفا التخصصي (نموذج تجريبي)',
        date: '2027-01-02',
        time: '12:00',
        anesthesia: 'كلي',
        status: 'مؤكد',
        surgeonFee: 29000,
        hospitalEst: 21000,
        paid: 10000,
        notes: 'استئصال الفص السطحي مع الحفاظ الكامل على العصب السابع.',
        radiology: [
          { title: 'سونار ورنين على الغدة النكافية والرقبة', date: '2026-12-24', src: 'assets/samples/rad-neck-us.svg', note: 'ورم محدد الحواف بالفص السطحي للغدة النكافية 2.8 سم' }
        ],
        prescriptions: [
          { title: 'روشتة التحضير قبل العملية', date: '2026-12-26', src: 'assets/samples/rx-preop.svg', note: 'ضبط الضغط + التحاليل الأساسية قبل التخدير' }
        ]
      },
      {
        caseId: 'CASE-006',
        patient: 'مريض 6 (نموذج تجريبي)',
        phone: '01155000006',
        visitDate: '2026-12-27',
        diagnosis: 'ورم مبكر بالجانب الأيمن للسان (T1N0M0)',
        medicalHistory: 'مريض 54 عاماً — سكر من النوع الثاني مضبوط (HbA1c 6.7%). قرحة بالجانب الأيمن للسان لم تلتئم منذ 4 أشهر. الخزعة أظهرت Squamous Cell Carcinoma مبكر بدون تضخم بالغدد الليمفاوية بالرنين.',
        specialty: 'الرأس والرقبة',
        procedure: 'جراحات أورام اللسان',
        hospital: 'مستشفى وادي النيل (نموذج تجريبي)',
        date: '2027-01-04',
        time: '10:30',
        anesthesia: 'كلي',
        status: 'قيد التجهيز',
        surgeonFee: 38000,
        hospitalEst: 28000,
        paid: 10000,
        notes: 'تنسيق Frozen Section داخل العمليات لضمان حدود أمان كاملة.',
        radiology: [
          { title: 'رنين مغناطيسي بالصبغة على اللسان والرقبة', date: '2026-12-25', src: 'assets/samples/rad-mri-pelvis.svg', note: 'آفة سطحية 1.7 سم بالجانب الأيمن للسان دون غزو عميق' }
        ],
        prescriptions: [
          { title: 'روشتة تحضير ما قبل الجراحة', date: '2026-12-27', src: 'assets/samples/rx-preop.svg', note: 'غسول مطهر للفم + تحاليل التخدير وضبط السكر' }
        ]
      },
      {
        caseId: 'CASE-007',
        patient: 'مريض 7 (نموذج تجريبي)',
        phone: '01266000007',
        visitDate: '2026-12-28',
        diagnosis: 'ورم مركب بالمبيض الأيمن (7 سم) لتقييم جراحي شامل',
        medicalHistory: 'سيدة 58 عاماً — بعد انقطاع الطمث بـ 6 سنوات. شعور بامتلاء أسفل البطن منذ شهرين. الرنين المغناطيسي أظهر كتلة مركبة بالمبيض الأيمن مع دلالة CA-125 = 84 ولا توجد بؤر ثانوية بالبطن.',
        specialty: 'أورام نسائية',
        procedure: 'جراحات أورام نسائية',
        hospital: 'مستشفى كليوباترا (نموذج تجريبي)',
        date: '2027-01-05',
        time: '09:00',
        anesthesia: 'كلي',
        status: 'قيد التجهيز',
        surgeonFee: 40000,
        hospitalEst: 34000,
        paid: 15000,
        notes: 'تجهيز كيسي دم احتياطي وموافقة التأمين الطبي.',
        radiology: [
          { title: 'رنين مغناطيسي بالصبغة على الحوض', date: '2026-12-26', src: 'assets/samples/rad-mri-pelvis.svg', note: 'كتلة مركبة 7 سم بالمبيض الأيمن — لا يوجد استسقاء بالبطن' }
        ],
        prescriptions: [
          { title: 'روشتة التحضير وتفريغ الأمعاء', date: '2026-12-28', src: 'assets/samples/rx-preop.svg', note: 'تحاليل سيولة ودلالات أورام + تحضير ما قبل الجراحة' }
        ]
      },
      {
        caseId: 'CASE-008',
        patient: 'مريض 8 (نموذج تجريبي)',
        phone: '01077000008',
        visitDate: '2026-12-29',
        diagnosis: 'ورم بالقولون الصاعد — استئصال بالمنظار الجراحي',
        medicalHistory: 'مريض 61 عاماً — يعاني من أنيميا مزمنة (Hb 9.8) وفقدان وزن 5 كجم خلال 3 أشهر. منظار القولون والعينة أثبتا Adenocarcinoma بالقولون الصاعد، والأشعة المقطعية للصدر والبطن خالية من أي انتشار.',
        specialty: 'الجهاز الهضمي والكلى',
        procedure: 'جراحات أورام الجهاز الهضمي',
        hospital: 'مستشفى دار الفؤاد (نموذج تجريبي)',
        date: '2027-01-07',
        time: '08:30',
        anesthesia: 'كلي',
        status: 'قيد التجهيز',
        surgeonFee: 48000,
        hospitalEst: 42000,
        paid: 12000,
        notes: 'بروتوكول تحضير القولون + حجز سرير رعاية متوسطة لليلة الأولى.',
        radiology: [
          { title: 'أشعة مقطعية بالصبغة على البطن والحوض والصدر', date: '2026-12-27', src: 'assets/samples/rad-ct-abdomen.svg', note: 'سماكة موضعية بجدار القولون الصاعد — الكبد والرئتان سليمتان' }
        ],
        prescriptions: [
          { title: 'روشتة تصحيح الأنيميا وتحضير القولون', date: '2026-12-29', src: 'assets/samples/rx-preop.svg', note: 'حديد وريدي قبل الجراحة + تحضير القولون قبل العملية بـ 24 ساعة' }
        ]
      },
      {
        caseId: 'CASE-009',
        patient: 'مريض 9 (نموذج تجريبي)',
        phone: '01588000009',
        visitDate: '2026-12-30',
        diagnosis: 'ورم موضعي بالقطب العلوي للكلية اليسرى (3.4 سم)',
        medicalHistory: 'مريض 52 عاماً — اكتُشفت الكتلة بالصدفة أثناء سونار روتيني على البطن. وظائف الكلى طبيعية (Creatinine 0.9). مرشح للاستئصال الجزئي للورم مع الحفاظ على الكلية (Partial Nephrectomy).',
        specialty: 'الجهاز الهضمي والكلى',
        procedure: 'جراحات أورام الكلى',
        hospital: 'مستشفى السلام الدولي (نموذج تجريبي)',
        date: '2027-01-09',
        time: '10:00',
        anesthesia: 'كلي',
        status: 'قيد التجهيز',
        surgeonFee: 45000,
        hospitalEst: 38000,
        paid: 10000,
        notes: 'مراجعة شرايين الكلية ثلاثية الأبعاد قبل الاستئصال الجزئي.',
        radiology: [
          { title: 'أشعة مقطعية ثلاثية المراحل على المسالك والكلى', date: '2026-12-28', src: 'assets/samples/rad-ct-abdomen.svg', note: 'كتلة محددة 3.4 سم بالقطب العلوي للكلية اليسرى — Renal Vein سليم' }
        ],
        prescriptions: [
          { title: 'روشتة التحضير وتقييم وظائف الكلى', date: '2026-12-30', src: 'assets/samples/rx-preop.svg', note: 'وظائف كلى + شوارد الدم + تقييم قلب وتخدير' }
        ]
      },
      {
        caseId: 'CASE-010',
        patient: 'مريض 10 (نموذج تجريبي)',
        phone: '01099000010',
        visitDate: '2026-12-31',
        diagnosis: 'كتلة حميدة متكررة بالثدي الأيسر — استئصال تجميلي تحفظي',
        medicalHistory: 'سيدة 33 عاماً — تاريخ عائلي من الدرجة الثانية، تعاني من ورم ليفي غدي كبير (Giant Fibroadenoma 4.2 سم) يسبب ألماً وشكلاً غير متناسق. خطة الجراحة: استئصال من خلال جرح تجميلي مخفي حول الهالة.',
        specialty: 'أورام الثدي',
        procedure: 'جراحات أورام الثدي التجميلية',
        hospital: 'المستشفى السعودي الألماني (نموذج تجريبي)',
        date: '2027-01-11',
        time: '13:00',
        anesthesia: 'كلي',
        status: 'مؤكد',
        surgeonFee: 22000,
        hospitalEst: 16000,
        paid: 22000,
        notes: 'جراحة يوم واحد (Day Case) — خروج في نفس اليوم مساءً.',
        radiology: [
          { title: 'سونار ثدي عالي الدقة', date: '2026-12-28', src: 'assets/samples/rad-mammogram.svg', note: 'ورم ليفي غدي محدد الحواف 4.2 سم بالثدي الأيسر — BI-RADS 3' }
        ],
        prescriptions: [
          { title: 'روشتة المتابعة الدورية والوقاية', date: '2026-12-31', src: 'assets/samples/rx-followup.svg', note: 'فيتامين د + سونار متابعة بعد 6 أشهر' }
        ]
      }
    ],
    checklists: [
      { caseId: 'CASE-001', patient: 'مريض 1 (نموذج تجريبي)', date: '2026-12-24', labs: 'تم', imaging: 'تم', anesthesia: 'تم', bloodIcu: 'غير مطلوب', insurance: 'تم', followUpDate: '2026-12-31' },
      { caseId: 'CASE-002', patient: 'مريض 2 (نموذج تجريبي)', date: '2026-12-26', labs: 'تم', imaging: 'تم', anesthesia: 'تم', bloodIcu: 'غير مطلوب', insurance: 'تم', followUpDate: '2027-01-02' },
      { caseId: 'CASE-003', patient: 'مريض 3 (نموذج تجريبي)', date: '2026-12-30', labs: 'تم', imaging: 'تم', anesthesia: 'تم', bloodIcu: 'غير مطلوب', insurance: 'تم', followUpDate: '2027-01-06' },
      { caseId: 'CASE-004', patient: 'مريض 4 (نموذج تجريبي)', date: '2026-12-29', labs: 'تم', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'غير مطلوب', insurance: 'تم', followUpDate: '2027-01-05' },
      { caseId: 'CASE-005', patient: 'مريض 5 (نموذج تجريبي)', date: '2027-01-02', labs: 'تم', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'غير مطلوب', insurance: 'غير مطلوب', followUpDate: '2027-01-09' },
      { caseId: 'CASE-006', patient: 'مريض 6 (نموذج تجريبي)', date: '2027-01-04', labs: 'تم', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'ناقص', insurance: 'تم', followUpDate: '2027-01-12' },
      { caseId: 'CASE-007', patient: 'مريض 7 (نموذج تجريبي)', date: '2027-01-05', labs: 'تم', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'ناقص', insurance: 'ناقص', followUpDate: '2027-01-13' },
      { caseId: 'CASE-008', patient: 'مريض 8 (نموذج تجريبي)', date: '2027-01-07', labs: 'ناقص', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'ناقص', insurance: 'تم', followUpDate: '2027-01-15' },
      { caseId: 'CASE-009', patient: 'مريض 9 (نموذج تجريبي)', date: '2027-01-09', labs: 'تم', imaging: 'تم', anesthesia: 'ناقص', bloodIcu: 'ناقص', insurance: 'غير مطلوب', followUpDate: '2027-01-16' },
      { caseId: 'CASE-010', patient: 'مريض 10 (نموذج تجريبي)', date: '2027-01-11', labs: 'تم', imaging: 'تم', anesthesia: 'تم', bloodIcu: 'غير مطلوب', insurance: 'تم', followUpDate: '2027-01-18' }
    ],
    priceLists: {},
    revenues: [
      { id: 'REV-001', date: '2026-12-28', branch: 'عيادة مدينة نصر', desc: 'حصيلة 9 كشوفات واستشارات (يوم الأحد)', amount: 4500, collectMethod: 'كاش', handoverStatus: 'تم التسليم', handoverMethod: 'تحويل إنستاباي للدكتور', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'إيصال تحويل إنستاباي — عيادة مدينة نصر' },
      { id: 'REV-002', date: '2026-12-28', branch: 'استشارة أونلاين', desc: 'استشارتان مرئيتان (30 دقيقة)', amount: 5000, collectMethod: 'إنستاباي (InstaPay)', handoverStatus: 'تم التسليم', handoverMethod: 'تحويل إنستاباي للدكتور', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'إشعار إنستاباي مباشر لحساب الدكتور' },
      { id: 'REV-003', date: '2026-12-26', branch: 'عيادة الدقي', desc: 'حصيلة 7 كشوفات (يوم السبت)', amount: 3500, collectMethod: 'فيزا / ماكينة POS', handoverStatus: 'تم التسليم', handoverMethod: 'تحويل بنكي لحساب الدكتور', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'كشف تسوية ماكينة POS وتحويل بنكي' },
      { id: 'REV-004', date: '2026-12-26', branch: 'عمليات المستشفيات', desc: 'تحصيل أتعاب عملية مريض 2 — دار الفؤاد (نموذج)', amount: 30000, collectMethod: 'تحويل بنكي', handoverStatus: 'تم التسليم', handoverMethod: 'تحويل بنكي لحساب الدكتور', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'إشعار تحويل أتعاب جراحية' },
      { id: 'REV-005', date: '2026-12-24', branch: 'عمليات المستشفيات', desc: 'تحصيل أتعاب عملية مريض 1 — كليوباترا (نموذج)', amount: 28000, collectMethod: 'تحويل بنكي', handoverStatus: 'تم التسليم', handoverMethod: 'تحويل بنكي لحساب الدكتور', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'إشعار تحويل بنكي — مستشفى كليوباترا' },
      { id: 'REV-006', date: '2026-12-22', branch: 'عيادة مدينة نصر', desc: 'حصيلة 11 كشفاً (يوم الثلاثاء)', amount: 5500, collectMethod: 'كاش', handoverStatus: 'قيد التسليم', handoverMethod: 'نقدي باليد مع سند استلام', docSrc: '', docTitle: '' },
      { id: 'REV-007', date: '2026-12-15', branch: 'عيادة الدقي', desc: 'حصيلة أسبوع منتصف الشهر (14 كشفاً)', amount: 7000, collectMethod: 'كاش', handoverStatus: 'تم التسليم', handoverMethod: 'نقدي باليد مع سند استلام', docSrc: 'assets/samples/doc-handover-receipt.svg', docTitle: 'سند استلام نقدي موقع' }
    ],
    expenses: [
      { id: 'EXP-001', date: '2026-12-01', branch: 'عيادة مدينة نصر', category: 'إيجار العيادة', desc: 'إيجار شهر ديسمبر — فرع مدينة نصر (نموذج)', method: 'تحويل بنكي / إنستاباي', amount: 14000, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'إيصال إيجار عيادة مدينة نصر' },
      { id: 'EXP-002', date: '2026-12-01', branch: 'عيادة الدقي', category: 'إيجار العيادة', desc: 'حصة إيجار وخدمات — فرع الدقي (نموذج)', method: 'تحويل بنكي / إنستاباي', amount: 11000, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'إيصال إيجار عيادة الدقي' },
      { id: 'EXP-003', date: '2026-12-25', branch: 'مشترك / إدارة عامة', category: 'رواتب ومكافآت', desc: 'رواتب السكرتارية ومنسق الحجوزات لشهر ديسمبر (نموذج)', method: 'تحويل بنكي / إنستاباي', amount: 12500, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'كشف رواتب الطاقم الشهري' },
      { id: 'EXP-004', date: '2026-12-20', branch: 'عيادة مدينة نصر', category: 'كهرباء ومياه وإنترنت', desc: 'فواتير الكهرباء والإنترنت والهاتف الأرضي (نموذج)', method: 'كاش من الخزينة', amount: 2400, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'فواتير المرافق والإنترنت' },
      { id: 'EXP-005', date: '2026-12-24', branch: 'عيادة مدينة نصر', category: 'مستلزمات طبية وتعقيم', desc: 'أدوات غيار معقمة وقفازات ومستلزمات فحص (نموذج)', method: 'كاش من الخزينة', amount: 3100, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'فاتورة مستلزمات طبية وتعقيم' },
      { id: 'EXP-006', date: '2026-12-27', branch: 'مشترك / إدارة عامة', category: 'تسويق وإعلانات', desc: 'حملة توعية سوشيال ميديا ومحتوى طبي (نموذج)', method: 'فيزا / كارت', amount: 4000, docSrc: 'assets/samples/doc-expense-invoice.svg', docTitle: 'فاتورة التسويق الرقمي' }
    ]
  };

  function buildDefaultPriceListForHospital(hosp) {
    const mult = hosp.tier === 'فندقي' ? 1.15 : 1.0;
    const basePrices = {
      'OP-01': [48000, 62000, 36000, 46000, 26000, 34000],
      'OP-02': [58000, 74000, 44000, 56000, 32000, 42000],
      'OP-03': [72000, 95000, 55000, 70000, 42000, 54000],
      'OP-04': [42000, 55000, 32000, 42000, 24000, 31000],
      'OP-05': [46000, 60000, 35000, 45000, 26000, 34000],
      'OP-06': [62000, 82000, 48000, 62000, 36000, 46000],
      'OP-07': [68000, 88000, 52000, 66000, 38000, 49000],
      'OP-08': [82000, 110000, 64000, 82000, 48000, 62000],
      'OP-09': [75000, 98000, 58000, 74000, 44000, 56000]
    };
    const r = (v) => Math.round((v * mult) / 500) * 500;
    const items = {};
    DEFAULT_DB.procedures.forEach((p) => {
      const b = basePrices[p.id] || [45000, 60000, 35000, 45000, 25000, 33000];
      items[p.id] = {
        vipMin: r(b[0]), vipMax: r(b[1]),
        firstMin: r(b[2]), firstMax: r(b[3]),
        econMin: r(b[4]), econMax: r(b[5])
      };
    });
    return {
      dateFrom: '2026-12-28',
      dateTo: '2027-03-31',
      email: '',
      items
    };
  }

  let config = loadConfig();
  let db = loadDB();
  let currentUser = loadSession();
  let pendingAuth = null; // { name, role, email, otp, expiresAt, viaCloud }

  function loadConfig() {
    try { return Object.assign({}, DEFAULT_CONFIG, JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}')); }
    catch { return { ...DEFAULT_CONFIG }; }
  }
  function saveConfig() {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    updateSyncPill();
  }
  function loadDB() {
    const base = JSON.parse(JSON.stringify(DEFAULT_DB));
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (Array.isArray(saved.appointments) && saved.appointments.length) base.appointments = saved.appointments;
        if (Array.isArray(saved.procedures) && saved.procedures.length) base.procedures = saved.procedures;
        if (Array.isArray(saved.hospitals) && saved.hospitals.length) base.hospitals = saved.hospitals;
        if (Array.isArray(saved.operations) && saved.operations.length) base.operations = saved.operations;
        if (Array.isArray(saved.checklists) && saved.checklists.length) base.checklists = saved.checklists;
        if (Array.isArray(saved.users) && saved.users.length) {
          base.users = saved.users.map((u) => ({
            ...u,
            permissions: Object.assign({ applyDiscount: u.role === 'doctor' || u.role === 'admin' }, u.permissions || {})
          }));
        }
        if (saved.priceLists && typeof saved.priceLists === 'object') base.priceLists = saved.priceLists;
        if (Array.isArray(saved.revenues) && saved.revenues.length) base.revenues = saved.revenues;
        if (Array.isArray(saved.expenses) && saved.expenses.length) base.expenses = saved.expenses;
      } else {
        const prev = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v2') || 'null');
        if (prev && Array.isArray(prev.appointments)) {
          const customAppts = prev.appointments.filter((a) => !String(a.name || '').includes('حالة تجريبية'));
          if (customAppts.length) base.appointments = [...customAppts, ...base.appointments];
        }
      }
    } catch {}
    base.hospitals.forEach((h) => {
      if (!base.priceLists[h.id]) base.priceLists[h.id] = buildDefaultPriceListForHospital(h);
    });
    return base;
  }

  function calcNetFee(op) {
    const gross = Number(op.surgeonFee || 0);
    const type = op.discountType || 'none';
    const val = Math.max(0, Number(op.discountValue || 0));
    let discountAmount = 0;
    let label = '';
    if (type === 'percent' && val > 0) {
      const pct = Math.min(100, val);
      discountAmount = Math.round((gross * pct) / 100);
      label = `خصم ${pct}% (-${fmt(discountAmount)} ج.م)`;
    } else if (type === 'amount' && val > 0) {
      discountAmount = Math.min(gross, val);
      label = `خصم قيمة (-${fmt(discountAmount)} ج.م)`;
    }
    return { gross, discountAmount, net: Math.max(0, gross - discountAmount), label };
  }
  function saveDB(pushCloud = true) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    renderAll();
    if (pushCloud && config.sheetApiUrl) pushToSheet();
    if (pushCloud && window.ClinicCloud && typeof window.ClinicCloud.pushClinicDashboardToCloud === 'function') {
      window.ClinicCloud.pushClinicDashboardToCloud(db, typeof siteConfigState !== 'undefined' ? siteConfigState : null).catch(() => {});
    }
  }
  function loadSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (s && s.email) return s;
    } catch {}
    return null;
  }

  const fmt = (n) => Number(n || 0).toLocaleString('ar-EG');
  const hasPerm = (perm) => Boolean(currentUser && currentUser.permissions && currentUser.permissions[perm]);

  // =========================================================================
  // Email OTP Login Flow
  // =========================================================================
  const lockScreen = document.getElementById('lockScreen');
  const otpRequestForm = document.getElementById('otpRequestForm');
  const otpVerifyForm = document.getElementById('otpVerifyForm');
  const otpStatusBox = document.getElementById('otpStatusBox');
  const otpCodeInput = document.getElementById('otpCodeInput');
  const loginError = document.getElementById('loginError');
  const stepPill1 = document.getElementById('stepPill1');
  const stepPill2 = document.getElementById('stepPill2');

  function showAuthError(msg) {
    loginError.textContent = msg;
    loginError.style.display = msg ? 'block' : 'none';
  }

  async function requestOtp(name, role, email) {
    showAuthError('');
    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing && !existing.active) {
      showAuthError('هذا الحساب موقوف حالياً — يرجى مراجعة مدير النظام.');
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    let viaCloud = false;

    if (config.sheetApiUrl) {
      try {
        document.getElementById('sendOtpBtn').textContent = 'جاري إرسال رمز OTP إلى بريدك...';
        await fetch(config.sheetApiUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'sendOtp', email: normalizedEmail, name, role: ROLE_LABELS[role] || role, otp: code })
        });
        viaCloud = true;
      } catch (err) {
        console.warn('Cloud OTP fallback to local:', err);
      } finally {
        document.getElementById('sendOtpBtn').textContent = 'إرسال رمز التحقق (OTP) إلى الإيميل';
      }
    }

    pendingAuth = {
      name: name.trim(),
      role: existing ? existing.role : role,
      email: normalizedEmail,
      otp: code,
      expiresAt: Date.now() + 10 * 60 * 1000,
      viaCloud
    };

    otpRequestForm.style.display = 'none';
    otpVerifyForm.style.display = 'grid';
    stepPill1.classList.remove('active');
    stepPill2.classList.add('active');
    otpCodeInput.value = '';
    otpCodeInput.focus();

    if (viaCloud) {
      otpStatusBox.className = 'otp-notice success';
      otpStatusBox.innerHTML = `✓ تم إرسال رمز التحقق (OTP) إلى <strong>${normalizedEmail}</strong> عبر Google Apps Script.<br>افحص البريد الوارد (أو الرسائل غير المرغوب فيها) وأدخل الرمز خلال 10 دقائق.`;
    } else {
      otpStatusBox.className = 'otp-notice';
      otpStatusBox.innerHTML = `<strong>وضع التجربة المحلي (قبل ربط Google Sheet):</strong><br>رمز التحقق المؤقت لبريدك (<strong>${normalizedEmail}</strong>) هو: <strong style="font-size:1.1rem; letter-spacing:3px; color:#0B203B;">${code}</strong><br><span style="font-size:0.78rem;">بعد ربط Google Sheet Apps Script سيتم إرسال الرمز تلقائياً إلى الإيميل الحقيقي.</span>`;
    }
  }

  document.getElementById('googleStaffSignInBtn')?.addEventListener('click', async () => {
    showAuthError('');
    if (!window.ClinicCloud) {
      showAuthError('جارٍ تهيئة الاتصال السحابي... يُرجى المحاولة بعد ثانية.');
      return;
    }
    try {
      const user = await window.ClinicCloud.signInWithGoogle();
      if (!user) return;
      const staff = await window.ClinicCloud.verifyStaffRole(user);
      if (!staff) {
        await window.ClinicCloud.signOutGoogle();
        showAuthError(`الحساب (${user.email}) غير مضاف ضمن طاقم العيادة المعتمد. يُرجى إضافته من إدارة العيادة أولاً.`);
        return;
      }
      await window.ClinicCloud.syncClinicDashboardFromCloud();
      db = loadDB();
      currentUser = {
        name: staff.name || user.displayName || user.email,
        email: staff.email,
        role: staff.role,
        permissions: ROLE_PRESETS[staff.role] || ROLE_PRESETS.secretary,
        verifiedAt: new Date().toISOString()
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      enterDashboard();
    } catch (err) {
      showAuthError('تعذّر إتمام تسجيل الدخول بحساب جوجل. يُرجى المحاولة من نافذة المتصفح مباشرة.');
    }
  });

  document.querySelectorAll('.js-fill-staff').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nEl = document.getElementById('loginName');
      const eEl = document.getElementById('loginEmail');
      if (nEl) nEl.value = btn.dataset.name || '';
      if (eEl) eEl.value = btn.dataset.email || '';
      showAuthError('');
    });
  });

  otpRequestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('loginName').value.trim();
    const email = document.getElementById('loginEmail').value.trim();
    if (!email) { showAuthError('يُرجى إدخال البريد الإلكتروني المسجّل لدى إدارة العيادة.'); return; }
    const registered = db.users.find((u) => String(u.email || '').trim().toLowerCase() === email.toLowerCase());
    if (!registered) {
      showAuthError('هذا البريد الإلكتروني غير مسجّل ضمن طاقم العيادة. يُرجى طلب إضافة حسابك وتحديد صلاحياتك من إدارة العيادة (أو استخدام أحد حسابات وضع التجربة للاختبار).');
      return;
    }
    const finalName = nameInput || registered.name || 'مستخدم العيادة';
    requestOtp(finalName, registered.role, registered.email);
  });

  document.getElementById('resendOtpBtn').addEventListener('click', () => {
    if (!pendingAuth) return;
    requestOtp(pendingAuth.name, pendingAuth.role, pendingAuth.email);
  });

  document.getElementById('backToStep1Btn').addEventListener('click', () => {
    otpVerifyForm.style.display = 'none';
    otpRequestForm.style.display = 'grid';
    stepPill2.classList.remove('active');
    stepPill1.classList.add('active');
    showAuthError('');
  });

  otpVerifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingAuth) return;
    const entered = otpCodeInput.value.trim();
    if (Date.now() > pendingAuth.expiresAt) {
      showAuthError('انتهت صلاحية الرمز — اضغط «إعادة إرسال الرمز».');
      return;
    }
    if (entered !== pendingAuth.otp) {
      showAuthError('رمز التحقق غير صحيح — تأكد من الأرقام الـ 6.');
      return;
    }

    // Find or register user with default permissions for their selected role
    let userRec = db.users.find((u) => u.email.toLowerCase() === pendingAuth.email);
    if (!userRec) {
      userRec = {
        id: `USR-${String(db.users.length + 1).padStart(3, '0')}`,
        name: pendingAuth.name,
        role: pendingAuth.role,
        email: pendingAuth.email,
        active: true,
        verified: true,
        permissions: { ...(ROLE_PRESETS[pendingAuth.role] || ROLE_PRESETS.secretary) }
      };
      db.users.push(userRec);
      saveDB();
    } else {
      userRec.verified = true;
      if (pendingAuth.name) userRec.name = pendingAuth.name;
      saveDB(false);
    }

    currentUser = userRec;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    pendingAuth = null;
    showAuthError('');
    enterDashboard();
  });

  function enterDashboard() {
    if (!currentUser) return;
    // Sync current user's live permissions from db.users
    const fresh = db.users.find((u) => u.email.toLowerCase() === currentUser.email.toLowerCase());
    if (fresh) currentUser = fresh;

    lockScreen.classList.add('hidden');
    document.getElementById('roleLabel').textContent = `${currentUser.name} • ${ROLE_LABELS[currentUser.role] || currentUser.role}`;
    applyPermissions();
    renderAll();
    if (config.sheetApiUrl) pullFromSheet();
  }

  document.getElementById('logoutBtn').addEventListener('click', () => {
    currentUser = null;
    sessionStorage.removeItem(SESSION_KEY);
    otpVerifyForm.style.display = 'none';
    otpRequestForm.style.display = 'grid';
    stepPill2.classList.remove('active');
    stepPill1.classList.add('active');
    lockScreen.classList.remove('hidden');
  });

  // =========================================================================
  // Granular Role & Permission Enforcement
  // =========================================================================
  function applyPermissions() {
    if (!currentUser) return;
    const navButtons = Array.from(document.querySelectorAll('#sideNav button'));
    let firstAllowedTab = null;

    navButtons.forEach((btn) => {
      const perm = btn.dataset.perm;
      const allowed = !perm || hasPerm(perm);
      btn.parentElement.style.display = allowed ? '' : 'none';
      if (allowed && !firstAllowedTab) firstAllowedTab = btn;
    });

    // If active tab is not allowed, switch to first allowed tab
    const activeBtn = document.querySelector('#sideNav button.active');
    if (activeBtn && activeBtn.parentElement.style.display === 'none' && firstAllowedTab) {
      firstAllowedTab.click();
    }

    document.querySelectorAll('.doctor-only').forEach((el) => {
      el.style.display = hasPerm('viewFinancials') ? '' : 'none';
    });
    document.querySelectorAll('.discount-only').forEach((el) => {
      el.style.display = hasPerm('applyDiscount') ? '' : 'none';
    });
    const exportBtn = document.getElementById('exportCsvBtn');
    if (exportBtn) exportBtn.style.display = hasPerm('viewFinancials') ? '' : 'none';
    const quickAdd = document.getElementById('quickAddOpBtn');
    if (quickAdd) quickAdd.style.display = hasPerm('manageOperations') ? '' : 'none';
  }

  // Sidebar Navigation
  const TAB_TITLES = {
    overview: 'لوحة التحكم والمؤشرات المالية',
    appointments: 'حجوزات الموقع والكشوفات',
    operations: 'العمليات والملف الطبي والمالية',
    checklist: 'تجهيزات ما قبل العملية والمتابعة',
    procedures: 'دليل العمليات الجراحية وتعليمات المرضى',
    hospitals: 'دليل المستشفيات المتعاقد معها',
    pricelists: 'قوائم الأسعار التقديرية للعمليات حسب المستشفى',
    finance: 'المالية — دخل العيادات وتسليم العوائد والمصروفات',
    analytics: 'تحليلات واستخدام الموقع (الأجهزة والدول ومدة البقاء)',
    siteconfig: 'اعتماد البيانات الرسمية للموقع (التحويل من مؤقت إلى مؤكد)',
    users: 'المستخدمون ومصفوفة الصلاحيات',
    guide: 'دليل استخدام الموقع ولوحة الإدارة'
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

  document.getElementById('mobileMenuBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.getElementById('closeSidebarBtn')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });
  document.querySelector('.main-area')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });

  // =========================================================================
  // Render All Views
  // =========================================================================
  function renderAll() {
    renderKPIsAndAlerts();
    renderSpecialtySummary();
    renderAppointments();
    renderOperations();
    renderChecklist();
    renderProcedures();
    renderHospitals();
    renderPriceLists();
    renderFinance();
    renderAnalytics();
    renderSiteConfig();
    renderPatientPortalAdmin();
    renderUsersMatrix();
    updateBadges();
    applyPermissions();
    updateSyncPill();
  }

  function updateBadges() {
    document.getElementById('badgeAppts').textContent = db.appointments.filter((a) => a.status === 'جديد').length;
    document.getElementById('badgeOps').textContent = db.operations.filter((o) => o.status === 'مؤكد' || o.status === 'قيد التجهيز').length;
    const incompleteChecks = db.checklists.filter((c) => [c.labs, c.imaging, c.anesthesia, c.bloodIcu, c.insurance].includes('ناقص')).length;
    document.getElementById('badgeCheck').textContent = incompleteChecks;
    const badgePortalEl = document.getElementById('badgePortal');
    if (badgePortalEl) {
      try {
        const pList = JSON.parse(localStorage.getItem('dr_hegazy_patient_portal_v1') || '[]') || [];
        badgePortalEl.textContent = pList.filter((p) => p.status === 'قيد انتظار موافقة الإدارة').length;
      } catch { badgePortalEl.textContent = '0'; }
    }
    document.getElementById('badgeUsers').textContent = db.users.length;
  }

  function renderKPIsAndAlerts() {
    const activeOps = db.operations.filter((o) => o.status !== 'ملغى');
    const confirmedOps = db.operations.filter((o) => o.status === 'مؤكد').length;
    const doneOps = db.operations.filter((o) => o.status === 'تمت').length;
    const totalFee = activeOps.reduce((s, o) => s + calcNetFee(o).net, 0);
    const totalPaid = activeOps.reduce((s, o) => s + Number(o.paid || 0), 0);
    const totalRem = activeOps.reduce((s, o) => s + Math.max(0, calcNetFee(o).net - Number(o.paid || 0)), 0);
    const newAppts = db.appointments.filter((a) => a.status === 'جديد').length;
    const showFin = hasPerm('viewFinancials');

    const kpis = [
      { label: 'حجوزات جديدة بالموقع', val: newAppts, cls: 'teal' },
      { label: 'عمليات مؤكدة قادمة', val: confirmedOps, cls: '' },
      { label: 'عمليات مكتملة (تمت)', val: doneOps, cls: 'teal' },
      ...(showFin ? [
        { label: 'صافي أتعاب الجراح (ج.م)', val: fmt(totalFee), cls: 'gold' },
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

    const alerts = [];
    if (newAppts > 0) alerts.push({ type: 'warn', text: `يوجد <strong>${newAppts}</strong> حجز جديد وارد من الموقع بانتظار التأكيد.` });
    db.checklists.forEach((c) => {
      const missing = [];
      if (c.labs === 'ناقص') missing.push('التحاليل');
      if (c.imaging === 'ناقص') missing.push('الأشعة');
      if (c.anesthesia === 'ناقص') missing.push('كشف التخدير');
      if (c.bloodIcu === 'ناقص') missing.push('الدم/الرعاية');
      if (c.insurance === 'ناقص') missing.push('التأمين');
      if (missing.length) alerts.push({ type: 'warn', text: `حالة <strong>${c.patient}</strong> (${c.caseId}) — ينقصها: ${missing.join('، ')}.` });
    });
    if (showFin && totalRem > 0) alerts.push({ type: 'warn', text: `إجمالي المتبقي للتحصيل من الحالات النشطة: <strong>${fmt(totalRem)} ج.م</strong>.` });
    if (!alerts.length) alerts.push({ type: 'ok', text: 'كل الحالات والتجهيزات مكتملة ومحدثة — لا توجد تنبيهات معلّقة.' });

    document.getElementById('smartAlerts').innerHTML = alerts.map((a) => `
      <div class="alert-chip ${a.type}"><span>${a.type === 'ok' ? '✅' : '⚠️'}</span><div>${a.text}</div></div>
    `).join('');
  }

  function renderSpecialtySummary() {
    const showFin = hasPerm('viewFinancials');
    const specs = ['أورام الثدي', 'الرأس والرقبة', 'أورام نسائية', 'الجهاز الهضمي والكلى', 'أخرى'];
    document.getElementById('specialtySummaryBody').innerHTML = specs.map((sp) => {
      const pCount = db.procedures.filter((p) => p.specialty === sp).length;
      const ops = db.operations.filter((o) => o.specialty === sp && o.status !== 'ملغى');
      const fee = ops.reduce((s, o) => s + calcNetFee(o).net, 0);
      const paid = ops.reduce((s, o) => s + Number(o.paid || 0), 0);
      return `<tr>
        <td><strong>${sp}</strong></td>
        <td>${pCount}</td>
        <td>${ops.length}</td>
        <td>${showFin ? fmt(fee) : '—'}</td>
        <td>${showFin ? fmt(paid) : '—'}</td>
        <td>${showFin ? fmt(Math.max(0, fee - paid)) : '—'}</td>
      </tr>`;
    }).join('');
  }

  function renderAppointments() {
    const filter = document.getElementById('apptStatusFilter').value;
    const q = (document.getElementById('apptSearch')?.value || '').trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    const list = db.appointments.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!q) return true;
      const hay = `${a.id || ''} ${a.caseId || ''} ${a.name || ''} ${a.phone || ''} ${a.branch || ''} ${a.specialty || ''}`.toLowerCase();
      const phoneDigits = String(a.phone || '').replace(/\D/g, '');
      return hay.includes(q) || (qDigits.length >= 3 && phoneDigits.includes(qDigits));
    });
    const body = document.getElementById('appointmentsBody');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--ink-500); padding:28px;">لا توجد حجوزات مطابقة للبحث حالياً</td></tr>';
      return;
    }
    const allPreReports = (() => {
      try { return JSON.parse(localStorage.getItem('dr_hegazy_patient_reports_v1') || '[]') || []; } catch { return []; }
    })();
  function buildPatientConfirmationWaUrl(a) {
    const waMsg = encodeURIComponent(
      `✅ تأكيد إتمام الحجز — عيادة د. أحمد حجازي (استشاري ومدرس جراحة الأورام)\n` +
      `• رقم الحجز: ${a.id}\n` +
      `• الاسم: ${a.name}\n` +
      `• الفرع: ${a.branch}\n` +
      (a.address ? `• العنوان: ${a.address}\n` : '') +
      (a.maps ? `• الموقع على خرائط جوجل: ${a.maps}\n` : '') +
      `• الموعد والتوقيت المتوقع: ${a.preferredDate || 'أقرب موعد متاح'}\n` +
      `• قيمة الكشف: ${a.fee || '500 ج.م (تشمل استشارة مجانية خلال 10 أيام)'}\n` +
      `• متوسط الانتظار: ${a.wait || '15–20 دقيقة'}\n\n` +
      `📋 المطلوب إحضاره عند الوصول للعيادة:\n` +
      `1) جميع الأشعة السابقة (الأفلام والـ CD)\n` +
      `2) تقرير الباثولوجي إن وُجد\n` +
      `3) أحدث تحاليل دم وقائمة الأدوية الحالية\n` +
      `4) الحضور قبل الموعد بـ 15 دقيقة`
    );
    return `https://wa.me/${cleanPhone(a.phone)}?text=${waMsg}`;
  }

    body.innerHTML = list.map((a) => {
      const idx = db.appointments.indexOf(a);
      const apptReports = allPreReports.filter((r) => String(r.bookingRef || '').toUpperCase() === String(a.id || '').toUpperCase());
      const hasDelReq = apptReports.some((r) => r.deleteRequested);
      const compLine = a.companionName || a.companionPhone
        ? `<div style="font-size:0.75rem; color:var(--teal-700); margin-top:2px;">المرافق: ${a.companionName || '—'}${a.companionPhone ? ' · ' + a.companionPhone : ''}</div>`
        : '';
      return `<tr>
        <td><strong>${a.id}</strong><div style="font-size:0.76rem; color:var(--ink-500);">${a.preferredDate || a.createdAt || '—'}</div></td>
        <td><strong>${a.name}</strong>${compLine}<div style="font-size:0.78rem; color:var(--ink-500);">${a.notes || ''}</div></td>
        <td>${a.phone}</td>
        <td>${a.branch}</td>
        <td>${a.specialty}</td>
        <td>
          <select class="input-sm js-appt-status" data-idx="${idx}">
            ${['جديد', 'قيد المراجعة', 'مؤكد', 'تم اقتراح تعديل', 'قائمة انتظار / تعذر حالياً', 'تم الكشف', 'ملغى'].map((s) => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-wa btn-sm js-open-appt-review" data-id="${a.id}">مراجعة والرد (واتساب)</button>
          ${apptReports.length ? `<button type="button" class="btn ${hasDelReq ? 'btn-navy' : 'btn-outline'} btn-sm js-open-pvreports" data-ref="${a.id}" data-name="${a.name}">تقارير (${apptReports.length})${hasDelReq ? ' • طلب حذف' : ''}</button>` : ''}
          ${a.caseId ? `<button type="button" class="btn btn-outline btn-sm js-open-emr" data-case="${a.caseId}">📁 الملف الطبي</button>` : ''}
          ${hasPerm('manageOperations') ? `<button type="button" class="btn btn-teal btn-sm js-convert-op" data-idx="${idx}">تحويل لعملية</button>` : ''}
        </td>
      </tr>`;
    }).join('');
  }

  function renderOperations() {
    const q = (document.getElementById('opsSearch').value || '').trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    const st = document.getElementById('opsStatusFilter').value;
    const list = db.operations.filter((o) => {
      if (st !== 'all' && o.status !== st) return false;
      if (!q) return true;
      const hay = `${o.caseId || ''} ${o.patient || ''} ${o.phone || ''} ${o.diagnosis || ''} ${o.procedure || ''} ${o.hospital || ''}`.toLowerCase();
      const phoneDigits = String(o.phone || '').replace(/\D/g, '');
      return hay.includes(q) || (qDigits.length >= 3 && phoneDigits.includes(qDigits));
    });
    const body = document.getElementById('operationsBody');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--ink-500); padding:28px;">لا توجد عمليات مطابقة للبحث</td></tr>';
      return;
    }
    body.innerHTML = list.map((o) => {
      const idx = db.operations.indexOf(o);
      const feeInfo = calcNetFee(o);
      const rem = Math.max(0, feeInfo.net - Number(o.paid || 0));
      const pillCls = o.status === 'مؤكد' ? 'pill-info' : o.status === 'تمت' ? 'pill-ok' : o.status === 'ملغى' ? 'pill-danger' : 'pill-warn';
      const proc = db.procedures.find((p) => p.name === o.procedure);
      const prepText = encodeURIComponent(
        `السلام عليكم ${o.patient}، تعليمات ما قبل عملية (${o.procedure}) مع د. أحمد حجازي يوم ${o.date || ''}:\n` +
        (proc ? `• التحاليل المطلوبة: ${proc.labs}\n• التعليمات: ${proc.instructions}` : '• يرجى الصيام 8 ساعات وإحضار كافة الأشعة والتحاليل.')
      );
      return `<tr>
        <td><strong>${o.caseId}</strong><div style="font-size:0.74rem; color:var(--ink-500);">${o.phone || ''}</div></td>
        <td><strong>${o.patient}</strong><div style="font-size:0.78rem; color:var(--ink-500);">${o.diagnosis}</div></td>
        <td>${o.procedure}<div style="font-size:0.78rem; color:var(--teal-700);">${o.hospital}</div></td>
        <td>${o.date || '—'} • ${o.time || ''}<div style="font-size:0.78rem; color:var(--ink-500);">تخدير: ${o.anesthesia}</div></td>
        <td><span class="pill ${pillCls}">${o.status}</span></td>
        <td class="doctor-only">
          <strong>${fmt(feeInfo.net)} ج.م</strong>
          ${feeInfo.discountAmount > 0 ? `<div style="font-size:0.74rem; color:var(--teal-700); font-weight:700;">${feeInfo.label}</div>` : ''}
          <div style="font-size:0.74rem; color:var(--ink-500);">المستشفى: ${fmt(o.hospitalEst)}</div>
        </td>
        <td class="doctor-only"><span style="color:var(--ok-ink); font-weight:700;">${fmt(o.paid)}</span> / <span style="color:${rem > 0 ? 'var(--danger-ink)' : 'var(--ok-ink)'}; font-weight:700;">${fmt(rem)}</span></td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-teal btn-sm js-open-emr" data-case="${o.caseId}">📁 الملف الطبي (${(o.radiology?.length || 0) + (o.prescriptions?.length || 0)})</button>
          <button type="button" class="btn btn-outline btn-sm js-edit-op" data-idx="${idx}">تعديل</button>
          <a href="https://wa.me/${cleanPhone(o.phone)}?text=${prepText}" target="_blank" class="btn btn-wa btn-sm">تعليمات واتساب</a>
        </td>
      </tr>`;
    }).join('');
  }

  function renderChecklist() {
    const body = document.getElementById('checklistBody');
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
    document.getElementById('hospitalsBody').innerHTML = db.hospitals.map((h, idx) => {
      const isActive = h.active !== false;
      return `
      <tr style="${isActive ? '' : 'opacity:0.65; background:#F8FAFC;'}">
        <td><strong>${h.id}</strong></td>
        <td><strong>${h.name}</strong></td>
        <td>${h.location}</td>
        <td><span class="pill pill-muted">${h.tier}</span></td>
        <td>
          <select class="input-sm js-hosp-active" data-idx="${idx}" style="font-weight:700; color:${isActive ? '#0F766E' : '#92400E'};">
            <option value="true" ${isActive ? 'selected' : ''}>✅ فعّال (ظاهر بالموقع)</option>
            <option value="false" ${!isActive ? 'selected' : ''}>⏸️ غير فعّال (مخفي مؤقتاً)</option>
          </select>
        </td>
        <td>${h.coordinator || '—'}</td>
        <td>${h.phone ? `<a href="https://wa.me/${cleanPhone(h.phone)}" target="_blank" class="btn btn-wa btn-sm">${h.phone}</a>` : '—'}</td>
        <td>${h.maps ? `<a href="${h.maps}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">📍 خرائط جوجل</a>` : '—'}</td>
        <td style="font-size:0.84rem;">${h.notes || ''}</td>
        <td><button type="button" class="btn btn-outline btn-sm js-edit-hosp" data-idx="${idx}">✏️ تعديل</button></td>
      </tr>
    `;
    }).join('');
  }

  function renderUsersMatrix() {
    const body = document.getElementById('usersBody');
    if (!body) return;
    body.innerHTML = db.users.map((u, idx) => {
      const initial = (u.name || 'م').trim().charAt(0);
      const isSelf = currentUser && currentUser.email.toLowerCase() === u.email.toLowerCase();
      return `<tr>
        <td>
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="user-avatar-sm">${initial}</span>
            <div>
              <strong>${u.name}</strong> ${isSelf ? '<span class="pill pill-info">أنت</span>' : ''}
              <div style="font-size:0.78rem; color:var(--ink-500); direction:ltr; text-align:right;">${u.email}</div>
            </div>
          </div>
        </td>
        <td>
          <select class="input-sm js-user-role" data-idx="${idx}">
            ${Object.entries(ROLE_LABELS).map(([k, lbl]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </td>
        <td>
          <button type="button" class="pill pill-click ${u.active ? 'pill-ok' : 'pill-danger'} js-toggle-active" data-idx="${idx}">
            ${u.active ? 'مفعّل' : 'موقوف'}
          </button>
        </td>
        ${PERM_KEYS.map((pk) => `
          <td class="perm-cell">
            <input type="checkbox" class="perm-check js-toggle-perm" data-idx="${idx}" data-perm="${pk}" ${u.permissions && u.permissions[pk] ? 'checked' : ''} />
          </td>
        `).join('')}
        <td>
          ${!isSelf ? `<button type="button" class="btn btn-danger btn-sm js-delete-user" data-idx="${idx}">حذف</button>` : '<span style="font-size:0.78rem; color:var(--ink-500);">المدير الحالي</span>'}
        </td>
      </tr>`;
    }).join('');
  }

  function cleanPhone(p) {
    const d = String(p || '').replace(/\D/g, '');
    return d.startsWith('01') ? '2' + d : d;
  }

  // Event Delegation
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('js-appt-status')) {
      const appt = db.appointments[Number(e.target.dataset.idx)];
      if (appt) {
        appt.status = e.target.value;
        saveDB();
        if (window.ClinicCloud && typeof window.ClinicCloud.updateAppointmentStatusCloud === 'function') {
          window.ClinicCloud.updateAppointmentStatusCloud(appt.id, appt.status).catch(() => {});
        }
      }
    }
    if (e.target.classList.contains('js-followup-date')) {
      db.checklists[Number(e.target.dataset.idx)].followUpDate = e.target.value;
      saveDB();
    }
    if (e.target.classList.contains('js-toggle-perm')) {
      const idx = Number(e.target.dataset.idx);
      const perm = e.target.dataset.perm;
      db.users[idx].permissions[perm] = e.target.checked;
      if (currentUser && db.users[idx].email.toLowerCase() === currentUser.email.toLowerCase()) {
        currentUser = db.users[idx];
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      }
      saveDB();
    }
    if (e.target.classList.contains('js-user-role')) {
      const idx = Number(e.target.dataset.idx);
      const newRole = e.target.value;
      db.users[idx].role = newRole;
      db.users[idx].permissions = { ...(ROLE_PRESETS[newRole] || ROLE_PRESETS.secretary) };
      saveDB();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-cycle-check')) {
      const idx = Number(e.target.dataset.idx);
      const field = e.target.dataset.field;
      const order = ['ناقص', 'تم', 'غير مطلوب'];
      db.checklists[idx][field] = order[(order.indexOf(db.checklists[idx][field] || 'ناقص') + 1) % order.length];
      saveDB();
    }
    if (e.target.classList.contains('js-toggle-active')) {
      const idx = Number(e.target.dataset.idx);
      db.users[idx].active = !db.users[idx].active;
      saveDB();
    }
    if (e.target.classList.contains('js-delete-user')) {
      const idx = Number(e.target.dataset.idx);
      if (confirm(`هل تريد حذف المستخدم (${db.users[idx].name})؟`)) {
        db.users.splice(idx, 1);
        saveDB();
      }
    }
    if (e.target.classList.contains('js-open-emr')) openPatientFile(e.target.dataset.case);
    if (e.target.classList.contains('js-open-pvreports')) {
      openPreVisitReportsModal(e.target.dataset.ref, e.target.dataset.name);
    }
    if (e.target.classList.contains('js-pv-approve-del')) {
      const id = e.target.dataset.id;
      const ref = e.target.dataset.ref;
      const name = e.target.dataset.name;
      try {
        const list = JSON.parse(localStorage.getItem('dr_hegazy_patient_reports_v1') || '[]') || [];
        const updated = list.filter((r) => r.id !== id);
        localStorage.setItem('dr_hegazy_patient_reports_v1', JSON.stringify(updated));
        renderAppointments();
        openPreVisitReportsModal(ref, name);
      } catch {}
    }
    if (e.target.classList.contains('js-pv-reject-del')) {
      const id = e.target.dataset.id;
      const ref = e.target.dataset.ref;
      const name = e.target.dataset.name;
      try {
        const list = JSON.parse(localStorage.getItem('dr_hegazy_patient_reports_v1') || '[]') || [];
        const target = list.find((r) => r.id === id);
        if (target) target.deleteRequested = false;
        localStorage.setItem('dr_hegazy_patient_reports_v1', JSON.stringify(list));
        renderAppointments();
        openPreVisitReportsModal(ref, name);
      } catch {}
    }
    const mediaCard = e.target.closest('.emr-media-card');
    if (mediaCard) {
      document.getElementById('lightboxTitle').textContent = mediaCard.dataset.title || 'معاينة المرفق الطبي';
      document.getElementById('lightboxImg').src = mediaCard.dataset.src || '';
      document.getElementById('lightboxCaption').textContent = mediaCard.dataset.note || '';
      document.getElementById('mediaLightbox').classList.add('open');
    }
    if (e.target.classList.contains('js-edit-op')) openOpModal(Number(e.target.dataset.idx));
    if (e.target.classList.contains('js-convert-op')) {
      const a = db.appointments[Number(e.target.dataset.idx)];
      openOpModal(-1, { patient: a.name, phone: a.phone, diagnosis: a.notes || a.specialty, notes: `محوّل من حجز ${a.branch}` });
    }
    if (e.target.dataset.close) document.getElementById(e.target.dataset.close)?.classList.remove('open');
  });

  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('js-pv-status')) {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      try {
        const list = JSON.parse(localStorage.getItem('dr_hegazy_patient_reports_v1') || '[]') || [];
        const target = list.find((r) => r.id === id);
        if (target) {
          target.status = newStatus;
          target.reviewedBy = currentUser?.name || 'إدارة العيادة';
          target.reviewedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          localStorage.setItem('dr_hegazy_patient_reports_v1', JSON.stringify(list));
          renderAppointments();
        }
      } catch {}
    }
  });

  function openPreVisitReportsModal(bookingRef, patientName) {
    const modalEl = document.getElementById('preVisitReportsModal');
    const titleEl = document.getElementById('pvReportsModalTitle');
    const subEl = document.getElementById('pvReportsModalSub');
    const bodyEl = document.getElementById('pvReportsModalBody');
    if (!modalEl || !bodyEl) return;

    const all = (() => {
      try { return JSON.parse(localStorage.getItem('dr_hegazy_patient_reports_v1') || '[]') || []; } catch { return []; }
    })();
    const reports = all.filter((r) => String(r.bookingRef || '').toUpperCase() === String(bookingRef || '').toUpperCase());
    const canViewMedicalFiles = !currentUser || ['doctor', 'admin', 'supervisor'].includes(currentUser.role) || hasPerm('manageOperations');

    if (titleEl) titleEl.textContent = `تقارير قبل الكشف — ${patientName || ''} (${bookingRef})`;
    if (subEl) subEl.textContent = `إجمالي الملفات المرفوعة: ${reports.length} • تحديث الحالة ينعكس فوراً في صفحة المريض`;

    if (!reports.length) {
      bodyEl.innerHTML = '<div style="padding:20px; text-align:center; color:var(--ink-500);">لا توجد ملفات مرفوعة لهذا الحجز حالياً.</div>';
    } else {
      bodyEl.innerHTML = reports.map((r) => `
        <div style="border:1px solid var(--border); border-radius:12px; padding:14px; background:var(--canvas); display:grid; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
            <div>
              <strong style="color:var(--navy-900);">${r.fileName}</strong>
              <div style="font-size:0.8rem; color:var(--ink-500); margin-top:3px;">
                التصنيف: <strong>${r.category}</strong> • الحجم: ${r.sizeLabel} ${r.examDate ? `• تاريخ الفحص: ${r.examDate}` : ''} • وقت الرفع: ${r.uploadedAt || '—'}
              </div>
              ${r.note ? `<div style="font-size:0.84rem; margin-top:4px;">ملاحظة المريض: ${r.note}</div>` : ''}
            </div>
            <select class="input-sm js-pv-status" data-id="${r.id}">
              ${['اترفع', 'قيد المراجعة', 'اطّلع عليه الدكتور'].map((st) => `<option value="${st}" ${r.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${canViewMedicalFiles && r.dataUrl
              ? (r.fileType?.startsWith('image/')
                ? `<button type="button" class="btn btn-teal btn-sm emr-media-card" data-src="${r.dataUrl}" data-title="${r.fileName}" data-note="${r.category} — ${r.examDate || ''}">معاينة الصورة</button>`
                : `<a href="${r.dataUrl}" target="_blank" rel="noopener noreferrer" download="${r.fileName}" class="btn btn-teal btn-sm">فتح / تحميل PDF</a>`)
              : (!canViewMedicalFiles ? '<span style="font-size:0.78rem; color:#92400E;">الاطلاع على محتوى التقارير الطبية مقصور على الطبيب والإدارة</span>' : '<span style="font-size:0.78rem; color:var(--ink-500);">ملف مسجّل بالبيانات (PDF كبير)</span>')}
            ${r.deleteRequested ? `
              <span style="background:#FEF3C7; color:#92400E; padding:4px 10px; border-radius:999px; font-size:0.76rem; font-weight:800;">طلب حذف من المريض</span>
              <button type="button" class="btn btn-navy btn-sm js-pv-approve-del" data-id="${r.id}" data-ref="${bookingRef}" data-name="${patientName || ''}">الموافقة على الحذف</button>
              <button type="button" class="btn btn-outline btn-sm js-pv-reject-del" data-id="${r.id}" data-ref="${bookingRef}" data-name="${patientName || ''}">رفض الطلب</button>
            ` : ''}
          </div>
        </div>
      `).join('');
    }
    modalEl.classList.add('open');
  }

  // Patient Full EMR File Viewer (Medical History + Radiology + Prescriptions)
  let activeEmrCaseId = null;
  function openPatientFile(caseId) {
    const op = db.operations.find((o) => o.caseId === caseId);
    if (!op) return;
    activeEmrCaseId = caseId;
    const hosp = db.hospitals.find((h) => h.name === op.hospital);

    document.getElementById('emrModalTitle').textContent = `📁 الملف الطبي — ${op.patient} (${op.caseId})`;
    document.getElementById('emrModalSub').textContent = `الهاتف: ${op.phone} • تاريخ الزيارة: ${op.visitDate || op.date || '—'} • التخصص: ${op.specialty}`;

    document.getElementById('emrSummaryGrid').innerHTML = `
      <div class="emr-meta-card"><span>العملية المقررة من الدليل</span><strong>${op.procedure}</strong></div>
      <div class="emr-meta-card"><span>المستشفى</span><strong>${op.hospital}</strong>${hosp?.maps ? ` <a href="${hosp.maps}" target="_blank" rel="noopener noreferrer" style="font-size:0.76rem; color:var(--teal-700); display:inline-block; margin-top:3px;">📍 خرائط جوجل</a>` : ''}</div>
      <div class="emr-meta-card"><span>موعد العملية والحالة</span><strong>${op.date || '—'} (${op.status})</strong></div>
    `;

    document.getElementById('emrHistoryBox').innerHTML = `
      <div style="font-weight:800; color:var(--navy-900); margin-bottom:6px;">التشخيص: ${op.diagnosis}</div>
      <div>${op.medicalHistory || op.notes || 'لا توجد ملاحظات تاريخ مرضي إضافية.'}</div>
    `;

    const renderGallery = (items, emptyText) => {
      if (!items || !items.length) return `<div style="font-size:0.86rem; color:var(--ink-500); padding:10px 0;">${emptyText}</div>`;
      return items.map((item) => `
        <div class="emr-media-card" data-src="${item.src}" data-title="${item.title}" data-note="${item.note || ''}">
          <img src="${item.src}" alt="${item.title}" />
          <div class="emr-media-cap">
            <strong>${item.title}</strong>
            <span>${item.date || ''} • اضغط للتكبير 🔍</span>
          </div>
        </div>
      `).join('');
    };

    document.getElementById('emrRadGallery').innerHTML = renderGallery(op.radiology, 'لا توجد صور أشعة مرفقة بعد — اضغط (+ رفع صورة أشعة) لإضافة أشعة.');
    document.getElementById('emrRxGallery').innerHTML = renderGallery(op.prescriptions, 'لا توجد روشتات مرفقة بعد — اضغط (+ رفع صورة روشتة) لإضافة روشتة.');
    document.getElementById('patientFileModal').classList.add('open');
  }

  function bindEmrUpload(inputId, targetField, defaultTitle) {
    document.getElementById(inputId)?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file || !activeEmrCaseId) return;
      const op = db.operations.find((o) => o.caseId === activeEmrCaseId);
      if (!op) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (!Array.isArray(op[targetField])) op[targetField] = [];
        op[targetField].unshift({
          title: file.name.replace(/\.[^.]+$/, '') || defaultTitle,
          date: new Date().toISOString().slice(0, 10),
          src: reader.result,
          note: 'تم رفع المرفق من لوحة التحكم'
        });
        saveDB(false);
        openPatientFile(activeEmrCaseId);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
  }
  bindEmrUpload('emrUploadRad', 'radiology', 'أشعة جديدة');
  bindEmrUpload('emrUploadRx', 'prescriptions', 'روشتة جديدة');

  document.getElementById('apptStatusFilter').addEventListener('change', renderAppointments);
  document.getElementById('apptSearch')?.addEventListener('input', renderAppointments);
  document.getElementById('opsStatusFilter').addEventListener('change', renderOperations);
  document.getElementById('opsSearch').addEventListener('input', renderOperations);

  // =========================================================================
  // Hospital Procedure Price Lists (Min-Max by Room Tier + Excel/PDF/WA/Email)
  // =========================================================================
  function getSelectedPriceListHospital() {
    const sel = document.getElementById('plHospitalSelect');
    if (!sel || !db.hospitals.length) return null;
    const hId = sel.value || db.hospitals[0].id;
    const hosp = db.hospitals.find((h) => h.id === hId) || db.hospitals[0];
    if (!db.priceLists[hosp.id]) db.priceLists[hosp.id] = buildDefaultPriceListForHospital(hosp);
    return { hosp, pl: db.priceLists[hosp.id] };
  }

  function renderPriceLists() {
    const sel = document.getElementById('plHospitalSelect');
    const body = document.getElementById('priceListBody');
    if (!sel || !body) return;
    const prevVal = sel.value;
    sel.innerHTML = db.hospitals.map((h) => `<option value="${h.id}">${h.name} — ${h.location}</option>`).join('');
    if (prevVal && db.hospitals.some((h) => h.id === prevVal)) sel.value = prevVal;

    const ctx = getSelectedPriceListHospital();
    if (!ctx) return;
    const { hosp, pl } = ctx;
    document.getElementById('plDateFrom').value = pl.dateFrom || '2026-12-28';
    document.getElementById('plDateTo').value = pl.dateTo || '2027-03-31';
    document.getElementById('plHospitalEmail').value = pl.email || '';

    body.innerHTML = db.procedures.map((p) => {
      if (!pl.items[p.id]) pl.items[p.id] = { vipMin: 45000, vipMax: 60000, firstMin: 35000, firstMax: 45000, econMin: 25000, econMax: 33000 };
      const it = pl.items[p.id];
      const pair = (minKey, maxKey) => `
        <div class="pl-range-pair">
          <input type="number" class="pl-num js-pl-edit" data-hosp="${hosp.id}" data-proc="${p.id}" data-key="${minKey}" value="${it[minKey]}" step="500" min="0" title="الحد الأدنى" />
          <span>–</span>
          <input type="number" class="pl-num js-pl-edit" data-hosp="${hosp.id}" data-proc="${p.id}" data-key="${maxKey}" value="${it[maxKey]}" step="500" min="0" title="الحد الأقصى" />
        </div>`;
      return `<tr>
        <td><strong>${p.id} — ${p.name}</strong><div style="font-size:0.76rem; color:var(--ink-500);">${p.specialty} • إقامة: ${p.stay}</div></td>
        <td>${pair('vipMin', 'vipMax')}</td>
        <td>${pair('firstMin', 'firstMax')}</td>
        <td>${pair('econMin', 'econMax')}</td>
      </tr>`;
    }).join('');
  }

  document.getElementById('plHospitalSelect')?.addEventListener('change', renderPriceLists);
  ['plDateFrom', 'plDateTo', 'plHospitalEmail'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => {
      const ctx = getSelectedPriceListHospital();
      if (!ctx) return;
      ctx.pl.dateFrom = document.getElementById('plDateFrom').value;
      ctx.pl.dateTo = document.getElementById('plDateTo').value;
      ctx.pl.email = document.getElementById('plHospitalEmail').value.trim();
      saveDB(false);
    });
  });

  document.getElementById('priceListBody')?.addEventListener('change', (e) => {
    if (!e.target.classList.contains('js-pl-edit')) return;
    const { hosp, proc, key } = e.target.dataset;
    if (db.priceLists[hosp]?.items?.[proc]) {
      db.priceLists[hosp].items[proc][key] = Number(e.target.value || 0);
      saveDB(false);
    }
  });

  document.getElementById('plExportCsvBtn')?.addEventListener('click', () => {
    const ctx = getSelectedPriceListHospital();
    if (!ctx) return;
    const { hosp, pl } = ctx;
    const headers = ['المستشفى', 'سارية من', 'حتى تاريخ', 'كود العملية', 'اسم العملية', 'جناح/فندقي (من)', 'جناح/فندقي (إلى)', 'درجة أولى (من)', 'درجة أولى (إلى)', 'اقتصادية (من)', 'اقتصادية (إلى)'];
    const rows = db.procedures.map((p) => {
      const it = pl.items[p.id] || {};
      return [hosp.name, pl.dateFrom, pl.dateTo, p.id, p.name, it.vipMin, it.vipMax, it.firstMin, it.firstMax, it.econMin, it.econMax]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
    });
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `price-list-${hosp.id}-${pl.dateFrom || 'current'}.csv`;
    a.click();
  });

  document.getElementById('plExportPdfBtn')?.addEventListener('click', () => {
    const ctx = getSelectedPriceListHospital();
    if (!ctx) return;
    const { hosp, pl } = ctx;
    const rowsHtml = db.procedures.map((p) => {
      const it = pl.items[p.id] || {};
      return `<tr>
        <td><strong>${p.id} — ${p.name}</strong><br><small style="color:#64748b;">${p.specialty} (${p.stay})</small></td>
        <td>${fmt(it.vipMin)} – ${fmt(it.vipMax)} ج.م</td>
        <td>${fmt(it.firstMin)} – ${fmt(it.firstMax)} ج.م</td>
        <td>${fmt(it.econMin)} – ${fmt(it.econMax)} ج.م</td>
      </tr>`;
    }).join('');
    const w = window.open('', '_blank', 'width=960,height=780');
    if (!w) { alert('يرجى السماح بالنوافذ المنبثقة لطباعة / حفظ ملف PDF.'); return; }
    w.document.write(`<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>قائمة أسعار العمليات — ${hosp.name}</title>
      <style>body{font-family:Tahoma,Cairo,sans-serif;padding:28px;color:#0b203b;}h1{margin:0 0 6px;font-size:20px;}p{margin:4px 0;color:#334155;font-size:13px;}
      .meta{background:#f1f5f9;border-right:4px solid #0f766e;padding:12px 16px;border-radius:8px;margin:14px 0 18px;}
      table{width:100%;border-collapse:collapse;font-size:13px;}th,td{border:1px solid #cbd5e1;padding:9px 10px;text-align:right;}
      th{background:#0b203b;color:#fff;}tr:nth-child(even){background:#f8fafc;}@media print{.no-print{display:none;}}</style></head><body>
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0b203b;padding-bottom:12px;">
        <div><h1>عيادة د. أحمد حجازي — استشاري ومدرس جراحة الأورام</h1><p>المعهد القومي للأورام — جامعة القاهرة</p></div>
        <button class="no-print" onclick="window.print()" style="padding:8px 16px;background:#0f766e;color:#fff;border:0;border-radius:8px;cursor:pointer;font-weight:bold;">🖨️ طباعة / حفظ PDF</button>
      </div>
      <div class="meta">
        <strong>قائمة الأسعار التقديرية للعمليات — ${hosp.name}</strong><br>
        <span>العنوان: ${hosp.location} | الفئة: ${hosp.tier} | المنسق: ${hosp.coordinator || '—'}</span><br>
        <strong>فترة سريان القائمة: من ${pl.dateFrom || '—'} إلى ${pl.dateTo || '—'}</strong>
      </div>
      <table><thead><tr><th>العملية الجراحية</th><th>جناح / فندقي (تقديري)</th><th>درجة أولى ممتازة (تقديري)</th><th>درجة اقتصادية / متوسطة (تقديري)</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      <p style="margin-top:16px;font-size:12px;color:#64748b;">* الأسعار تقديرية وقد تتغير حسب مدة الإقامة والرعاية المركزة أو المستلزمات الإضافية لكل حالة.</p>
      <script>setTimeout(()=>window.print(), 350);</script></body></html>`);
    w.document.close();
  });

  function buildPriceListText(hosp, pl) {
    const lines = db.procedures.map((p) => {
      const it = pl.items[p.id] || {};
      return `• ${p.id} ${p.name}:\n  - فندقي: ${fmt(it.vipMin)}–${fmt(it.vipMax)} ج.م | أولى: ${fmt(it.firstMin)}–${fmt(it.firstMax)} ج.م | اقتصادية: ${fmt(it.econMin)}–${fmt(it.econMax)} ج.م`;
    }).join('\n');
    return `قائمة الأسعار التقديرية للعمليات — عيادة د. أحمد حجازي (جراحة الأورام)\nالمستشفى: ${hosp.name}\nفترة السريان: من ${pl.dateFrom || '—'} إلى ${pl.dateTo || '—'}\n\n${lines}\n\n* القيم تقديرية لحين التأكيد النهائي لكل حالة.`;
  }

  document.getElementById('plSendWaBtn')?.addEventListener('click', () => {
    const ctx = getSelectedPriceListHospital();
    if (!ctx) return;
    const msg = encodeURIComponent(buildPriceListText(ctx.hosp, ctx.pl));
    const phone = cleanPhone(ctx.hosp.phone || '');
    window.open(phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`, '_blank');
  });

  document.getElementById('plSendEmailBtn')?.addEventListener('click', () => {
    const ctx = getSelectedPriceListHospital();
    if (!ctx) return;
    const email = (document.getElementById('plHospitalEmail').value || ctx.pl.email || '').trim();
    const subject = encodeURIComponent(`قائمة الأسعار التقديرية للعمليات — ${ctx.hosp.name} (${ctx.pl.dateFrom} إلى ${ctx.pl.dateTo})`);
    const body = encodeURIComponent(buildPriceListText(ctx.hosp, ctx.pl) + '\n\n(مرفق نسخة Excel / PDF من القائمة)');
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
  });

  // =========================================================================
  // Finance: Daily / Biweekly / Monthly Income, Doctor Handover & Expenses
  // =========================================================================
  function isWithinPeriod(dateStr, period) {
    if (period === 'all' || !dateStr) return true;
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return true;
    // Anchor to latest record date or today so sample data always displays meaningfully
    const refDates = [...db.revenues, ...db.expenses].map((x) => x.date).filter(Boolean).sort();
    const anchorStr = refDates.length ? refDates[refDates.length - 1] : new Date().toISOString().slice(0, 10);
    const anchor = new Date(anchorStr + 'T23:59:59');
    const diffDays = (anchor - d) / (1000 * 60 * 60 * 24);
    if (period === 'daily') return diffDays >= -1 && diffDays <= 1.5;
    if (period === 'biweekly') return diffDays >= -1 && diffDays <= 14;
    if (period === 'monthly') return diffDays >= -1 && diffDays <= 31;
    return true;
  }

  function renderFinance() {
    const kpiGrid = document.getElementById('finKpiGrid');
    const revBody = document.getElementById('revenuesBody');
    const expBody = document.getElementById('expensesBody');
    if (!kpiGrid || !revBody || !expBody) return;

    const period = document.getElementById('finPeriodFilter')?.value || 'monthly';
    const branch = document.getElementById('finBranchFilter')?.value || 'all';

    const revs = (db.revenues || []).filter((r) => isWithinPeriod(r.date, period) && (branch === 'all' || r.branch === branch));
    const exps = (db.expenses || []).filter((e) => isWithinPeriod(e.date, period) && (branch === 'all' || e.branch === branch || e.branch === 'مشترك / إدارة عامة'));

    const totalRev = revs.reduce((s, r) => s + Number(r.amount || 0), 0);
    const totalExp = exps.reduce((s, e) => s + Number(e.amount || 0), 0);
    const netIncome = totalRev - totalExp;
    const handedOver = revs.filter((r) => r.handoverStatus === 'تم التسليم').reduce((s, r) => s + Number(r.amount || 0), 0);
    const pendingHandover = revs.filter((r) => r.handoverStatus !== 'تم التسليم').reduce((s, r) => s + Number(r.amount || 0), 0);

    kpiGrid.innerHTML = [
      { label: 'إجمالي الدخل (الفترة المختارة)', val: `${fmt(totalRev)} ج.م`, cls: 'teal' },
      { label: 'إجمالي مصروفات العيادة', val: `${fmt(totalExp)} ج.م`, cls: 'danger' },
      { label: 'صافي الدخل بعد المصروفات', val: `${fmt(netIncome)} ج.م`, cls: netIncome >= 0 ? 'gold' : 'danger' },
      { label: 'تم تسليمه للدكتور', val: `${fmt(handedOver)} ج.م`, cls: 'teal' },
      { label: 'قيد التسليم للدكتور', val: `${fmt(pendingHandover)} ج.م`, cls: pendingHandover > 0 ? 'danger' : '' }
    ].map((k) => `<div class="kpi-card"><div class="kpi-label">${k.label}</div><div class="kpi-val ${k.cls}" style="font-size:1.25rem;">${k.val}</div></div>`).join('');

    revBody.innerHTML = revs.length ? revs.map((r) => {
      const idx = db.revenues.indexOf(r);
      const isDone = r.handoverStatus === 'تم التسليم';
      return `<tr>
        <td>${r.date}</td>
        <td><strong>${r.branch}</strong></td>
        <td style="font-size:0.84rem;">${r.desc}</td>
        <td><strong style="color:var(--ok-ink);">${fmt(r.amount)} ج.م</strong></td>
        <td><span class="pill pill-info">${r.collectMethod}</span></td>
        <td>
          <button type="button" class="pill pill-click ${isDone ? 'pill-ok' : 'pill-warn'} js-toggle-handover" data-idx="${idx}">${r.handoverStatus}</button>
          <div style="font-size:0.75rem; color:var(--ink-500); margin-top:3px;">${r.handoverMethod}</div>
        </td>
        <td>
          ${r.docSrc ? `<button type="button" class="btn btn-outline btn-sm emr-media-card" style="display:inline-flex; padding:5px 10px;" data-src="${r.docSrc}" data-title="${r.docTitle || 'مستند تسليم عائد'}" data-note="${r.branch} — ${fmt(r.amount)} ج.م (${r.handoverMethod})">📄 عرض المستند</button>` : '<span style="font-size:0.78rem; color:var(--ink-500);">بدون مستند</span>'}
        </td>
      </tr>`;
    }).join('') : '<tr><td colspan="7" style="text-align:center; color:var(--ink-500); padding:22px;">لا توجد إيرادات مسجلة في هذه الفترة</td></tr>';

    expBody.innerHTML = exps.length ? exps.map((e) => `<tr>
      <td>${e.date}</td>
      <td><strong>${e.branch}</strong></td>
      <td><span class="pill pill-muted">${e.category}</span></td>
      <td style="font-size:0.84rem;">${e.desc}</td>
      <td>${e.method}</td>
      <td><strong style="color:var(--danger-ink);">${fmt(e.amount)} ج.م</strong></td>
      <td>
        ${e.docSrc ? `<button type="button" class="btn btn-outline btn-sm emr-media-card" style="display:inline-flex; padding:5px 10px;" data-src="${e.docSrc}" data-title="${e.docTitle || 'فاتورة مصروف'}" data-note="${e.category} — ${fmt(e.amount)} ج.م (${e.branch})">🧾 عرض الفاتورة</button>` : '<span style="font-size:0.78rem; color:var(--ink-500);">بدون فاتورة</span>'}
      </td>
    </tr>`).join('') : '<tr><td colspan="7" style="text-align:center; color:var(--ink-500); padding:22px;">لا توجد مصروفات مسجلة في هذه الفترة</td></tr>';
  }

  document.getElementById('finPeriodFilter')?.addEventListener('change', renderFinance);
  document.getElementById('finBranchFilter')?.addEventListener('change', renderFinance);
  document.getElementById('revenuesBody')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-toggle-handover')) {
      const idx = Number(e.target.dataset.idx);
      const r = db.revenues[idx];
      r.handoverStatus = r.handoverStatus === 'تم التسليم' ? 'قيد التسليم' : 'تم التسليم';
      saveDB(false);
    }
  });

  document.getElementById('addRevBtn')?.addEventListener('click', () => {
    document.getElementById('rDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('revModal').classList.add('open');
  });
  document.getElementById('revForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const saveRev = (docSrc, docTitle) => {
      db.revenues.unshift({
        id: `REV-${String(db.revenues.length + 1).padStart(3, '0')}`,
        date: document.getElementById('rDate').value,
        branch: document.getElementById('rBranch').value,
        amount: Number(document.getElementById('rAmount').value || 0),
        collectMethod: document.getElementById('rCollectMethod').value,
        handoverStatus: document.getElementById('rHandoverStatus').value,
        handoverMethod: document.getElementById('rHandoverMethod').value,
        desc: document.getElementById('rDesc').value.trim(),
        docSrc, docTitle
      });
      document.getElementById('revForm').reset();
      document.getElementById('revModal').classList.remove('open');
      saveDB(false);
    };
    const file = document.getElementById('rDocFile').files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => saveRev(reader.result, file.name);
      reader.readAsDataURL(file);
    } else {
      saveRev('', '');
    }
  });

  document.getElementById('addExpBtn')?.addEventListener('click', () => {
    document.getElementById('eDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('expModal').classList.add('open');
  });
  document.getElementById('expForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const saveExp = (docSrc, docTitle) => {
      db.expenses.unshift({
        id: `EXP-${String(db.expenses.length + 1).padStart(3, '0')}`,
        date: document.getElementById('eDate').value,
        branch: document.getElementById('eBranch').value,
        category: document.getElementById('eCategory').value,
        amount: Number(document.getElementById('eAmount').value || 0),
        method: document.getElementById('eMethod').value,
        desc: document.getElementById('eDesc').value.trim(),
        docSrc, docTitle
      });
      document.getElementById('expForm').reset();
      document.getElementById('expModal').classList.remove('open');
      saveDB(false);
    };
    const file = document.getElementById('eDocFile').files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => saveExp(reader.result, file.name);
      reader.readAsDataURL(file);
    } else {
      saveExp('', '');
    }
  });

  document.getElementById('finExportCsvBtn')?.addEventListener('click', () => {
    const period = document.getElementById('finPeriodFilter')?.value || 'monthly';
    const branch = document.getElementById('finBranchFilter')?.value || 'all';
    const revs = (db.revenues || []).filter((r) => isWithinPeriod(r.date, period) && (branch === 'all' || r.branch === branch));
    const exps = (db.expenses || []).filter((e) => isWithinPeriod(e.date, period) && (branch === 'all' || e.branch === branch || e.branch === 'مشترك / إدارة عامة'));
    const headers = ['النوع', 'التاريخ', 'الفرع', 'البند / وسيلة التحصيل', 'التفاصيل', 'طريقة التسليم / الدفع', 'حالة التسليم', 'القيمة (ج.م)'];
    const rows = [
      ...revs.map((r) => ['إيراد', r.date, r.branch, r.collectMethod, r.desc, r.handoverMethod, r.handoverStatus, r.amount]),
      ...exps.map((e) => ['مصروف', e.date, e.branch, e.category, e.desc, e.method, 'مصروف مسدد', -Number(e.amount || 0)])
    ].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `clinic-finance-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });

  // Add User Modal
  document.getElementById('addUserBtn')?.addEventListener('click', () => document.getElementById('userModal').classList.add('open'));
  document.getElementById('userForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('uName').value.trim();
    const role = document.getElementById('uRole').value;
    const email = document.getElementById('uEmail').value.trim().toLowerCase();
    if (!name || !email) return;
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      alert('هذا البريد الإلكتروني مسجل بالفعل في جدول المستخدمين.');
      return;
    }
    db.users.push({
      id: `USR-${String(db.users.length + 1).padStart(3, '0')}`,
      name, role, email, active: true, verified: false,
      permissions: { ...(ROLE_PRESETS[role] || ROLE_PRESETS.secretary) }
    });
    document.getElementById('userForm').reset();
    document.getElementById('userModal').classList.remove('open');
    saveDB();
  });

  // Operation Add / Edit Modal + Doctor Discount Live Calculation
  function populateOpSelects() {
    document.getElementById('opProcedure').innerHTML = db.procedures.map((p) => `<option value="${p.name}" data-spec="${p.specialty}">${p.name} (${p.specialty})</option>`).join('');
    document.getElementById('opHospital').innerHTML = db.hospitals.map((h) => `<option value="${h.name}">${h.name} — ${h.location}</option>`).join('');
  }

  function updateOpNetPreview() {
    const box = document.getElementById('opNetPreviewBox');
    if (!box || !hasPerm('applyDiscount')) return;
    const info = calcNetFee({
      surgeonFee: Number(document.getElementById('opSurgeonFee').value || 0),
      discountType: document.getElementById('opDiscountType').value,
      discountValue: Number(document.getElementById('opDiscountVal').value || 0)
    });
    const paid = Number(document.getElementById('opPaid').value || 0);
    if (info.discountAmount > 0) {
      box.style.display = 'block';
      box.innerHTML = `<strong>ملخص الأتعاب بعد خصم الدكتور:</strong> قبل الخصم: ${fmt(info.gross)} ج.م | <strong>${info.label}</strong> | <strong>الصافي المستحق: ${fmt(info.net)} ج.م</strong> | المتبقي: ${fmt(Math.max(0, info.net - paid))} ج.م`;
    } else {
      box.style.display = 'none';
    }
  }
  ['opSurgeonFee', 'opDiscountType', 'opDiscountVal', 'opPaid'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateOpNetPreview);
    document.getElementById(id)?.addEventListener('change', updateOpNetPreview);
  });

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
      document.getElementById('opDiscountType').value = o.discountType || 'none';
      document.getElementById('opDiscountVal').value = o.discountValue || 0;
      document.getElementById('opPaid').value = o.paid || 0;
      document.getElementById('opNotes').value = o.notes || '';
      const chk = db.checklists.find((c) => c.caseId === o.caseId);
      document.getElementById('opFollowUp').value = chk?.followUpDate || '';
    } else {
      document.getElementById('opForm').reset();
      document.getElementById('opModalTitle').textContent = 'تسجيل حالة / عملية جديدة';
      document.getElementById('opCaseId').value = `CASE-${String(db.operations.length + 1).padStart(3, '0')}`;
      document.getElementById('opDiscountType').value = 'none';
      document.getElementById('opDiscountVal').value = 0;
      if (prefill) {
        document.getElementById('opPatient').value = prefill.patient || '';
        document.getElementById('opPhone').value = prefill.phone || '';
        document.getElementById('opDiagnosis').value = prefill.diagnosis || '';
        document.getElementById('opNotes').value = prefill.notes || '';
      }
    }
    applyPermissions();
    updateOpNetPreview();
    document.getElementById('opModal').classList.add('open');
  }

  document.getElementById('quickAddOpBtn').addEventListener('click', () => openOpModal(-1));
  document.getElementById('addOpBtn').addEventListener('click', () => openOpModal(-1));

  document.getElementById('opForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editIdx = Number(document.getElementById('opEditIndex').value);
    const procSel = document.getElementById('opProcedure');
    const canDiscount = hasPerm('applyDiscount');
    const existing = editIdx >= 0 ? db.operations[editIdx] : null;
    const rec = {
      caseId: document.getElementById('opCaseId').value.trim(),
      patient: document.getElementById('opPatient').value.trim(),
      phone: document.getElementById('opPhone').value.trim(),
      diagnosis: document.getElementById('opDiagnosis').value.trim(),
      specialty: procSel.selectedOptions[0]?.dataset.spec || 'أخرى',
      procedure: procSel.value,
      hospital: document.getElementById('opHospital').value,
      date: document.getElementById('opDate').value,
      time: document.getElementById('opTime').value,
      anesthesia: document.getElementById('opAnesthesia').value,
      status: document.getElementById('opStatus').value,
      surgeonFee: Number(document.getElementById('opSurgeonFee').value || 0),
      hospitalEst: Number(document.getElementById('opHospitalEst').value || 0),
      discountType: canDiscount ? document.getElementById('opDiscountType').value : (existing?.discountType || 'none'),
      discountValue: canDiscount ? Number(document.getElementById('opDiscountVal').value || 0) : (existing?.discountValue || 0),
      paid: Number(document.getElementById('opPaid').value || 0),
      notes: document.getElementById('opNotes').value.trim()
    };
    const followUp = document.getElementById('opFollowUp').value;
    if (editIdx >= 0) {
      db.operations[editIdx] = Object.assign({}, db.operations[editIdx], rec);
      const chk = db.checklists.find((c) => c.caseId === rec.caseId);
      if (chk) { chk.patient = rec.patient; chk.date = rec.date; chk.followUpDate = followUp; }
    } else {
      rec.visitDate = new Date().toISOString().slice(0, 10);
      rec.medicalHistory = rec.notes || rec.diagnosis;
      rec.radiology = [];
      rec.prescriptions = [];
      db.operations.unshift(rec);
      db.checklists.unshift({ caseId: rec.caseId, patient: rec.patient, date: rec.date, labs: 'ناقص', imaging: 'ناقص', anesthesia: 'ناقص', bloodIcu: 'غير مطلوب', insurance: 'غير مطلوب', followUpDate: followUp });
    }
    document.getElementById('opModal').classList.remove('open');
    saveDB();
  });

  document.getElementById('addApptBtn').addEventListener('click', () => {
    const name = prompt('اسم المريض:');
    if (!name) return;
    const phone = prompt('رقم الهاتف / واتساب:') || '';
    db.appointments.unshift({ id: `APT-${String(db.appointments.length + 1).padStart(3, '0')}`, createdAt: new Date().toISOString().slice(0, 10), name: name.trim(), phone: phone.trim(), branch: 'عيادة مدينة نصر (ميدان الساعة)', specialty: 'أورام الثدي التجميلية وإعادة البناء', preferredDate: new Date().toISOString().slice(0, 10), notes: 'حجز مسجل من العيادة', status: 'مؤكد' });
    saveDB();
  });

  function openHospModal(idx = -1) {
    const isEdit = idx >= 0 && db.hospitals[idx];
    document.getElementById('hEditIdx').value = String(isEdit ? idx : -1);
    document.getElementById('hospModalTitle').textContent = isEdit ? `تعديل بيانات المستشفى (${db.hospitals[idx].id})` : 'إضافة مستشفى للدليل';
    if (isEdit) {
      const h = db.hospitals[idx];
      document.getElementById('hName').value = h.name || '';
      document.getElementById('hLoc').value = h.location || '';
      document.getElementById('hTier').value = h.tier || 'درجة أولى';
      document.getElementById('hCoord').value = h.coordinator || '';
      document.getElementById('hPhone').value = h.phone || '';
      document.getElementById('hActive').value = h.active === false ? 'false' : 'true';
      document.getElementById('hMaps').value = h.maps || '';
      document.getElementById('hNotes').value = h.notes || '';
    } else {
      document.getElementById('hospForm').reset();
      document.getElementById('hActive').value = 'true';
    }
    document.getElementById('hospModal').classList.add('open');
  }

  document.getElementById('addHospBtn').addEventListener('click', () => openHospModal(-1));
  document.getElementById('hospitalsBody')?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.js-edit-hosp');
    if (editBtn) openHospModal(Number(editBtn.dataset.idx));
  });
  document.getElementById('hospitalsBody')?.addEventListener('change', (e) => {
    if (e.target.classList.contains('js-hosp-active')) {
      const idx = Number(e.target.dataset.idx);
      if (db.hospitals[idx]) {
        db.hospitals[idx].active = e.target.value === 'true';
        saveDB();
      }
    }
  });
  document.getElementById('hospForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editIdx = Number(document.getElementById('hEditIdx')?.value ?? -1);
    const payload = {
      id: editIdx >= 0 && db.hospitals[editIdx] ? db.hospitals[editIdx].id : `H-${String(db.hospitals.length + 1).padStart(2, '0')}`,
      name: document.getElementById('hName').value.trim(),
      location: document.getElementById('hLoc').value.trim(),
      tier: document.getElementById('hTier').value,
      coordinator: document.getElementById('hCoord').value.trim(),
      phone: document.getElementById('hPhone').value.trim(),
      active: document.getElementById('hActive')?.value !== 'false',
      maps: (document.getElementById('hMaps')?.value || '').trim(),
      notes: document.getElementById('hNotes').value.trim()
    };
    if (editIdx >= 0 && db.hospitals[editIdx]) {
      db.hospitals[editIdx] = payload;
    } else {
      db.hospitals.push(payload);
    }
    document.getElementById('hospForm').reset();
    document.getElementById('hospModal').classList.remove('open');
    saveDB();
  });

  document.getElementById('addProcBtn').addEventListener('click', () => {
    const name = prompt('اسم العملية الجراحية الجديدة:');
    if (!name) return;
    const specialty = prompt('التخصص (أورام الثدي / الرأس والرقبة / أورام نسائية / الجهاز الهضمي والكلى / أخرى):', 'أورام الثدي') || 'أخرى';
    const stay = prompt('مدة الإقامة بالمستشفى:', 'يوم واحد') || 'يوم واحد';
    const labs = prompt('التحاليل المطلوبة:', 'صورة دم كاملة، وظائف كبد وكلى، سيولة') || '';
    const instructions = prompt('تعليمات المريض:', 'صيام 8 ساعات قبل العملية') || '';
    db.procedures.push({ id: `OP-${String(db.procedures.length + 1).padStart(2, '0')}`, specialty, name: name.trim(), stay, labs, instructions });
    saveDB();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    const headers = ['Case_ID', 'Patient_Name', 'Phone', 'Diagnosis', 'Specialty', 'Procedure', 'Hospital', 'Date', 'Time', 'Anesthesia', 'Status', 'Surgeon_Fee', 'Hospital_Estimate', 'Paid', 'Remaining', 'Notes'];
    const rows = db.operations.map((o) => [o.caseId, o.patient, o.phone, o.diagnosis, o.specialty, o.procedure, o.hospital, o.date, o.time, o.anesthesia, o.status, o.surgeonFee, o.hospitalEst, o.paid, Math.max(0, Number(o.surgeonFee || 0) - Number(o.paid || 0)), o.notes]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `dr-ahmed-hegazy-operations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });

  // Cloud Firestore + Optional Google Sheet Sync
  const syncPill = document.getElementById('syncStatusPill');
  function isCloudSignedIn() {
    return Boolean(window.ClinicCloud && typeof window.ClinicCloud.getCurrentUser === 'function' && window.ClinicCloud.getCurrentUser());
  }
  function updateSyncPill() {
    if (isCloudSignedIn()) {
      const u = window.ClinicCloud.getCurrentUser();
      syncPill.classList.add('connected');
      syncPill.textContent = `✓ متصل بالسحابة (Firestore)`;
      syncPill.title = `متصل بحساب ${u.email || ''}`;
    } else if (config.sheetApiUrl) {
      syncPill.classList.add('connected');
      syncPill.textContent = '✓ مربوط بـ Google Sheet';
    } else {
      syncPill.classList.remove('connected');
      syncPill.textContent = '☁️ وضع محلي (سجّل الدخول بحساب جوجل للمزامنة)';
    }
  }
  function openSyncModal() {
    const sheetInput = document.getElementById('sheetApiUrl');
    if (sheetInput) sheetInput.value = config.sheetApiUrl || '';
    const summaryEl = document.getElementById('cloudStatusSummary');
    if (summaryEl) {
      if (isCloudSignedIn()) {
        const u = window.ClinicCloud.getCurrentUser();
        summaryEl.innerHTML = `<strong style="color:#0D6E6E;">✓ النظام متصل الآن بقاعدة البيانات السحابية (Google Cloud Firestore)</strong><br>الحساب المعتمد: <strong style="direction:ltr;display:inline-block;">${u.email || ''}</strong><br>أي تعديل في الأسعار أو الفروع أو المستشفيات أو الحجوزات يُحفظ ويُزامَن تلقائياً عبر جميع الأجهزة والموقع العام دون الحاجة لـ Google Sheet.`;
      } else {
        summaryEl.innerHTML = `<strong style="color:#92400E;">⚠️ أنت تعمل حالياً في الوضع المحلي التجريبي</strong><br>لتفعيل المزامنة السحابية الحقيقية بين جميع الأجهزة، اضغط <strong>قفل اللوحة</strong> ثم سجّل الدخول بزر <strong>«تسجيل الدخول السحابي بحساب جوجل»</strong>.`;
      }
    }
    document.getElementById('syncModal').classList.add('open');
  }
  syncPill.addEventListener('click', openSyncModal);
  document.getElementById('openSyncBtn').addEventListener('click', openSyncModal);
  document.getElementById('syncForm').addEventListener('submit', (e) => {
    e.preventDefault();
    config.sheetApiUrl = document.getElementById('sheetApiUrl').value.trim();
    saveConfig();
    document.getElementById('syncModal').classList.remove('open');
    if (config.sheetApiUrl) pushToSheet();
  });

  async function syncWithCloudNow() {
    if (!isCloudSignedIn()) {
      openSyncModal();
      return;
    }
    try {
      syncPill.textContent = '↻ جاري المزامنة مع Firestore...';
      await window.ClinicCloud.pushClinicDashboardToCloud(db, typeof siteConfigState !== 'undefined' ? siteConfigState : null);
      await window.ClinicCloud.syncClinicDashboardFromCloud();
      try {
        const fresh = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (fresh) db = Object.assign(db, fresh);
      } catch {}
      renderAll();
      syncPill.classList.add('connected');
      syncPill.textContent = '✓ تمت المزامنة مع السحابة الآن';
      setTimeout(updateSyncPill, 2500);
    } catch (err) {
      alert('تعذر إتمام المزامنة السحابية حالياً: ' + (err?.message || 'حاول مرة أخرى'));
      updateSyncPill();
    }
  }

  const modalCloudSyncBtn = document.getElementById('modalCloudSyncNowBtn');
  if (modalCloudSyncBtn) {
    modalCloudSyncBtn.addEventListener('click', async () => {
      document.getElementById('syncModal').classList.remove('open');
      await syncWithCloudNow();
    });
  }

  async function pullFromSheet() {
    if (!config.sheetApiUrl) return;
    try {
      syncPill.textContent = '↻ جاري التحديث...';
      const res = await fetch(`${config.sheetApiUrl}?action=getAll`);
      const data = await res.json();
      if (data && data.ok && data.db) {
        db = Object.assign(db, data.db);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
        renderAll();
      }
    } catch {} finally { updateSyncPill(); }
  }

  async function pushToSheet() {
    if (!config.sheetApiUrl) return;
    try {
      syncPill.textContent = '↻ جاري الحفظ في Google Sheet...';
      await fetch(config.sheetApiUrl, {
        method: 'POST', mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'syncAll', db })
      });
    } catch {} finally { updateSyncPill(); }
  }

  document.getElementById('syncNowBtn').addEventListener('click', () => {
    if (isCloudSignedIn()) { syncWithCloudNow(); return; }
    if (config.sheetApiUrl) { pullFromSheet(); return; }
    openSyncModal();
  });

  // =========================================================================
  // Booking Request Review Modal (Confirm / Modify / Unavailable + Patient & Companion WhatsApp)
  // =========================================================================
  let activeReviewApptId = null;

  function buildReviewMessageText(a, decision, proposedSlot, staffNote) {
    const extra = staffNote ? `\n📝 ملاحظة من إدارة العيادة: ${staffNote}` : '';
    if (decision === 'مؤكد') {
      return (
        `✅ تأكيد الحجز — عيادة د. أحمد حجازي (استشاري ومدرس جراحة الأورام)\n` +
        `• رقم الطلب: ${a.id}\n` +
        `• اسم المريض: ${a.name}\n` +
        `• الفرع: ${a.branch}\n` +
        (a.address ? `• العنوان: ${a.address}\n` : '') +
        (a.maps ? `• الموقع على خرائط جوجل: ${a.maps}\n` : '') +
        `• الموعد المؤكد: ${a.preferredDate || 'حسب الاتفاق'}\n` +
        `• قيمة الكشف: ${a.fee || '500 ج.م (تشمل استشارة مجانية خلال 10 أيام)'}\n` +
        `• متوسط الانتظار: ${a.wait || '15–20 دقيقة'}${extra}\n\n` +
        `📋 المطلوب إحضاره عند الوصول للعيادة:\n` +
        `1) جميع الأشعة السابقة (الأفلام والـ CD)\n` +
        `2) تقرير الباثولوجي إن وُجد\n` +
        `3) أحدث تحاليل دم وقائمة الأدوية الحالية\n` +
        `4) الحضور قبل الموعد بـ 15 دقيقة`
      );
    }
    if (decision === 'تم اقتراح تعديل') {
      return (
        `🗓️ تعديل موعد طلب الحجز — عيادة د. أحمد حجازي\n` +
        `مرحباً أ/ ${a.name}،\n` +
        `بخصوص طلب الحجز رقم (${a.id}) لفرع (${a.branch})، الموعد المطلوب (${a.preferredDate || '—'}) غير متاح حالياً.\n` +
        `الموعد البديل المتاح والمقترح لكم هو:\n` +
        `📅 ${proposedSlot || 'يرجى تحديد الموعد البديل'}\n` +
        `${extra}\n\n` +
        `برجاء الرد بالموافقة على الموعد البديل ليتم تأكيد الحجز فوراً.`
      );
    }
    return (
      `⏳ بخصوص طلب الحجز — عيادة د. أحمد حجازي\n` +
      `مرحباً أ/ ${a.name}،\n` +
      `نشكر تواصلكم معنا بخصوص طلب الحجز رقم (${a.id}) لفرع (${a.branch}).\n` +
      `نعتذر، يتعذر تأكيد الحجز في الوقت الحالي نظراً لاكتمال المواعيد، وقد تم تسجيل بياناتكم لدينا بأولوية وسنتواصل معكم في أقرب وقت ممكن لتحديد أقرب موعد مناسب.${extra}\n\n` +
      `مع خالص تمنياتنا بالشفاء العاجل.`
    );
  }

  function refreshReviewModalPreview() {
    const appt = db.appointments.find((x) => x.id === activeReviewApptId);
    if (!appt) return;
    const decision = document.querySelector('input[name="revDecision"]:checked')?.value || 'مؤكد';
    const proposedWrap = document.getElementById('revProposedWrap');
    if (proposedWrap) proposedWrap.style.display = decision === 'تم اقتراح تعديل' ? 'block' : 'none';
    const proposedSlot = (document.getElementById('revProposedSlot')?.value || '').trim();
    const staffNote = (document.getElementById('revStaffNote')?.value || '').trim();
    const preview = document.getElementById('revWaPreview');
    if (preview) preview.value = buildReviewMessageText(appt, decision, proposedSlot, staffNote);

    const compPhone = (document.getElementById('revCompanionPhone')?.value || '').trim();
    const compBtn = document.getElementById('revSendCompanionWaBtn');
    if (compBtn) {
      compBtn.disabled = !compPhone;
      compBtn.style.opacity = compPhone ? '1' : '0.5';
      compBtn.title = compPhone ? `إرسال إلى المرافق (${compPhone})` : 'أدخل رقم واتساب المرافق أولاً لتفعيل الزر';
    }
  }

  function openApptReviewModal(apptId) {
    const appt = db.appointments.find((x) => x.id === apptId);
    if (!appt) return;
    activeReviewApptId = appt.id;
    document.getElementById('revModalSub').textContent = `رقم الطلب: ${appt.id} · الحالة الحالية: ${appt.status || 'جديد'}`;
    document.getElementById('revSummaryBox').innerHTML = `
      <div><strong>المريض:</strong> ${appt.name} · <span style="direction:ltr;display:inline-block;">${appt.phone}</span></div>
      ${appt.companionName || appt.companionPhone ? `<div><strong>المرافق:</strong> ${appt.companionName || '—'} ${appt.companionRelation ? '(' + appt.companionRelation + ')' : ''} · <span style="direction:ltr;display:inline-block;">${appt.companionPhone || 'بدون رقم'}</span></div>` : ''}
      <div><strong>الفرع والتخصص:</strong> ${appt.branch} — ${appt.specialty || '—'}</div>
      <div><strong>الموعد المطلوب:</strong> ${appt.preferredDate || 'أقرب موعد'}</div>
      ${appt.notes ? `<div><strong>ملاحظات المريض:</strong> ${appt.notes}</div>` : ''}
    `;
    const defaultDecision = ['مؤكد', 'تم اقتراح تعديل', 'قائمة انتظار / تعذر حالياً'].includes(appt.status) ? appt.status : 'مؤكد';
    const radio = document.querySelector(`input[name="revDecision"][value="${defaultDecision}"]`);
    if (radio) radio.checked = true;
    document.getElementById('revProposedSlot').value = appt.proposedSchedule || '';
    document.getElementById('revCompanionPhone').value = appt.companionPhone || '';
    document.getElementById('revStaffNote').value = appt.staffReplyNote || '';
    refreshReviewModalPreview();
    document.getElementById('apptReviewModal').classList.add('open');
  }

  function saveReviewDecision() {
    const appt = db.appointments.find((x) => x.id === activeReviewApptId);
    if (!appt) return null;
    const decision = document.querySelector('input[name="revDecision"]:checked')?.value || 'مؤكد';
    const proposedSchedule = (document.getElementById('revProposedSlot')?.value || '').trim();
    const companionPhone = (document.getElementById('revCompanionPhone')?.value || '').trim();
    const staffReplyNote = (document.getElementById('revStaffNote')?.value || '').trim();
    appt.status = decision;
    appt.proposedSchedule = proposedSchedule;
    appt.companionPhone = companionPhone;
    appt.staffReplyNote = staffReplyNote;
    saveDB();
    if (window.ClinicCloud && typeof window.ClinicCloud.updateAppointmentStatusCloud === 'function') {
      window.ClinicCloud.updateAppointmentStatusCloud(appt.id, decision, {
        proposedSchedule,
        companionPhone,
        staffReplyNote
      }).catch(() => {});
    }
    renderAll();
    return appt;
  }

  document.querySelectorAll('input[name="revDecision"]').forEach((r) => {
    r.addEventListener('change', refreshReviewModalPreview);
  });
  ['revProposedSlot', 'revStaffNote', 'revCompanionPhone'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', refreshReviewModalPreview);
  });

  document.getElementById('revSaveOnlyBtn')?.addEventListener('click', () => {
    saveReviewDecision();
    document.getElementById('apptReviewModal').classList.remove('open');
  });

  document.getElementById('revSendPatientWaBtn')?.addEventListener('click', () => {
    const appt = saveReviewDecision();
    if (!appt) return;
    const msg = (document.getElementById('revWaPreview')?.value || '').trim();
    window.open(`https://wa.me/${cleanPhone(appt.phone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  document.getElementById('revSendCompanionWaBtn')?.addEventListener('click', () => {
    const appt = saveReviewDecision();
    if (!appt || !appt.companionPhone) return;
    const msg = (document.getElementById('revWaPreview')?.value || '').trim();
    window.open(`https://wa.me/${cleanPhone(appt.companionPhone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  document.addEventListener('click', (e) => {
    const revBtn = e.target.closest('.js-open-appt-review');
    if (revBtn && revBtn.dataset.id) {
      openApptReviewModal(revBtn.dataset.id);
    }
  });

  function playNewBookingChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.14);
        osc.stop(ctx.currentTime + i * 0.14 + 0.36);
      });
    } catch {}
  }

  function showLiveBookingAlert(appt) {
    if (!appt) return;
    playNewBookingChime();
    const toast = document.getElementById('liveBookingToast');
    if (toast) {
      toast.innerHTML = `
        <div class="live-booking-toast-info">
          <strong>🔔 طلب حجز جديد وصل الآن — رقم ${appt.id}</strong>
          <span>المريض: <b>${appt.name}</b> (${appt.phone})${appt.companionPhone ? ' · المرافق: ' + appt.companionPhone : ''} · ${appt.branch} · ${appt.preferredDate || 'أقرب موعد'}</span>
        </div>
        <div class="live-booking-toast-actions">
          <button type="button" class="btn btn-wa btn-sm js-open-appt-review" data-id="${appt.id}">مراجعة والرد (تأكيد / تعديل / اعتذار)</button>
          <button type="button" class="btn btn-gold btn-sm" id="toastViewApptsBtn">عرض جدول الطلبات</button>
          <button type="button" class="btn btn-ghost btn-sm" id="toastCloseBtn" aria-label="إغلاق">✕</button>
        </div>
      `;
      toast.classList.add('visible');
      document.getElementById('toastViewApptsBtn')?.addEventListener('click', () => {
        document.querySelector('[data-tab="appointments"]')?.click();
        toast.classList.remove('visible');
      });
      document.getElementById('toastCloseBtn')?.addEventListener('click', () => {
        toast.classList.remove('visible');
      });
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`طلب حجز جديد — ${appt.name}`, {
          body: `${appt.branch} · ${appt.phone} · ${appt.preferredDate || ''}`
        });
      } catch {}
    }
  }

  const enableNotifBtn = document.getElementById('enableNotifBtn');
  function updateNotifBtnState() {
    if (!enableNotifBtn) return;
    if (!('Notification' in window)) {
      enableNotifBtn.style.display = 'none';
      return;
    }
    if (Notification.permission === 'granted') {
      enableNotifBtn.textContent = '🔔 التنبيهات مفعّلة';
      enableNotifBtn.classList.remove('btn-outline');
      enableNotifBtn.classList.add('btn-teal');
    } else if (Notification.permission === 'denied') {
      enableNotifBtn.textContent = '🔕 التنبيهات محظورة بالمتصفح';
    } else {
      enableNotifBtn.textContent = '🔔 تفعيل التنبيهات';
    }
  }
  enableNotifBtn?.addEventListener('click', async () => {
    if (!('Notification' in window)) return;
    try {
      const perm = await Notification.requestPermission();
      updateNotifBtnState();
      if (perm === 'granted') {
        playNewBookingChime();
        new Notification('تم تفعيل تنبيهات عيادة د. أحمد حجازي', {
          body: 'ستصلك إشعارات فورية مع كل طلب حجز جديد.'
        });
      }
    } catch {}
  });
  updateNotifBtnState();

  let liveApptsSubscribed = false;
  let seenApptIds = null;
  async function startLiveCloudSync() {
    updateSyncPill();
    if (!isCloudSignedIn() || liveApptsSubscribed) return;
    liveApptsSubscribed = true;
    try {
      await window.ClinicCloud.syncClinicDashboardFromCloud();
      const fresh = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (fresh) {
        db = Object.assign(db, fresh);
        renderAll();
      }
      seenApptIds = new Set((db.appointments || []).map((a) => a.id));
      if (typeof window.ClinicCloud.subscribeClinicAppointments === 'function') {
        await window.ClinicCloud.subscribeClinicAppointments((mergedAppts) => {
          const newlyArrived = seenApptIds
            ? mergedAppts.filter((a) => !seenApptIds.has(a.id) && a.status === 'جديد')
            : [];
          seenApptIds = new Set(mergedAppts.map((a) => a.id));
          db.appointments = mergedAppts;
          renderAll();
          if (newlyArrived.length) {
            showLiveBookingAlert(newlyArrived[0]);
          }
        });
      }
    } catch {}
  }

  function bindCloudAuthListener() {
    updateSyncPill();
    if (isCloudSignedIn()) startLiveCloudSync();
    if (window.ClinicCloud && typeof window.ClinicCloud.onAuthChange === 'function') {
      window.ClinicCloud.onAuthChange((u) => {
        updateSyncPill();
        if (u) startLiveCloudSync();
        else liveApptsSubscribed = false;
      }).catch(() => {});
    }
  }
  window.addEventListener('clinic-cloud-ready', bindCloudAuthListener);
  window.addEventListener('clinic-cloud-auth', (e) => {
    updateSyncPill();
    if (e?.detail?.user) startLiveCloudSync();
    else liveApptsSubscribed = false;
  });
  bindCloudAuthListener();

  // =========================================================================
  // Website Usage Analytics Dashboard (Real Visits + Sample Preview)
  // =========================================================================
  const ANALYTICS_KEY = 'dr_hegazy_analytics_v1';
  const DEMO_DISMISSED_KEY = 'dr_hegazy_analytics_no_demo_v1';
  const SAMPLE_VISITS = [
    { id: 'DEMO-01', date: '2026-12-28', time: '14:20', page: 'الموقع العام (الرئيسية)', section: '#booking', device: 'موبايل', os: 'iPhone (iOS)', browser: 'Safari', country: 'مصر', city: 'القاهرة', source: 'تيك توك', durationSec: 185, events: ['مشاهدة فيديو', 'إرسال حجز'], real: false },
    { id: 'DEMO-02', date: '2026-12-28', time: '13:45', page: 'الموقع العام (الرئيسية)', section: '#videos', device: 'موبايل', os: 'Android', browser: 'Chrome', country: 'مصر', city: 'الجيزة', source: 'تيك توك', durationSec: 240, events: ['مشاهدة فيديو'], real: false },
    { id: 'DEMO-03', date: '2026-12-28', time: '12:10', page: 'الموقع العام (الرئيسية)', section: '#services', device: 'كمبيوتر', os: 'Windows', browser: 'Chrome', country: 'الكويت', city: 'مدينة الكويت', source: 'فيزيتا', durationSec: 310, events: ['إرسال حجز'], real: false },
    { id: 'DEMO-04', date: '2026-12-27', time: '21:15', page: 'الموقع العام (الرئيسية)', section: '#journey', device: 'موبايل', os: 'Android', browser: 'Samsung Internet', country: 'مصر', city: 'الإسكندرية', source: 'بحث جوجل', durationSec: 145, events: [], real: false },
    { id: 'DEMO-05', date: '2026-12-27', time: '19:30', page: 'الموقع العام (الرئيسية)', section: '#clinics', device: 'موبايل', os: 'iPhone (iOS)', browser: 'Safari', country: 'السعودية', city: 'الرياض', source: 'واتساب', durationSec: 215, events: ['مشاهدة فيديو'], real: false },
    { id: 'DEMO-06', date: '2026-12-27', time: '16:05', page: 'الموقع العام (الرئيسية)', section: '#testimonials', device: 'كمبيوتر', os: 'macOS', browser: 'Safari', country: 'مصر', city: 'القاهرة', source: 'مباشر', durationSec: 160, events: [], real: false }
  ];

  function getAnalyticsVisits() {
    let realVisits = [];
    try { realVisits = JSON.parse(localStorage.getItem(ANALYTICS_KEY) || '[]'); } catch {}
    const hideDemo = localStorage.getItem(DEMO_DISMISSED_KEY) === '1';
    return hideDemo ? realVisits : [...realVisits, ...SAMPLE_VISITS];
  }

  function formatDuration(sec) {
    const s = Math.max(0, Number(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m} د ${rem} ث` : `${rem} ثانية`;
  }

  function renderAnalytics() {
    const kpiEl = document.getElementById('analyticsKpiGrid');
    const brEl = document.getElementById('analyticsBreakdowns');
    const body = document.getElementById('analyticsVisitsBody');
    if (!kpiEl || !brEl || !body) return;

    const visits = getAnalyticsVisits();
    const total = visits.length;
    const realCount = visits.filter((v) => v.real).length;
    const mobileCount = visits.filter((v) => v.device === 'موبايل').length;
    const avgSec = total ? Math.round(visits.reduce((s, v) => s + Number(v.durationSec || 0), 0) / total) : 0;
    const videoEvents = visits.filter((v) => (v.events || []).includes('مشاهدة فيديو')).length;
    const bookEvents = visits.filter((v) => (v.events || []).includes('إرسال حجز')).length;

    kpiEl.innerHTML = [
      { label: 'إجمالي الزيارات المرصودة', val: total, cls: 'teal' },
      { label: 'زيارات حقيقية من جهازك', val: realCount, cls: 'gold' },
      { label: 'نسبة استخدام الموبايل', val: total ? `${Math.round((mobileCount / total) * 100)}%` : '0%', cls: '' },
      { label: 'متوسط مدة البقاء', val: formatDuration(avgSec), cls: 'teal' },
      { label: 'تفاعل الفيديوهات / الحجز', val: `${videoEvents} / ${bookEvents}`, cls: '' }
    ].map((k) => `<div class="kpi-card"><div class="kpi-label">${k.label}</div><div class="kpi-val ${k.cls}" style="font-size:1.25rem;">${k.val}</div></div>`).join('');

    const countBy = (fn) => {
      const map = {};
      visits.forEach((v) => { const k = fn(v) || 'غير محدد'; map[k] = (map[k] || 0) + 1; });
      return Object.entries(map).sort((a, b) => b[1] - a[1]);
    };

    const renderBreakdownCard = (title, entries) => `
      <div class="panel" style="padding:16px;">
        <h4 class="guide-subhead" style="margin:0 0 10px;">${title}</h4>
        <div style="display:grid; gap:7px; font-size:0.86rem;">
          ${entries.length ? entries.map(([k, c]) => {
            const pct = total ? Math.round((c / total) * 100) : 0;
            return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span>${k}</span>
              <strong>${c} (${pct}%)</strong>
            </div>`;
          }).join('') : '<span style="color:var(--ink-500);">لا توجد بيانات بعد</span>'}
        </div>
      </div>`;

    brEl.innerHTML =
      renderBreakdownCard('📱 الأنظمة والأجهزة (Android / iPhone / PC)', countBy((v) => `${v.device} — ${v.os}`)) +
      renderBreakdownCard('🌐 المتصفحات (Chrome / Safari / وغيرها)', countBy((v) => v.browser)) +
      renderBreakdownCard('📍 الدول والمدن الأكثر زيارة', countBy((v) => `${v.country} — ${v.city}`));

    body.innerHTML = visits.length ? visits.map((v) => `<tr>
      <td>${v.date}<div style="font-size:0.75rem; color:var(--ink-500);">${v.time || ''}</div></td>
      <td><span class="pill ${v.real ? 'pill-ok' : 'pill-muted'}">${v.real ? 'زيارة حقيقية ✓' : 'نموذج معاينة'}</span></td>
      <td><strong>${v.device}</strong><div style="font-size:0.76rem; color:var(--ink-500);">${v.os}</div></td>
      <td>${v.browser}</td>
      <td><strong>${v.country}</strong><div style="font-size:0.76rem; color:var(--ink-500);">${v.city}</div></td>
      <td>${v.page}<div style="font-size:0.76rem; color:var(--teal-700); direction:ltr; text-align:right;">${v.section || '#home'}</div></td>
      <td><strong>${formatDuration(v.durationSec)}</strong></td>
      <td><span class="pill pill-info">${v.source}</span>${(v.events || []).length ? `<div style="font-size:0.75rem; color:var(--ok-ink); margin-top:3px;">${v.events.join(' • ')}</div>` : ''}</td>
    </tr>`).join('') : '<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--ink-500);">لا توجد زيارات مسجلة بعد</td></tr>';
  }

  document.getElementById('analyticsClearDemoBtn')?.addEventListener('click', () => {
    localStorage.setItem(DEMO_DISMISSED_KEY, '1');
    renderAnalytics();
  });

  document.getElementById('analyticsExportBtn')?.addEventListener('click', () => {
    const visits = getAnalyticsVisits();
    const headers = ['التاريخ', 'الوقت', 'النوع', 'الجهاز', 'النظام', 'المتصفح', 'الدولة', 'المدينة', 'الصفحة', 'القسم', 'مدة البقاء (ثانية)', 'المصدر', 'التفاعلات'];
    const rows = visits.map((v) => [v.date, v.time, v.real ? 'حقيقية' : 'معاينة', v.device, v.os, v.browser, v.country, v.city, v.page, v.section, v.durationSec, v.source, (v.events || []).join(' | ')]
      .map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(','));
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `site-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });

  // =========================================================================
  // Official Site Data Confirmation (Temporary Draft -> Confirmed Official)
  // =========================================================================
  const SITE_CFG_KEY = 'dr_hegazy_official_site_cfg_v1';
  const DEFAULT_SITE_ITEMS = [
    { key: 'clinicPhone', label: 'رقم التليفون الرسمي للحجوزات', value: '', placeholder: 'مثال: 010XXXXXXXX', confirmed: false },
    { key: 'clinicWhatsapp', label: 'رقم واتساب العيادة الرسمي', value: '', placeholder: 'مثال: 010XXXXXXXX', confirmed: false },
    { key: 'clinicFee', label: 'قيمة الكشف الحضوري بالعيادة', value: '500 ج.م', placeholder: 'مثال: 500 ج.م', confirmed: false },
    { key: 'nasrAddress', label: 'عنوان عيادة مدينة نصر', value: '13 عمارات رابعة الاستثماري، ميدان الساعة، الدور الثاني (شارع النزهة) — مدينة نصر، القاهرة', placeholder: 'أدخل العنوان الكامل', confirmed: false },
    { key: 'nasrHours', label: 'أيام ومواعيد عيادة مدينة نصر', value: 'الأحد والثلاثاء: 6:00 م – 9:30 م', placeholder: 'مثال: الأحد والثلاثاء: 6:00 م – 9:30 م', confirmed: false },
    { key: 'nasrMaps', label: 'رابط اللوكيشن (خرائط جوجل) — مدينة نصر', value: '', placeholder: 'https://maps.app.goo.gl/...', confirmed: false },
    { key: 'dokkiAddress', label: 'عنوان عيادة الدقي', value: '139 ب شارع التحرير، فوق صيدلية محسن، مركز كابيتال مصر للأورام — الدقي، الجيزة', placeholder: 'أدخل العنوان الكامل', confirmed: false },
    { key: 'dokkiHours', label: 'أيام ومواعيد عيادة الدقي', value: 'السبت والاثنين والأربعاء: 6:00 م – 9:00 م', placeholder: 'مثال: السبت والاثنين والأربعاء: 6:00 م – 9:00 م', confirmed: false },
    { key: 'dokkiMaps', label: 'رابط اللوكيشن (خرائط جوجل) — الدقي', value: '', placeholder: 'https://maps.app.goo.gl/...', confirmed: false },
    { key: 'onlineFee', label: 'سعر الاستشارة الأونلاين (30 دقيقة)', value: '500 ج.م', placeholder: 'مثال: 500 ج.م', confirmed: false },
    { key: 'onlineHours', label: 'أيام ومواعيد الاستشارة الأونلاين', value: 'الخميس والجمعة: 7:00 م – 10:00 م', placeholder: 'مثال: الخميس والجمعة: 7:00 م – 10:00 م', confirmed: false },
    { key: 'tiktokUrl', label: 'رابط حساب تيك توك الرسمي', value: 'https://www.tiktok.com/@a.hegazy22', placeholder: 'https://www.tiktok.com/@...', confirmed: true },
    { key: 'facebookUrl', label: 'رابط صفحة فيسبوك الرسمية', value: '', placeholder: 'https://facebook.com/...', confirmed: false },
    { key: 'instagramUrl', label: 'رابط حساب إنستجرام الرسمي', value: '', placeholder: 'https://instagram.com/...', confirmed: false },
    { key: 'youtubeUrl', label: 'رابط قناة يوتيوب الرسمية', value: '', placeholder: 'https://youtube.com/...', confirmed: false }
  ];

  function loadSiteConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(SITE_CFG_KEY) || 'null');
      if (saved && Array.isArray(saved.items) && saved.items.length) {
        const merged = DEFAULT_SITE_ITEMS.map((def) => {
          const old = saved.items.find((s) => s.key === def.key);
          return old ? { ...def, value: old.value, confirmed: Boolean(old.confirmed) } : { ...def };
        });
        return { launched: Boolean(saved.launched), items: merged };
      }
    } catch {}
    return { launched: false, items: JSON.parse(JSON.stringify(DEFAULT_SITE_ITEMS)) };
  }
  let siteConfigState = loadSiteConfig();
  function saveSiteConfig() {
    localStorage.setItem(SITE_CFG_KEY, JSON.stringify(siteConfigState));
    if (window.ClinicCloud && typeof window.ClinicCloud.savePublicConfig === 'function') {
      window.ClinicCloud.savePublicConfig(siteConfigState, db?.hospitals || null).catch(() => {});
    }
    renderSiteConfig();
  }

  function renderSiteConfig() {
    const body = document.getElementById('siteConfigBody');
    const prog = document.getElementById('siteConfigProgress');
    const topAct = document.getElementById('siteConfigTopActions');
    if (!body || !prog || !topAct) return;

    const total = siteConfigState.items.length;
    const done = siteConfigState.items.filter((i) => i.confirmed).length;
    const allConfirmed = done === total;
    if (allConfirmed && !siteConfigState.launched) {
      siteConfigState.launched = true;
      localStorage.setItem(SITE_CFG_KEY, JSON.stringify(siteConfigState));
    }

    prog.innerHTML = siteConfigState.launched
      ? `<div class="alert-chip ok" style="background:var(--ok-bg); color:var(--ok-ink); border-color:rgba(4,120,87,0.3);"><span>✅</span><div><strong>الموقع معتمد رسمياً بالكامل (${done}/${total})</strong> — تم إخفاء أزرار «مؤكد» تلقائياً وأصبح متاحاً زر <strong>«✏️ تعديل»</strong> فقط لتحديث أي بيان مستقبلاً.</div></div>`
      : `<div class="alert-chip warn" style="background:var(--warn-bg); color:var(--warn-ink); border-color:rgba(180,83,9,0.3);"><span>⏳</span><div>تم اعتماد <strong>${done} من ${total}</strong> بيانات رسمية — أدخل كل بيان حقيقي واضغط <strong>«✓ مؤكد»</strong> لتحويله من مؤقت إلى بيان رسمي.</div></div>`;

    topAct.innerHTML = siteConfigState.launched
      ? `<span class="pill pill-ok">✓ وضع التشغيل الرسمي (تعديل فقط)</span>`
      : `<button type="button" class="btn btn-teal btn-sm" id="confirmAllSiteBtn" ${done === 0 ? '' : ''}>✓ اعتماد اكتمال كامل الموقع</button>`;

    body.innerHTML = siteConfigState.items.map((item, idx) => `<tr>
      <td><strong>${item.label}</strong></td>
      <td><input type="text" class="input-sm js-sc-input" data-idx="${idx}" value="${String(item.value || '').replace(/"/g, '&quot;')}" placeholder="${item.placeholder || ''}" style="width:100%; min-width:220px;" ${item.confirmed ? 'readonly' : ''} /></td>
      <td><span class="pill ${item.confirmed ? 'pill-ok' : 'pill-warn'}">${item.confirmed ? 'مؤكد رسمياً ✓' : 'مؤقت (نموذج)'}</span></td>
      <td style="display:flex; gap:6px; flex-wrap:wrap;">
        ${!siteConfigState.launched && !item.confirmed ? `<button type="button" class="btn btn-teal btn-sm js-sc-confirm" data-idx="${idx}">✓ مؤكد</button>` : ''}
        <button type="button" class="btn btn-outline btn-sm js-sc-edit" data-idx="${idx}">✏️ تعديل</button>
      </td>
    </tr>`).join('');

    document.getElementById('confirmAllSiteBtn')?.addEventListener('click', () => {
      if (confirm('هل تريد اعتماد جميع البيانات الحالية كبيانات رسمية نهائية وإخفاء أزرار «مؤكد» لإبقاء زر «تعديل» فقط؟')) {
        siteConfigState.items.forEach((i) => { i.confirmed = true; });
        siteConfigState.launched = true;
        saveSiteConfig();
      }
    });
  }

  document.getElementById('siteConfigBody')?.addEventListener('input', (e) => {
    if (e.target.classList.contains('js-sc-input')) {
      const idx = Number(e.target.dataset.idx);
      siteConfigState.items[idx].value = e.target.value;
      localStorage.setItem(SITE_CFG_KEY, JSON.stringify(siteConfigState));
    }
  });
  document.getElementById('siteConfigBody')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-sc-confirm')) {
      const idx = Number(e.target.dataset.idx);
      const val = (siteConfigState.items[idx].value || '').trim();
      if (!val) { alert('يرجى إدخال البيان الحقيقي أولاً قبل الضغط على «مؤكد».'); return; }
      siteConfigState.items[idx].confirmed = true;
      saveSiteConfig();
    }
    if (e.target.classList.contains('js-sc-edit')) {
      const idx = Number(e.target.dataset.idx);
      const input = document.querySelector(`.js-sc-input[data-idx="${idx}"]`);
      if (input) {
        input.removeAttribute('readonly');
        input.focus();
        input.style.borderColor = 'var(--teal-600)';
      }
    }
  });

  // =========================================================================
  // Stage 3: Patient Portal Administration (Approve / Reject / Suspend / OTP)
  // =========================================================================
  const PORTAL_STORAGE_KEY = 'dr_hegazy_patient_portal_v1';
  function getPortalAccounts() {
    try {
      const list = JSON.parse(localStorage.getItem(PORTAL_STORAGE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch { return []; }
  }
  function savePortalAccounts(list) {
    try { localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(list)); } catch {}
    renderPatientPortalAdmin();
    updateBadges();
  }

  function renderPatientPortalAdmin() {
    const body = document.getElementById('portalAdminBody');
    if (!body) return;
    const list = getPortalAccounts();
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--ink-500); padding:24px;">لا توجد حسابات أو طلبات صفحات خاصة حالياً — افتح <a href="patient.html" target="_blank" style="color:var(--teal-700); text-decoration:underline;">بوابة المريض</a> لتجربة الحسابات النموذجية أو تسجيل طلب جديد.</td></tr>';
      return;
    }
    body.innerHTML = list.map((p) => {
      const stColor = p.status === 'مفعّل' ? '#0F766E' : p.status === 'قيد انتظار موافقة الإدارة' ? '#92400E' : '#B91C1C';
      const compInfo = p.companion
        ? `<div style="font-size:0.75rem; color:${p.companion.active === false ? '#B91C1C' : '#0F766E'}; margin-top:3px;">المرافق: ${p.companion.name} (${p.companion.relation}) — ${p.companion.phone} ${p.companion.active === false ? '[ملغي]' : '[مفعّل]'}</div>`
        : '';
      return `<tr>
        <td><strong>${p.name}</strong><div style="font-size:0.76rem; color:var(--ink-500);">كود: ${p.caseId || p.id} • موافقة: ${p.consentAt || '—'}</div>${compInfo}</td>
        <td>${p.phone}</td>
        <td><strong style="color:${stColor};">${p.status}</strong></td>
        <td>
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.82rem; cursor:pointer;">
            <input type="checkbox" class="js-portal-otp" data-id="${p.id}" ${p.requireOtp ? 'checked' : ''} />
            <span>كود OTP</span>
          </label>
        </td>
        <td style="font-size:0.82rem; color:var(--ink-600); max-width:220px;">${p.statusReason || '—'}</td>
        <td style="display:flex; gap:6px; flex-wrap:wrap;">
          ${p.status !== 'مفعّل' ? `<button type="button" class="btn btn-teal btn-sm js-portal-approve" data-id="${p.id}">موافقة وتفعيل</button>` : ''}
          ${p.status === 'مفعّل' ? `<button type="button" class="btn btn-wa btn-sm js-portal-send-notif" data-id="${p.id}">📨 إرسال تنبيه مختصر</button>` : ''}
          ${p.status === 'قيد انتظار موافقة الإدارة' ? `<button type="button" class="btn btn-outline btn-sm js-portal-reject" data-id="${p.id}">رفض مع سبب</button>` : ''}
          ${p.status === 'مفعّل' ? `<button type="button" class="btn btn-outline btn-sm js-portal-suspend" data-id="${p.id}" style="color:#B91C1C; border-color:#FECACA;">إيقاف الصفحة</button>` : ''}
        </td>
      </tr>`;
    }).join('');
  }

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-portal-approve')) {
      const id = e.target.dataset.id;
      const list = getPortalAccounts();
      const acc = list.find((p) => p.id === id);
      if (!acc) return;
      acc.status = 'مفعّل';
      acc.statusReason = '';
      acc.approvedBy = currentUser?.name || 'إدارة العيادة';
      acc.approvedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      if (!Array.isArray(acc.activityLog)) acc.activityLog = [];
      acc.activityLog.unshift({ time: acc.approvedAt, actor: acc.approvedBy, action: 'اعتماد وتفعيل الصفحة الخاصة للمريض' });
      savePortalAccounts(list);
    }
    if (e.target.classList.contains('js-portal-send-notif')) {
      const id = e.target.dataset.id;
      const list = getPortalAccounts();
      const acc = list.find((p) => p.id === id);
      if (!acc) return;
      const typeChoice = prompt('اختر رقم نوع التنبيه المختصر (بدون تفاصيل طبية حساسة):\n1) تأكيد الموعد والمكان\n2) تذكير قبل الموعد\n3) تحضير وصيام قبل العملية أو الكشف\n4) تغيير أو إلغاء الموعد\n5) تعليمات ومتابعة ما بعد العملية', '1');
      if (!typeChoice) return;
      const map = {
        '1': { key: 'confirm', title: 'تأكيد الموعد والمكان', body: 'تم تأكيد موعدك في عيادة د. أحمد حجازي. لمراجعة التفاصيل وتأكيد الحضور أو التعديل يُرجى الدخول إلى صفحتك الخاصة.' },
        '2': { key: 'reminder', title: 'تذكير قبل الموعد', body: 'تذكير لطيف بموعدك القادم في عيادة د. أحمد حجازي. يُرجى الدخول إلى صفحتك الخاصة لمراجعة التعليمات وتأكيد الحضور.' },
        '3': { key: 'prep', title: 'تحضير وصيام قبل العملية أو الكشف', body: 'توجد تعليمات تحضير وصيام محدثة لموعدك القادم بعيادة د. أحمد حجازي. يُرجى الدخول إلى صفحتك الخاصة للاطلاع عليها.' },
        '4': { key: 'change', title: 'تغيير أو إلغاء الموعد', body: 'يوجد تحديث بخصوص توقيت موعدك في عيادة د. أحمد حجازي. يُرجى الدخول إلى صفحتك الخاصة لمراجعة الموعد الجديد.' },
        '5': { key: 'postop', title: 'تعليمات ومتابعة ما بعد العملية', body: 'نتمنى لك تمام الشفاء. توجد تعليمات متابعة ما بعد العملية في صفحتك الخاصة بعيادة د. أحمد حجازي.' }
      };
      const picked = map[typeChoice.trim()] || map['1'];
      const rule = acc.notifPrefs?.rules?.[picked.key] || { target: 'patient', channel: 'واتساب' };
      const hasComp = Boolean(acc.companion && acc.companion.active !== false && acc.companion.phone);
      const targetPhone = rule.target === 'companion' && hasComp ? acc.companion.phone : acc.phone;
      const recLabel = rule.target === 'both' && hasComp ? 'المريض والمرافق معاً' : (rule.target === 'companion' && hasComp ? 'المرافق فقط' : 'المريض فقط');
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      if (!Array.isArray(acc.notifications)) acc.notifications = [];
      acc.notifications.unshift({
        id: 'NTF-' + String(Date.now()).slice(-4),
        type: picked.title,
        date: nowStr,
        channel: rule.channel || 'واتساب',
        recipientLabel: recLabel,
        text: picked.body,
        response: ''
      });
      if (!Array.isArray(acc.activityLog)) acc.activityLog = [];
      acc.activityLog.unshift({ time: nowStr, actor: currentUser?.name || 'إدارة العيادة', action: `إرسال تنبيه «${picked.title}» (${rule.channel}) إلى: ${recLabel}` });
      savePortalAccounts(list);
      const waText = encodeURIComponent(`عيادة د. أحمد حجازي:\n${picked.body}\nرابط صفحتك الخاصة: https://usamamostafa.github.io/dr-ahmed-hegazy-clinic/patient.html`);
      window.open(`https://wa.me/${cleanPhone(targetPhone)}?text=${waText}`, '_blank', 'noopener,noreferrer');
    }
    if (e.target.classList.contains('js-portal-reject')) {
      const id = e.target.dataset.id;
      const reason = prompt('أدخل سبب رفض تفعيل الصفحة الخاصة (سيظهر للمريض مع طريقة التواصل):', 'يُرجى تأكيد بيانات الملف مع منسق العيادة أولاً.');
      if (reason === null) return;
      const list = getPortalAccounts();
      const acc = list.find((p) => p.id === id);
      if (!acc) return;
      acc.status = 'مرفوض';
      acc.statusReason = reason.trim() || 'يُرجى التواصل مع إدارة العيادة.';
      if (!Array.isArray(acc.activityLog)) acc.activityLog = [];
      acc.activityLog.unshift({ time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: currentUser?.name || 'إدارة العيادة', action: `رفض طلب التفعيل — السبب: ${acc.statusReason}` });
      savePortalAccounts(list);
    }
    if (e.target.classList.contains('js-portal-suspend')) {
      const id = e.target.dataset.id;
      const reason = prompt('أدخل سبب إيقاف الصفحة الخاصة مؤقتاً (سيظهر للمريض):', 'إيقاف مؤقت لحين تحديث بيانات التواصل مع إدارة العيادة.');
      if (reason === null) return;
      const list = getPortalAccounts();
      const acc = list.find((p) => p.id === id);
      if (!acc) return;
      acc.status = 'موقوف';
      acc.statusReason = reason.trim() || 'إيقاف مؤقت من إدارة العيادة.';
      if (!Array.isArray(acc.activityLog)) acc.activityLog = [];
      acc.activityLog.unshift({ time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: currentUser?.name || 'إدارة العيادة', action: `إيقاف الصفحة الخاصة — السبب: ${acc.statusReason}` });
      savePortalAccounts(list);
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('js-portal-otp')) {
      const id = e.target.dataset.id;
      const list = getPortalAccounts();
      const acc = list.find((p) => p.id === id);
      if (!acc) return;
      acc.requireOtp = e.target.checked;
      savePortalAccounts(list);
    }
  });

  // Auto-enter if already verified in current session
  if (currentUser) {
    enterDashboard();
  } else {
    updateSyncPill();
  }
})();
