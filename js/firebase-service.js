// Firebase Authentication (Google Login) & Cloud Firestore Database Service
// Project: vetpet-3eae1
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  getDocs,
  query,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getDatabase,
  ref as rtdbRef,
  set as rtdbSet,
  update as rtdbUpdate,
  onValue as rtdbOnValue,
  onDisconnect as rtdbOnDisconnect,
  remove as rtdbRemove
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// User-provided Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAvHyrsJQcHZ2FnQE57iucxTkJrIcRmBQc",
  authDomain: "vetpet-3eae1.firebaseapp.com",
  databaseURL: "https://vetpet-3eae1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vetpet-3eae1",
  storageBucket: "vetpet-3eae1.firebasestorage.app",
  messagingSenderId: "835089118656",
  appId: "1:835089118656:web:aaca1c27cff03f9b56c425",
  measurementId: "G-ESVTLDDJXZ"
};

// Initialize Firebase App, Analytics, Auth & Firestore
const app = initializeApp(firebaseConfig);
isAnalyticsSupported().then((yes) => {
  if (yes) getAnalytics(app);
}).catch(() => {});

const auth = getAuth(app);
auth.languageCode = 'th';
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

const db = getFirestore(app);
let rtdb = null;
try {
  rtdb = getDatabase(app);
} catch (e) {
  console.warn('RTDB not initialized:', e);
}

class FirebaseVetService {
  constructor() {
    this.currentUser = null;
    this.isSaving = false;
    this.saveDebounceTimer = null;
    this.lastLeaderboardFetchAt = 0;
    this.cachedParkVisitors = null;
    this.lastParkFetchAt = 0;
    this.parkUnsub = null;
    this.lastPosPushAt = 0;
    this.initAuthListener();
  }

  setSyncStatus(text, color = '#4a8754') {
    const el = document.getElementById('ui-cloud-status');
    if (el) {
      el.textContent = text;
      el.style.color = color;
    }
  }

