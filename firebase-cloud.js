/* ==========================================================================
   Dr. Ahmed Hegazy Clinic — Firebase Auth + Firestore Enterprise Cloud Sync
   Database: dr-ahmed-hegazy-db (Project: dr-ahmed-hegazy)
   ========================================================================== */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let app = null;
let auth = null;
let db = null;
let currentAuthUser = null;
let activeUnsubs = [];

function normalizeLocalhost() {
  try {
    const u = new URL(window.location.href);
    if (u.hostname === '127.0.0.1') {
      u.hostname = 'localhost';
      window.location.replace(u.toString());
      return true;
    }
  } catch {}
  return false;
}

function handleFirestoreError(error, operationType, path) {
  const u = auth?.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid || null,
      email: u?.email || null,
      emailVerified: u?.emailVerified || null,
      isAnonymous: u?.isAnonymous || null,
      tenantId: u?.tenantId || null,
      providerInfo: (u?.providerData || []).map((p) => ({
        providerId: p.providerId || null,
        email: p.email || null
      }))
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

async function initFirebase() {
  if (app && db && auth) return { app, auth, db };
  const resp = await fetch('firebase-applet-config.json?v=1', { cache: 'no-store' });
  const cfg = await resp.json();
  app = initializeApp(cfg);
  auth = getAuth(app);
  db = getFirestore(app, cfg.firestoreDatabaseId || 'dr-ahmed-hegazy-db');
  return { app, auth, db };
}

async function signInWithGoogle() {
  if (normalizeLocalhost()) return null;
  await initFirebase();
  const provider = new GoogleAuthProvider();
  try {
    const res = await signInWithPopup(auth, provider);
    currentAuthUser = res.user;
    return res.user;
  } catch (err) {
    const code = err?.code || '';
    if (['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/unauthorized-domain'].includes(code)) {
      const linkUrl = new URL(window.location.href).toString();
      const box = document.getElementById('cloudAuthFallback');
      if (box) {
        box.style.display = 'block';
        box.innerHTML = `تعذّر فتح نافذة تسجيل الدخول داخل هذا العرض. <a href="${linkUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; font-weight:800;">افتح الصفحة في المتصفح لتسجيل الدخول</a>`;
      }
    }
    throw err;
  }
}

async function signOutGoogle() {
  await initFirebase();
  activeUnsubs.forEach((u) => { try { u(); } catch {} });
  activeUnsubs = [];
  await signOut(auth);
  currentAuthUser = null;
}

// Public Config Sync (Readable on Public Website without Sign-In)
async function loadPublicConfigToLocal() {
  try {
    await initFirebase();
    const cfgSnap = await getDoc(doc(db, 'public_config', 'siteConfig'));
    if (cfgSnap.exists()) {
      localStorage.setItem('dr_hegazy_official_site_cfg_v1', JSON.stringify(cfgSnap.data()));
    }
    const hospSnap = await getDoc(doc(db, 'public_config', 'hospitals'));
    if (hospSnap.exists() && Array.isArray(hospSnap.data().hospitals)) {
      const localDb = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v3') || '{}') || {};
      localDb.hospitals = hospSnap.data().hospitals;
      localStorage.setItem('dr_hegazy_clinic_db_v3', JSON.stringify(localDb));
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'public_config');
    return false;
  }
}

async function savePublicConfig(siteCfgObj, hospitalsArr) {
  await initFirebase();
  if (!auth.currentUser) return false;
  const now = new Date().toISOString();
  const by = auth.currentUser.email || auth.currentUser.uid;
  try {
    if (siteCfgObj) {
      await setDoc(doc(db, 'public_config', 'siteConfig'), {
        ...siteCfgObj,
        updatedAt: now,
        updatedBy: by
      }, { merge: true });
    }
    if (Array.isArray(hospitalsArr)) {
      await setDoc(doc(db, 'public_config', 'hospitals'), {
        hospitals: hospitalsArr,
        updatedAt: now,
        updatedBy: by
      }, { merge: true });
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'public_config');
    return false;
  }
}

// Save Appointment to Firestore (Deferred Google Sign-In on Save)
async function saveAppointmentCloud(appt) {
  await initFirebase();
  let user = auth.currentUser;
  if (!user) user = await signInWithGoogle();
  if (!user) return false;
  const payload = {
    id: String(appt.id),
    ownerUid: user.uid,
    createdAt: String(appt.createdAt || new Date().toISOString().slice(0, 10)),
    name: String(appt.name || '').slice(0, 120),
    phone: String(appt.phone || '').slice(0, 30),
    email: String(appt.email || user.email || '').slice(0, 320),
    branch: String(appt.branch || '').slice(0, 120),
    specialty: String(appt.specialty || '').slice(0, 120),
    preferredDate: String(appt.preferredDate || '').slice(0, 120),
    fee: String(appt.fee || '500 ج.م').slice(0, 120),
    notes: String(appt.notes || '').slice(0, 1000),
    status: 'جديد'
  };
  try {
    await setDoc(doc(db, 'appointments', payload.id), payload);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `appointments/${payload.id}`);
    return false;
  }
}

// Save Pre-Visit Report to Firestore
async function saveReportCloud(rep) {
  await initFirebase();
  let user = auth.currentUser;
  if (!user) user = await signInWithGoogle();
  if (!user) return false;
  const payload = {
    id: String(rep.id),
    ownerUid: user.uid,
    bookingRef: String(rep.bookingRef || '').slice(0, 40),
    category: String(rep.category || 'أشعة').slice(0, 80),
    examDate: String(rep.examDate || '').slice(0, 20),
    note: String(rep.note || '').slice(0, 500),
    fileName: String(rep.fileName || 'report').slice(0, 200),
    fileType: String(rep.fileType || 'application/pdf').slice(0, 80),
    sizeLabel: String(rep.sizeLabel || '').slice(0, 40),
    uploadedAt: String(rep.uploadedAt || new Date().toISOString().slice(0, 16).replace('T', ' ')),
    status: 'اترفع',
    deleteRequested: false,
    dataUrl: String(rep.dataUrl || '').slice(0, 750000)
  };
  try {
    await setDoc(doc(db, 'patient_reports', payload.id), payload);
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `patient_reports/${payload.id}`);
    return false;
  }
}

// Clinic Staff Verification & Full Cloud Sync for Dashboard
async function verifyStaffRole(user) {
  await initFirebase();
  if (!user || !user.email) return null;
  const emailLower = user.email.toLowerCase();
  if (emailLower === 'usama.mostafa@gmail.com') {
    return { email: emailLower, name: user.displayName || 'إدارة النظام (د. أحمد حجازي)', role: 'doctor', active: true };
  }
  try {
    const snap = await getDoc(doc(db, 'staff_roles', emailLower));
    if (snap.exists() && snap.data().active === true) {
      return snap.data();
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `staff_roles/${emailLower}`);
    return null;
  }
}

async function syncClinicDashboardFromCloud() {
  await initFirebase();
  if (!auth.currentUser) return null;
  try {
    const mainSnap = await getDoc(doc(db, 'clinic_records', 'main'));
    const apptsSnap = await getDocs(collection(db, 'appointments'));
    const reportsSnap = await getDocs(collection(db, 'patient_reports'));
    const portalsSnap = await getDocs(collection(db, 'patient_portals'));
    const cfgSnap = await getDoc(doc(db, 'public_config', 'siteConfig'));

    const cloudAppts = apptsSnap.docs.map((d) => d.data());
    const cloudReports = reportsSnap.docs.map((d) => d.data());
    const cloudPortals = portalsSnap.docs.map((d) => d.data());

    const localDb = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v3') || '{}') || {};
    const mergedDb = mainSnap.exists() ? { ...localDb, ...mainSnap.data() } : localDb;
    if (cloudAppts.length) {
      const byId = new Map((mergedDb.appointments || []).map((a) => [a.id, a]));
      cloudAppts.forEach((a) => byId.set(a.id, a));
      mergedDb.appointments = Array.from(byId.values());
    }
    localStorage.setItem('dr_hegazy_clinic_db_v3', JSON.stringify(mergedDb));

    if (cloudReports.length) {
      localStorage.setItem('dr_hegazy_patient_reports_v1', JSON.stringify(cloudReports));
    }
    if (cloudPortals.length) {
      localStorage.setItem('dr_hegazy_patient_portal_v1', JSON.stringify(cloudPortals));
    }
    if (cfgSnap.exists()) {
      localStorage.setItem('dr_hegazy_official_site_cfg_v1', JSON.stringify(cfgSnap.data()));
    }
    return { db: mergedDb, reports: cloudReports, portals: cloudPortals };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'clinic_records');
    return null;
  }
}