  initAuthListener() {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        const providerPhoto =
          (Array.isArray(user.providerData) && user.providerData.find((p) => p && p.photoURL)?.photoURL) || '';
        this.currentUser = {
          uid: user.uid,
          displayName: user.displayName || user.email || 'นิสิตสัตวแพทย์',
          email: user.email || '',
          photoURL: user.photoURL || providerPhoto || ''
        };
        await this.onUserAuthenticated(this.currentUser);
      } else {
        // Check if there is an active fallback session only if explicitly used
        const savedFallback = sessionStorage.getItem('vetsim_fallback_user');
        if (savedFallback) {
          this.currentUser = JSON.parse(savedFallback);
          await this.onUserAuthenticated(this.currentUser);
        } else {
          this.currentUser = null;
          this.showLoginOverlay(true);
        }
      }
    });
  }

  showLoginOverlay(show) {
    const overlay = document.getElementById('auth-overlay');
    if (!overlay) return;
    if (show) {
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
    }
  }

  buildFallbackAvatarSvg(displayName) {
    const initial = ((displayName || 'V').trim().charAt(0) || 'V').toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="32" fill="#c86d44"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Prompt, sans-serif" font-size="28" font-weight="700">${initial}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  updateUserHUD(user) {
    const nameEl = document.getElementById('ui-user-name');
    const avatarEl = document.getElementById('ui-user-avatar');
    const name = user.displayName || user.email || 'นิสิตสัตวแพทย์';
    if (nameEl) {
      nameEl.textContent = name;
    }
    if (avatarEl) {
      const fallbackSvg = this.buildFallbackAvatarSvg(name);
      avatarEl.referrerPolicy = 'no-referrer';
      avatarEl.onerror = () => {
        avatarEl.onerror = null;
        avatarEl.src = fallbackSvg;
      };
      avatarEl.src = user.photoURL || fallbackSvg;
      avatarEl.style.display = 'block';
    }
  }

  async signInWithGoogle() {
    const errBox = document.getElementById('auth-error-msg');
    const btn = document.getElementById('btn-google-login');
    if (errBox) errBox.style.display = 'none';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ กำลังเชื่อมต่อ Google Account...';
    }

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      if (err.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      if (errBox) {
        errBox.style.display = 'block';
        let hint = `ไม่สามารถเข้าสู่ระบบด้วย Google ได้ (${err.code || err.message})`;
        if (err.code === 'auth/operation-not-allowed') {
          hint = `⚠️ กรุณาเปิดใช้งาน Google Sign-In ใน Firebase Console (Authentication -> Sign-in method -> Google -> Enable) ของโปรเจกต์ vetpet-3eae1 หรือเข้าใช้งานด้วยรหัสนิสิตด้านล่างเพื่อบันทึกเข้า Firestore ได้ทันที`;
        } else if (err.code === 'auth/unauthorized-domain') {
          hint = `⚠️ โดเมนปัจจุบัน (${window.location.hostname}) ยังไม่ได้เพิ่มใน Firebase Console (Authentication -> Settings -> Authorized domains) สามารถเข้าใช้งานด้วยรหัสนิสิตด้านล่างเพื่อเชื่อมฐานข้อมูล Firestore ได้ทันที`;
        }
        errBox.innerHTML = hint;
      }

      const fallbackBox = document.getElementById('auth-fallback-box');
      if (fallbackBox) fallbackBox.style.display = 'flex';
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
          เข้าสู่ระบบด้วยบัญชี Google (Google Login)
        `;
      }
    }
  }

  async signInWithStudentIdFallback(studentId, studentName) {
    const cleanId = studentId.trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) return;
    const userObj = {
      uid: `stu_${cleanId}`,
      displayName: studentName.trim() || `นิสิต ${cleanId}`,
      email: `${cleanId}@student.vet`,
      photoURL: ''
    };
    sessionStorage.setItem('vetsim_fallback_user', JSON.stringify(userObj));
    this.currentUser = userObj;
    await this.onUserAuthenticated(userObj);
  }

  async logout() {
    sessionStorage.removeItem('vetsim_fallback_user');
    try {
      await signOut(auth);
    } catch (e) {}
    this.currentUser = null;
    this.showLoginOverlay(true);
  }

  async onUserAuthenticated(user) {
    this.updateUserHUD(user);
    this.showLoginOverlay(false);
    this.setSyncStatus('⏳ กำลังดึงข้อมูลเคสจากฐานข้อมูล...', '#fbbf24');

    // Wait briefly if window.vetGame is still initializing
    let retries = 0;
    while (!window.vetGame && retries < 20) {
      await new Promise((r) => setTimeout(r, 100));
      retries++;
    }
    if (!window.vetGame) return;

    try {
      const ref = doc(db, 'vet_students', user.uid);
      const snap = await getDoc(ref);

      if (snap.exists() && snap.data()?.gameState) {
        const cloudData = snap.data();
        if (this.currentUser) {
          this.currentUser.isAdmin = cloudData.isAdmin === true;
        }
        window.vetGame.loadFromCloudState(cloudData.gameState, user);
        this.setSyncStatus('☁️ ดึงข้อมูลเคสจาก Firebase สำเร็จ', '#4ade80');
        window.vetGame.showToast(
          `👋 ยินดีต้อนรับกลับ <strong>${user.displayName}</strong>! โหลดข้อมูลเคส <strong>${cloudData.gameState.caseHn}</strong> (อายุ ${cloudData.gameState.ageWeeks} สัปดาห์) จากฐานข้อมูลแล้ว`,
          'success'
        );
      } else {
        // Check local backup first or create deterministic new case for this user UID
        const localBackup = localStorage.getItem(`vetsim_state_${user.uid}`);
        if (localBackup) {
          const parsed = JSON.parse(localBackup);
          window.vetGame.loadFromCloudState(parsed, user);
        } else {
          window.vetGame.initNewPatientCase(user.uid);
          window.vetGame.renderVaccinesGrid();
          window.vetGame.syncAllUI();
        }
        await this.saveStudentStateNow(window.vetGame.state);
        window.vetGame.showToast(
          `🎉 สร้างแฟ้มประวัติลูกสุนัขเฉพาะประจำตัวของ <strong>${user.displayName}</strong> (${window.vetGame.state.caseHn}) และบันทึกลงฐานข้อมูล Firebase แล้ว!`,
          'success'
        );
      }
    } catch (err) {
      console.warn('Firestore Load Warning:', err);
      const localBackup = localStorage.getItem(`vetsim_state_${user.uid}`);
      if (localBackup) {
        window.vetGame.loadFromCloudState(JSON.parse(localBackup), user);
        this.setSyncStatus('💾 โหลดข้อมูลสำรองในเครื่อง (รอสิทธิ์ Firestore)', '#fbbf24');
      } else {
        window.vetGame.initNewPatientCase(user.uid);
        window.vetGame.renderVaccinesGrid();
        window.vetGame.syncAllUI();
        this.saveStudentState(window.vetGame.state);
      }
    }

    this.refreshClassLeaderboard();
  }

  // Debounced auto-save to Firestore + LocalStorage
  saveStudentState(state) {
    if (!this.currentUser || !state) return;

    try {
      localStorage.setItem(`vetsim_state_${this.currentUser.uid}`, JSON.stringify(state));
    } catch (e) {}

    this.setSyncStatus('⏳ กำลังซิงก์ฐานข้อมูล...', '#fbbf24');
    if (this.saveDebounceTimer) clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => {
      this.saveStudentStateNow(state);
    }, 2500);
  }

  async saveStudentStateNow(state) {
    if (!this.currentUser || !state) return;

    try {
      const ref = doc(db, 'vet_students', this.currentUser.uid);
      const payload = {
        uid: this.currentUser.uid,
        displayName: this.currentUser.displayName,
        email: this.currentUser.email,
        photoURL: this.currentUser.photoURL,
        caseHn: state.caseHn,
        ageWeeks: state.ageWeeks,
        weightKg: state.weightKg,
        bcs: state.bcs,
        score: state.score,
        budget: state.budget,
        totalSpent: state.totalSpent,
        expenses: state.expenses,
        activeDiseaseId: state.activeDiseaseId,
        completedVaccinesCount: (state.completedVaccines || []).length,
        profileSummary: {
          maternal: state.profile?.maternal?.title || '',
          genetics: state.profile?.genetics?.title || '',
          environment: state.profile?.environment?.title || ''
        },
        gameState: JSON.parse(JSON.stringify(state)),
        updatedAt: serverTimestamp(),
        updatedAtIso: new Date().toISOString()
      };

      await setDoc(ref, payload, { merge: true });
      this.setSyncStatus('☁️ บันทึกลง Firebase Cloud แล้ว', '#4ade80');
    } catch (err) {
      console.warn('Firestore Save Error:', err);
      this.setSyncStatus('💾 บันทึกในเครื่องแล้ว (ตรวจสอบ Firestore Rules)', '#fbbf24');
    }
  }

  async logClinicalHistoryEvent(eventType, details) {
    if (!this.currentUser) return;
    try {
      await addDoc(collection(db, 'vet_clinical_logs'), {
        uid: this.currentUser.uid,
        displayName: this.currentUser.displayName,
        email: this.currentUser.email,
        caseHn: window.vetGame?.state?.caseHn || '',
        ageWeeks: window.vetGame?.state?.ageWeeks || 0,
        eventType,
        details,
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Could not write clinical log to Firestore:', e);
    }
  }

  joinParkRealtime(petPayload, onPlayersUpdate) {
    if (!rtdb || !this.currentUser) return false;
    try {
      const uid = this.currentUser.uid;
      const myRef = rtdbRef(rtdb, `park_players/${uid}`);
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnX = +(Math.cos(spawnAngle) * 1.4).toFixed(2);
      const spawnZ = +(Math.sin(spawnAngle) * 1.4).toFixed(2);
      if (window.vetGame?.dog3D?.parkPetPos) {
        window.vetGame.dog3D.parkPetPos.set(spawnX, 0, spawnZ);
      }
      rtdbSet(myRef, {
        uid,
        ownerName: this.currentUser.displayName || 'เพื่อนร่วมชั้น',
        petName: petPayload.petName || 'น้องหมา Lucky',
        species: petPayload.species || 'dog',
        breedId: petPayload.breedId || 'golden',
        breedName: petPayload.breedName || 'โกลเด้น',
        ageWeeks: petPayload.ageWeeks ?? 0,
        activeDiseaseId: petPayload.activeDiseaseId || 'healthy',
        x: spawnX,
        z: spawnZ,
        updatedAt: Date.now()
      }).catch((e) => console.warn('RTDB park join warning:', e));

      try {
        rtdbOnDisconnect(myRef).remove();
      } catch (e) {}

      if (this.parkUnsub) {
        this.parkUnsub();
        this.parkUnsub = null;
      }

      const allRef = rtdbRef(rtdb, 'park_players');
      this.parkUnsub = rtdbOnValue(
        allRef,
        (snap) => {
          const val = snap.val() || {};
          const others = Object.values(val).filter(
            (p) => p && p.uid && p.uid !== uid
          );
          if (onPlayersUpdate) onPlayersUpdate(others);
        },
        (err) => {
          console.warn('RTDB park listen error:', err);
        }
      );
      return true;
    } catch (e) {
      console.warn('RTDB unavailable:', e);
      return false;
    }
  }

  updateParkPosition(x, z) {
    if (!rtdb || !this.currentUser) return;
    const now = Date.now();
    if (now - this.lastPosPushAt < 500) return;
    this.lastPosPushAt = now;
    try {
      const myRef = rtdbRef(rtdb, `park_players/${this.currentUser.uid}`);
      rtdbUpdate(myRef, {
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        updatedAt: now
      }).catch(() => {});
    } catch (e) {}
  }

  updateParkEmote(emote) {
    if (!rtdb || !this.currentUser) return;
    try {
      const myRef = rtdbRef(rtdb, `park_players/${this.currentUser.uid}`);
      rtdbUpdate(myRef, {
        emote,
        emoteAt: Date.now()
      }).catch(() => {});
    } catch (e) {}
  }

  updateParkPetProfile(petPayload) {
    if (!rtdb || !this.currentUser) return;
    try {
      const myRef = rtdbRef(rtdb, `park_players/${this.currentUser.uid}`);
      rtdbUpdate(myRef, {
        petName: petPayload.petName || 'น้องสัตว์เลี้ยง',
        species: petPayload.species || 'dog',
        breedId: petPayload.breedId || 'golden',
        breedName: petPayload.breedName || 'โกลเด้น',
        ageWeeks: petPayload.ageWeeks ?? 0,
        activeDiseaseId: petPayload.activeDiseaseId || 'healthy',
        updatedAt: Date.now()
      }).catch(() => {});
    } catch (e) {}
  }

  leaveParkRealtime() {
    if (this.parkUnsub) {
      this.parkUnsub();
      this.parkUnsub = null;
    }
    if (rtdb && this.currentUser) {
      try {
        rtdbRemove(rtdbRef(rtdb, `park_players/${this.currentUser.uid}`)).catch(() => {});
      } catch (e) {}
    }
  }

  async fetchSpeciesRankings(speciesKey = 'dog') {
    const now = Date.now();
    if (!this.cachedRankingDocs || now - (this.lastRankingFetchAt || 0) > 300000) {
      try {
        const snap = await getDocs(query(collection(db, 'vet_students'), limit(40)));
        this.cachedRankingDocs = [];
        snap.forEach((d) => this.cachedRankingDocs.push(d.data()));
        this.lastRankingFetchAt = Date.now();
      } catch (e) {
        this.cachedRankingDocs = [];
      }
    }

    const entries = [];
    (this.cachedRankingDocs || []).forEach((docData) => {
      const gs = docData.gameState || {};
      const petsMap = { ...(gs.allPetsState || {}) };
      if (gs.species) petsMap[gs.species] = gs;
      const pet = petsMap[speciesKey];
      if (pet) {
        entries.push({
          ownerName: docData.displayName || 'นิสิต',
          petName: pet.petName || 'น้องสัตว์เลี้ยง',
          breedName: pet.breed?.shortName || speciesKey,
          ageWeeks: pet.ageWeeks ?? 0,
          score: pet.score ?? docData.score ?? 0
        });
      }
    });

    entries.sort((a, b) => (b.score - a.score) || (b.ageWeeks - a.ageWeeks));
    return entries.slice(0, 10);
  }

  async fetchParkNeighbors(force = false) {
    const now = Date.now();
    // 5-minute cache to keep Firestore reads low for ~100 concurrent students
    if (!force && this.cachedParkVisitors && now - this.lastParkFetchAt < 300000) {
      return this.cachedParkVisitors;
    }

    const fallbackNeighbors = [
      { uid: 'npc_1', ownerName: 'พี่หมอเมย์', petName: 'ถุงทอง', species: 'dog', breedId: 'corgi', breedName: 'คอร์กี้', ageWeeks: 28, activeDiseaseId: 'healthy' },
      { uid: 'npc_2', ownerName: 'นิสิตต้นข้าว', petName: 'สโนว์', species: 'dog', breedId: 'husky', breedName: 'ฮัสกี้', ageWeeks: 64, activeDiseaseId: 'otitis_externa' },
      { uid: 'npc_3', ownerName: 'นิสิตใบเฟิร์น', petName: 'ส้มจี๊ด', species: 'cat', breedId: null, breedName: 'แมวส้ม', ageWeeks: 40, activeDiseaseId: 'healthy' },
      { uid: 'npc_4', ownerName: 'นิสิตภีม', petName: 'ปุยฝ้าย', species: 'rabbit', breedId: null, breedName: 'กระต่าย', ageWeeks: 18, activeDiseaseId: 'healthy' }
    ];

    try {
      const q = query(collection(db, 'vet_students'), limit(24));
      const snap = await getDocs(q);
      const list = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (!d || (this.currentUser && d.uid === this.currentUser.uid)) return;
        const gs = d.gameState || {};
        const sp = gs.species || 'dog';
        const breedObj = gs.breed || null;
        list.push({
          uid: d.uid,
          ownerName: d.displayName || 'เพื่อนร่วมชั้น',
          petName: gs.petName || (sp === 'cat' ? 'น้องแมว Mochi' : sp === 'rabbit' ? 'น้องกระต่าย Miffy' : 'น้องหมา Lucky'),
          species: sp,
          breedId: breedObj?.id || 'golden',
          breedName: breedObj?.shortName || (sp === 'cat' ? 'แมวส้ม' : sp === 'rabbit' ? 'กระต่าย' : 'โกลเด้น'),
          ageWeeks: gs.ageWeeks ?? d.ageWeeks ?? 0,
          activeDiseaseId: gs.activeDiseaseId || d.activeDiseaseId || 'healthy'
        });
      });

      this.cachedParkVisitors = list.length > 0 ? list : fallbackNeighbors;
      this.lastParkFetchAt = Date.now();
      return this.cachedParkVisitors;
    } catch (e) {
      return fallbackNeighbors;
    }
  }

  async refreshClassLeaderboard(force = false) {
    const container = document.getElementById('cloud-class-roster');
    if (!container) return;

    const now = Date.now();
    // 5-minute cache for ~100 concurrent students in class
    if (!force && this.lastLeaderboardFetchAt && now - this.lastLeaderboardFetchAt < 300000) {
      return;
    }

    try {
      const q = query(collection(db, 'vet_students'), limit(20));
      const snap = await getDocs(q);
      this.lastLeaderboardFetchAt = Date.now();
      const rows = [];
      snap.forEach((docSnap) => {
        rows.push(docSnap.data());
      });

      rows.sort((a, b) => (b.score || 0) - (a.score || 0));

      if (rows.length === 0) {
        container.innerHTML = `<div style="color:var(--text-soft); font-size:0.74rem;">ยังไม่มีข้อมูลนิสิตในฐานข้อมูล</div>`;
        return;
      }

      container.innerHTML = rows
        .map((r, idx) => {
          const isMe = this.currentUser && r.uid === this.currentUser.uid;
          const rName = r.displayName || 'นิสิต';
          const fallbackSvg = this.buildFallbackAvatarSvg(rName);
          const avatarSrc = r.photoURL || fallbackSvg;
          return `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; border-radius:10px; background:${
              isMe ? '#fbece4' : '#f4ece1'
            }; border:1.5px solid ${isMe ? '#c86d44' : '#dfd1c0'}; font-size:0.76rem; color:#3b2f28;">
              <div style="display:flex; align-items:center; gap:8px;">
                <img src="${avatarSrc}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackSvg}';" style="width:26px; height:26px; border-radius:50%; object-fit:cover; border:1.5px solid #c86d44;" alt="${rName}" />
                <div>
                  <strong>#${idx + 1} ${rName}</strong>
                  <span style="color:#3b7a8c; font-weight:700; margin-left:4px;">[${r.caseHn || 'HN'}]</span>
                  <span style="color:#78675a; margin-left:4px;">อายุ ${r.ageWeeks ?? 0} สัปดาห์ | BCS ${r.bcs ?? 5}/9</span>
                </div>
              </div>
              <div style="display:flex; gap:10px; align-items:center;">
                <span style="color:#4a8754; font-weight:600;">💰 งบเหลือ ${(r.budget ?? 0).toLocaleString()} ฿</span>
                <span style="color:#c24953; font-weight:600;">🧾 จ่าย ${(r.totalSpent ?? 0).toLocaleString()} ฿</span>
                <strong style="color:#c98227;">🎓 ${r.score ?? 100} แต้ม</strong>
              </div>
            </div>
          `;
        })
        .join('');
    } catch (err) {
      container.innerHTML = `<div style="color:#c98227; font-size:0.74rem;">💡 เชื่อมต่อโปรเจกต์ <code>vetpet-3eae1</code> แล้ว (หากต้องการดูตารางคะแนนรวมของชั้นเรียน ให้ตั้งค่า Firestore Rules เป็น <code>allow read, write: if request.auth != null;</code>)</div>`;
    }
  }
}

window.firebaseService = new FirebaseVetService();

window.addEventListener('DOMContentLoaded', () => {
  const loginBtn = document.getElementById('btn-google-login');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => window.firebaseService.signInWithGoogle());
  }

  const fallbackBtn = document.getElementById('btn-fallback-login');
  if (fallbackBtn) {
    fallbackBtn.addEventListener('click', () => {
      const idInput = document.getElementById('input-student-id')?.value || '';
      const nameInput = document.getElementById('input-student-name')?.value || '';
      if (!idInput.trim()) {
        alert('กรุณากรอกรหัสนิสิต');
        return;
      }
      window.firebaseService.signInWithStudentIdFallback(idInput, nameInput);
    });
  }

  const logoutBtn = document.getElementById('btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => window.firebaseService.logout());
  }
  const logoutRecordBtn = document.getElementById('btn-logout-record');
  if (logoutRecordBtn) {
    logoutRecordBtn.addEventListener('click', () => {
      document.getElementById('page-record')?.classList.remove('open');
      window.firebaseService.logout();
    });
  }

  const refreshRosterBtn = document.getElementById('btn-refresh-roster');
  if (refreshRosterBtn) {
    refreshRosterBtn.addEventListener('click', () => window.firebaseService.refreshClassLeaderboard(true));
  }
});