async function pushClinicDashboardToCloud(dbObj, siteCfgObj) {
  await initFirebase();
  if (!auth.currentUser) return false;
  try {
    const now = new Date().toISOString();
    await setDoc(doc(db, 'clinic_records', 'main'), {
      ...dbObj,
      updatedAt: now,
      updatedBy: auth.currentUser.email || auth.currentUser.uid
    }, { merge: true });
    if (dbObj?.hospitals || siteCfgObj) {
      await savePublicConfig(siteCfgObj || null, dbObj?.hospitals || null);
    }
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'clinic_records/main');
    return false;
  }
}

// Patient Portal Cloud Sync
async function loadOrCreatePatientPortalCloud(user) {
  await initFirebase();
  if (!user) return null;
  const ref = doc(db, 'patient_portals', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data();
    const newProfile = {
      uid: user.uid,
      id: user.uid,
      caseId: 'PT-' + user.uid.slice(0, 6).toUpperCase(),
      name: user.displayName || 'مريض جديد',
      email: user.email || '',
      phone: '',
      status: 'قيد انتظار موافقة الإدارة',
      statusReason: '',
      companionEmail: '',
      companionActive: false,
      consentAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      notifications: [],
      activityLog: [{ time: new Date().toISOString().slice(0, 16).replace('T', ' '), actor: user.displayName || user.email, action: 'إنشاء حساب صفحة خاصة مؤمّنة بحساب جوجل' }]
    };
    await setDoc(ref, newProfile);
    return newProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `patient_portals/${user.uid}`);
    return null;
  }
}

async function subscribeClinicAppointments(onChange) {
  await initFirebase();
  if (!auth.currentUser) return null;
  const unsub = onSnapshot(collection(db, 'appointments'), (snap) => {
    const cloudAppts = snap.docs.map((d) => d.data());
    try {
      const localDb = JSON.parse(localStorage.getItem('dr_hegazy_clinic_db_v3') || '{}') || {};
      const byId = new Map((localDb.appointments || []).map((a) => [a.id, a]));
      cloudAppts.forEach((a) => byId.set(a.id, a));
      const merged = Array.from(byId.values()).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      localDb.appointments = merged;
      localStorage.setItem('dr_hegazy_clinic_db_v3', JSON.stringify(localDb));
      if (typeof onChange === 'function') onChange(merged);
    } catch {}
  }, (err) => {
    handleFirestoreError(err, OperationType.LIST, 'appointments');
  });
  activeUnsubs.push(unsub);
  return unsub;
}

async function updateAppointmentStatusCloud(apptId, status, extra = {}) {
  await initFirebase();
  if (!auth.currentUser || !apptId) return false;
  try {
    const patch = { status: String(status) };
    if (typeof extra.proposedSchedule === 'string') patch.proposedSchedule = extra.proposedSchedule.slice(0, 160);
    if (typeof extra.staffReplyNote === 'string') patch.staffReplyNote = extra.staffReplyNote.slice(0, 500);
    if (typeof extra.companionPhone === 'string') patch.companionPhone = extra.companionPhone.slice(0, 30);
    await setDoc(doc(db, 'appointments', String(apptId)), patch, { merge: true });
    return true;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `appointments/${apptId}`);
    return false;
  }
}

window.ClinicCloud = {
  initFirebase,
  signInWithGoogle,
  signOutGoogle,
  loadPublicConfigToLocal,
  savePublicConfig,
  saveAppointmentCloud,
  updateAppointmentStatusCloud,
  saveReportCloud,
  verifyStaffRole,
  syncClinicDashboardFromCloud,
  pushClinicDashboardToCloud,
  subscribeClinicAppointments,
  loadOrCreatePatientPortalCloud,
  onAuthChange: async (cb) => {
    await initFirebase();
    const unsub = onAuthStateChanged(auth, (u) => {
      currentAuthUser = u;
      cb(u);
    });
    activeUnsubs.push(unsub);
    return unsub;
  },
  getCurrentUser: () => currentAuthUser
};

// Auto-load public config & notify listeners of live Firebase Auth state
initFirebase().then(() => {
  onAuthStateChanged(auth, (u) => {
    currentAuthUser = u;
    window.dispatchEvent(new CustomEvent('clinic-cloud-auth', { detail: { user: u } }));
  });
  window.dispatchEvent(new CustomEvent('clinic-cloud-ready', { detail: { user: currentAuthUser } }));
  if (document.getElementById('bookingForm')) {
    loadPublicConfigToLocal();
  }
}).catch(() => {});
