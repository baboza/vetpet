// Individualized Veterinary Lifecycle, Autonomous Behavior, Financial Economics & Clinical Reasoning Engine
// Features:
// 1. Unique Patient Intake Profile per Student (Maternal + Genetics + Environment)
// 2. Real-Time Autonomous 3D Behavior Loop (Subclinical early-warning postures vs Full Clinical Disease)
// 3. Complete Veterinary Economics & Expense Ledger (Food, Vaccines, Antiparasitics, Hygiene, Clinic Diagnostics & Rx Receipt)

class VetGameApp {
  constructor() {
    this.audioCtx = null;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.currentLogFilter = 'all';
    this.savedSpeciesStates = { dog: null, cat: null, rabbit: null, turtle: null, bird: null, fish: null };
    this.dog3D = new Dog3DScene(
      'three-canvas',
      (x, y) => this.onPetDog3D(x, y),
      () => this.openBowlDrawer(),
      (neighbor) => this.openNeighborModal(neighbor),
      () => this.onScoopParkPoop()
    );
    this.dog3D.onNpcDoctorCallback = () => this.openNpcDoctorModal();
    this.dog3D.onStationNpcCallback = (npcId) => this.openStationNpcModal(npcId);
    this.dog3D.onRankingStageCallback = () => this.openRankingStageModal(this.state?.species || 'dog');
    this.dog3D.onPlaygroundCallback = (pg) => {
      this.state.behavior = 100;
      this.playSfx('levelup');
      this.spawnFloatingFX(`🎉 เล่น ${pg.name}!`);
      this.showToast(`🐾 น้องวิ่งไปเล่น <strong>${pg.name}</strong> อย่างสนุกสนาน อารมณ์ดี 100%!`, 'success');
      this.syncAllUI(true);
    };

    this.initNewPatientCase(null, 'dog');
    this.bindEvents();
    this.renderVaccinesGrid();
    this.syncAllUI();
    this.startAutonomousBehaviorLoop();
  }

  isGM() {
    const user = window.firebaseService?.currentUser;
    const email = (user?.email || '').trim().toLowerCase();
    return email === 'never.away@gmail.com' || user?.isAdmin === true;
  }

  getPetDisplayName(st = this.state) {
    const sp = st?.species || 'dog';
    if (st?.petName && st.petName.trim()) {
      return st.petName.trim();
    }
    if (sp === 'cat') return 'น้องแมวส้ม Mochi';
    if (sp === 'rabbit') return 'น้องกระต่าย Miffy';
    if (sp === 'turtle') return 'น้องเต่า Shelly';
    if (sp === 'bird') return 'น้องนก Kiwi';
    if (sp === 'fish') return 'น้องหนูตะเภา Peanut';
    return 'น้องหมา Lucky';
  }

  renameCurrentPet() {
    const modal = document.getElementById('rename-pet-modal');
    const input = document.getElementById('input-rename-pet');
    const countEl = document.getElementById('rename-char-count');
    const emojiEl = document.getElementById('rename-modal-emoji');
    if (!modal || !input) return;

    const current = this.getPetDisplayName(this.state);
    const sp = this.state?.species || 'dog';
    if (emojiEl) {
      emojiEl.textContent = sp === 'cat' ? '🐱' : sp === 'rabbit' ? '🐰' : this.state?.breed?.emoji || '🐶';
    }
    input.value = current;
    if (countEl) countEl.textContent = `${current.length}/24`;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('ui-overlay-busy');
    this.playSfx('pop');
    setTimeout(() => {
      input.focus();
      input.select();
    }, 40);
  }

  closeRenameModal() {
    const modal = document.getElementById('rename-pet-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.drawer-modal.open') && !document.getElementById('pet-details-drawer')?.classList.contains('open')) {
      document.body.classList.remove('ui-overlay-busy');
    }
  }

  saveRenamedPet() {
    const input = document.getElementById('input-rename-pet');
    if (!input) return;
    const clean = input.value.trim().slice(0, 24);
    if (!clean) {
      this.playSfx('alert');
      input.focus();
      return;
    }
    this.state.petName = clean;
    this.closeRenameModal();
    this.playSfx('levelup');
    this.addTimelineLog(`🏷️ ตั้งชื่อสัตว์เลี้ยงเป็น "${clean}"`, 'info');
    this.showToast(`🏷️ ตั้งชื่อน้องเป็น <strong>${clean}</strong> เรียบร้อยแล้ว!`, 'success');
    this.syncAllUI();
  }

  getVaccinesList() {
    const sp = this.state?.species || 'dog';
    if (sp === 'cat') return window.VET_DATA.catVaccines;
    if (sp === 'rabbit') return window.VET_DATA.rabbitVaccines;
    if (sp === 'turtle') return window.VET_DATA.turtleVaccines;
    if (sp === 'bird') return window.VET_DATA.birdVaccines;
    if (sp === 'fish') return window.VET_DATA.guineaPigVaccines;
    return window.VET_DATA.vaccines;
  }

  cleanSinglePetState(rawState) {
    if (!rawState) return null;
    const copy = JSON.parse(JSON.stringify(rawState));
    delete copy.allPetsState;
    return copy;
  }

  switchSpecies(targetSpecies) {
    const sp =
      targetSpecies === 'cat' || targetSpecies === 'rabbit' || targetSpecies === 'turtle' || targetSpecies === 'bird' || targetSpecies === 'fish' ? targetSpecies : 'dog';
    const currentSp = this.state?.species || 'dog';
    if (sp === currentSp) return;

    // Save current active species state into user's multi-pet barn
    this.savedSpeciesStates[currentSp] = this.cleanSinglePetState(this.state);

    if (this.savedSpeciesStates[sp]) {
      this.state = this.cleanSinglePetState(this.savedSpeciesStates[sp]);
    } else {
      const uidSeed = window.firebaseService?.currentUser?.uid
        ? `${window.firebaseService.currentUser.uid}_${sp}`
        : null;
      this.initNewPatientCase(uidSeed, sp);
    }

    const dietSelect = document.getElementById('plan-diet');
    const derSelect = document.getElementById('plan-der');
    if (dietSelect && this.state.currentDiet) dietSelect.value = this.state.currentDiet;
    if (derSelect && this.state.currentDer) derSelect.value = this.state.currentDer;

    this.dog3D.setSpecies(sp);
    this.dog3D.triggerHappyJump();
    this.playSfx('levelup');
    this.renderPatientIntakeCards();
    this.renderVaccinesGrid();
    this.renderTimelineLogs();
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }

    const welcomeMap = {
      dog: `🐕 สลับมาดูแล "น้องหมา Lucky" (${this.state.caseHn}) แล้วจ้า!`,
      cat: `🐈 สลับมาดูแล "น้องแมวส้ม Mochi" (${this.state.caseHn}) แล้วเหมียว~`,
      rabbit: `🐇 สลับมาดูแล "น้องกระต่าย Miffy" (${this.state.caseHn}) แล้วจ้า!`,
      turtle: `🐢 สลับมาดูแล "น้องเต่า Shelly" (${this.state.caseHn}) แล้วจ้า!`,
      bird: `🦜 สลับมาดูแล "น้องนก Kiwi" (${this.state.caseHn}) แล้วจ้า!`,
      fish: `🐹 สลับมาดูแล "น้องหนูตะเภา Peanut" (${this.state.caseHn}) แล้วจ้า!`
    };
    this.showToast(welcomeMap[sp], 'info');
  }

  openBowlDrawer() {
    const feedDrawer = document.getElementById('drawer-feed');
    const feedDockBtn = document.querySelector('.dock-item[data-drawer="drawer-feed"]');
    if (!feedDrawer) return;
    this.closeAllDrawers();
    feedDrawer.classList.add('open');
    if (feedDockBtn) feedDockBtn.classList.add('active');
    document.body.classList.add('ui-overlay-busy');
    this.dog3D.setEnvironmentMode('home', false);
    this.dog3D.triggerEatFromBowl();
    this.playSfx('pop');
  }

  initNewPatientCase(seedStr = null, species = this.state?.species || 'dog') {
    const sp = species === 'cat' || species === 'rabbit' || species === 'turtle' || species === 'bird' || species === 'fish' ? species : 'dog';
    const isCat = sp === 'cat';
    const isRabbit = sp === 'rabbit';
    const isTurtle = sp === 'turtle';
    const isBird = sp === 'bird';
    const isFish = sp === 'fish';

    let hash = Math.floor(Math.random() * 1000000);
    if (seedStr && typeof seedStr === 'string') {
      hash = 0;
      for (let i = 0; i < seedStr.length; i++) {
        hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
      }
    }

    const profilesSource = isCat
      ? window.VET_DATA.catIntakeProfiles
      : isRabbit
      ? window.VET_DATA.rabbitIntakeProfiles
      : isTurtle
      ? window.VET_DATA.turtleIntakeProfiles
      : isBird
      ? window.VET_DATA.birdIntakeProfiles
      : isFish
      ? window.VET_DATA.guineaPigIntakeProfiles
      : window.VET_DATA.intakeProfiles;
    const matArr = profilesSource.maternal;
    const genArr = profilesSource.genetics;
    const envArr = profilesSource.environment;

    const matProfile = matArr[hash % matArr.length];
    const genProfile = genArr[Math.floor(hash / 7) % genArr.length];
    const envProfile = envArr[Math.floor(hash / 49) % envArr.length];
    const dogBreeds = window.VET_DATA.dogBreeds || [];
    const catBreeds = window.VET_DATA.catBreeds || [];
    const rabbitBreeds = window.VET_DATA.rabbitBreeds || [];
    const turtleBreeds = window.VET_DATA.turtleBreeds || [];
    const birdBreeds = window.VET_DATA.birdBreeds || [];
    const fishBreeds = window.VET_DATA.guineaPigBreeds || [];
    const selectedBreed =
      !isCat && !isRabbit && !isTurtle && !isBird && !isFish && dogBreeds.length > 0
        ? dogBreeds[Math.floor(hash / 13) % dogBreeds.length]
        : isCat && catBreeds.length > 0
        ? catBreeds[Math.floor(hash / 13) % catBreeds.length]
        : isRabbit && rabbitBreeds.length > 0
        ? rabbitBreeds[Math.floor(hash / 13) % rabbitBreeds.length]
        : isTurtle && turtleBreeds.length > 0
        ? turtleBreeds[Math.floor(hash / 13) % turtleBreeds.length]
        : isBird && birdBreeds.length > 0
        ? birdBreeds[Math.floor(hash / 13) % birdBreeds.length]
        : isFish && fishBreeds.length > 0
        ? fishBreeds[Math.floor(hash / 13) % fishBreeds.length]
        : null;
    const prefix = isCat ? 'CAT-' : isRabbit ? 'BUN-' : isTurtle ? 'TUR-' : isBird ? 'BRD-' : isFish ? 'GP-' : 'HN-';
    const caseHn = prefix + (1000 + (hash % 9000));
    const initialBudget = window.VET_DATA.costs.initialBudget || 4500;
    const birthWeight = isCat
      ? matProfile.id === 'maternal_runt_of_litter'
        ? 0.08
        : 0.11
      : isRabbit
      ? matProfile.id === 'maternal_runt_of_litter'
        ? 0.05
        : 0.07
      : isTurtle
      ? matProfile.id === 'maternal_runt_of_litter'
        ? 0.03
        : 0.05
      : isBird
      ? matProfile.id === 'maternal_runt_of_litter'
        ? 0.02
        : 0.04
      : matProfile.id === 'maternal_runt_of_litter'
      ? 0.31
      : 0.42;

    this.state = {
      species: sp,
      breed: selectedBreed,
      caseHn,
      profile: {
        maternal: matProfile,
        genetics: genProfile,
        environment: envProfile
      },

      ageWeeks: 0,
      weightKg: birthWeight,
      bcs: 5,
      score: 100,

      // Financial & Expense Tracking System
      budget: initialBudget,
      totalSpent: 0,
      currentVisitDiagCost: 0,
      expenses: {
        food: 0,
        preventive: 0,
        hygiene: 0,
        diagnostics: 0,
        treatment: 0,
        wasted: 0
      },

      vitalHealth: 96,
      immunity: matProfile.initialImmunity,
      nutrition: 90,
      dental: 100,
      behavior: 85,

      // Student's Active Care Plan
      colostrumFed: false,
      currentDiet: 'colostrum_milk',
      currentDer: '3.0',
      lastOutdoorWeek: -99,
      lastIndoorPlayWeek: -99,
      lastEarCleanWeek: -99,
      lastTeethBrushWeek: -99,
      milestone52Reached: false,

      // Preventive History
      completedVaccines: [],
      vaccineGivenWeek: {},
      preventiveHistoryText: [],
      lastDewormWeek: -99,
      lastTickPrevWeek: -99,
      lastHeartwormPrevWeek: -99,

      // Cumulative Pathophysiological Risk Meters (0-39 Normal, 40-99 Subclinical Behavior Warning, >=100 Clinical Disease!)
      riskAccum: {
        toxocariasis: matProfile.id === 'maternal_unvaccinated_worms' ? 45 : 15,
        parvovirus: 0,
        ehrlichiosis: matProfile.id === 'maternal_high_mda_breeder' ? 25 : 0,
        heartworm: 0,
        otitis_externa: genProfile.id === 'gen_atopic_ears' ? 35 : 10,
        anal_sacculitis: genProfile.id === 'gen_gi_analsac' ? 30 : 0,
        hip_dysplasia: 0,
        periodontal_disease: 0
      },

      activeDiseaseId: 'healthy',
      roomDecor: { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true },
      currentAutonomousAnim: 'Idle_Happy',
      currentAutonomousCue: isCat
        ? '🍼 (ลูกแมวคลอดใหม่ ร้องเหมียวๆ ซุกหาเต้านมแม่แมว~)'
        : isRabbit
        ? '🍼 (ลูกกระต่ายตัวจิ๋วขยับจมูกดุ๊กดิ๊ก ซุกหาเต้านมแม่กระต่าย~)'
        : isTurtle
        ? '🥚 (ลูกเต่าเพิ่งฟักออกจากไข่ ขยับหัวดุ๊กดิ๊กต้องการแสง UVB และแคลเซียม~)'
        : '🍼 (ลูกหมาตัวน้อยเพิ่งลืมตา ร้องหงิงๆ ซุกหาเต้านมแม่อุ่นๆ~)',
      inspectedTools: { pe: false, blood: false, scope: false, xray: false },
      timelineLogs: []
    };

    this.savedSpeciesStates[sp] = this.cleanSinglePetState(this.state);
    this.dog3D.setSpecies(this.state.species);
    const spLabel = isCat ? 'ลูกแมวส้ม Mochi' : isRabbit ? 'ลูกกระต่าย Miffy' : 'ลูกหมาโกลเด้น Lucky';
    this.addTimelineLog(
      `🏡 เปิดบ้านรับเลี้ยง "${spLabel}" (${caseHn}) พร้อมเหรียญงบเริ่มต้น ${initialBudget.toLocaleString()} ฿!`,
      'info'
    );
    this.renderPatientIntakeCards();
    this.evaluateAutonomousBehavior();
  }

  loadFromCloudState(cloudState) {
    if (!cloudState) return;
    if (cloudState.allPetsState && typeof cloudState.allPetsState === 'object') {
      ['dog', 'cat', 'rabbit'].forEach((k) => {
        if (cloudState.allPetsState[k]) {
          this.savedSpeciesStates[k] = this.cleanSinglePetState(cloudState.allPetsState[k]);
        }
      });
    }

    const activeSp = cloudState.species || 'dog';
    this.state = {
      ...this.state,
      ...cloudState,
      species: activeSp,
      vaccineGivenWeek: {
        ...(this.state.vaccineGivenWeek || {}),
        ...(cloudState.vaccineGivenWeek || {})
      },
      riskAccum: {
        toxocariasis: 0,
        parvovirus: 0,
        ehrlichiosis: 0,
        heartworm: 0,
        otitis_externa: 0,
        anal_sacculitis: 0,
        hip_dysplasia: 0,
        periodontal_disease: 0,
        ...(this.state.riskAccum || {}),
        ...(cloudState.riskAccum || {})
      },
      expenses: {
        food: 0,
        preventive: 0,
        hygiene: 0,
        diagnostics: 0,
        treatment: 0,
        wasted: 0,
        ...(cloudState.expenses || {})
      },
      inspectedTools: {
        pe: false,
        blood: false,
        scope: false,
        xray: false,
        ...(cloudState.inspectedTools || {})
      }
    };
    this.savedSpeciesStates[activeSp] = this.cleanSinglePetState(this.state);

    this.dog3D.setSpecies(this.state.species || 'dog');

    const dietSelect = document.getElementById('plan-diet');
    const derSelect = document.getElementById('plan-der');
    if (dietSelect && this.state.currentDiet) dietSelect.value = this.state.currentDiet;
    if (derSelect && this.state.currentDer) derSelect.value = this.state.currentDer;

    this.renderTimelineLogs();
    this.renderPatientIntakeCards();
    this.renderVaccinesGrid();
    this.evaluateAutonomousBehavior();
    this.syncAllUI(true);
  }

  syncCloudState() {
    const activeSp = this.state?.species || 'dog';
    this.savedSpeciesStates[activeSp] = this.cleanSinglePetState(this.state);
    this.state.allPetsState = {
      dog: activeSp === 'dog' ? null : this.savedSpeciesStates.dog,
      cat: activeSp === 'cat' ? null : this.savedSpeciesStates.cat,
      rabbit: activeSp === 'rabbit' ? null : this.savedSpeciesStates.rabbit
    };
    if (window.firebaseService) {
      window.firebaseService.saveStudentState(this.state);
    }
  }

  // Charge an expense, update category ledger, and notify student
  chargeExpense(amount, category, label, isWasted = false) {
    if (amount <= 0) return true;
    this.state.budget -= amount;
    this.state.totalSpent += amount;
    if (this.state.expenses[category] !== undefined) {
      this.state.expenses[category] += amount;
    }
    if (isWasted) {
      this.state.expenses.wasted += amount;
    }

    this.spawnFloatingFX(`💸 -${amount.toLocaleString()} ฿ (${label})`);

    if (this.state.budget < 0) {
      this.adjustScore(-10, 'ใช้งบประมาณติดลบ!');
      this.showToast(
        `⚠️ งบประมาณเจ้าของสัตว์ติดลบ (${this.state.budget.toLocaleString()} ฿)! การวางแผนที่สิ้นเปลืองทำให้เจ้าของแบกรับภาระค่าใช้จ่ายเกินตัว (-10 แต้ม)`,
        'warn'
      );
    }
    return true;
  }

  getWeeklyFoodCost(dietKey = this.state.currentDiet, derVal = this.state.currentDer) {
    const base = window.VET_DATA.costs.weeklyDietBase[dietKey] || 150;
    const stage = this.getLifeStage();
    const chosenDer = parseFloat(derVal) || 1.6;
    const idealDer = parseFloat(stage.idealDerFactor) || 1.6;
    const ratio = Math.max(0.6, chosenDer / idealDer);
    return Math.round(base * ratio);
  }

  // Real-Time Autonomous Behavior Engine: Updates the dog's 3D posture & behavior every 4.5 seconds!
  startAutonomousBehaviorLoop() {
    setInterval(() => {
      this.evaluateAutonomousBehavior();
      this.syncBehaviorAnd3D();
    }, 4500);
  }

  evaluateAutonomousBehavior() {
    const w = this.state.ageWeeks;
    const dis = this.getDisease();
    const r = this.state.riskAccum;

    // 1. If in full-blown Clinical Disease, lock to the disease's clinical behavior
    if (dis.id !== 'healthy') {
      this.state.currentAutonomousAnim = dis.animState;
      this.state.currentAutonomousCue = dis.observableBubble;
      return;
    }

    // 2. Newborn needing colostrum (or UVB/Calcium for hatchling turtle)
    const isCat = this.state.species === 'cat';
    const isRabbit = this.state.species === 'rabbit';
    const isTurtle = this.state.species === 'turtle';
    const isBird = this.state.species === 'bird';
    const isFish = this.state.species === 'fish';
    if (w === 0 && !this.state.colostrumFed) {
      this.state.currentAutonomousAnim = 'Idle_Lethargic';
      this.state.currentAutonomousCue = isCat
        ? '🍼 (ลูกแมวแรกเกิดตัวสั่น ซุกหาเต้านมแม่เพื่อกินนมน้ำเหลือง~)'
        : isRabbit
        ? '🍼 (ลูกกระต่ายตัวจิ๋วซุกหาเต้านมแม่กระต่าย รีบป้อนนมน้ำเหลืองเร็ว~)'
        : isTurtle
        ? '☀️ (ลูกเต่าแรกฟักกระดองยังนิ่ม รีบเปิดไฟ UVB และเสริมแคลเซียมเร็ว~)'
        : isBird
        ? '🦜 (ลูกป้อนร้องจิ๊บๆ อ้าปากกว้าง รีบป้อนอาหารลูกป้อนอุ่นๆ เร็ว~)'
        : isFish
        ? '🍊 (ลูกหนูตะเภาตัวน้อยร้องวี๊ดๆ ต้องการวิตามิน C และหญ้าแห้งเร็ว~)'
        : '🍼 (ลูกหมาแรกเกิดตัวสั่น ซุกหาเต้านมแม่เพื่อกินนมน้ำเหลือง~)';
      return;
    }

    // 3. Check Subclinical / Prodromal Discomfort (42 <= risk < 100)
    const highestSubclinical = Object.entries(r)
      .filter(([, val]) => val >= 42)
      .sort((a, b) => b[1] - a[1]);

    if (highestSubclinical.length > 0 && Math.random() < 0.78) {
      const [riskKey] = highestSubclinical[0];
      if (riskKey === 'otitis_externa') {
        this.state.currentAutonomousAnim = 'Scratch_Ear';
        this.state.currentAutonomousCue = '👂 (เอ๊ะ! น้องเริ่มเอียงหัวสะบัดและยกขาหลังเกาหูยิกๆ เหมือนคันในช่องหูเลย)';
        return;
      }
      if (riskKey === 'anal_sacculitis') {
        this.state.currentAutonomousAnim = 'Scooting';
        this.state.currentAutonomousCue = '🍑 (เอ๊ะ! น้องเริ่มนั่งหย่อนก้นไถกับพื้นดุ๊กดิ๊กแล้วหันไปเลียก้นบ่อยจัง)';
        return;
      }
      if (riskKey === 'hip_dysplasia') {
        this.state.currentAutonomousAnim = 'Walk_Limping';
        this.state.currentAutonomousCue = '🦵 (เอ๊ะ! เวลาลุกเดินน้องลงน้ำหนักขาหลังไม่ค่อยเต็มที่เหมือนเจ็บข้อขา)';
        return;
      }
      if (riskKey === 'toxocariasis') {
        this.state.currentAutonomousAnim = 'Idle_Lethargic';
        this.state.currentAutonomousCue = isCat
          ? '🐱 (เริ่มซึมลง พุงดูป่องขึ้นนิดๆ ขนไม่ค่อยเงางาม สงสัยมีพยาธิในพุงแน่เลย)'
          : isRabbit
          ? '🐰 (เริ่มหมอบซึม พุงดูป่องๆ ขนไม่ค่อยฟูเหมือนมีพยาธิในพุง)'
          : '🐶 (เริ่มซึมลง พุงดูป่องขึ้นนิดๆ ขนไม่ค่อยเงางาม สงสัยมีพยาธิในพุงแน่เลย)';
        return;
      }
      if (riskKey === 'ehrlichiosis' || riskKey === 'parvovirus') {
        this.state.currentAutonomousAnim = 'Idle_Lethargic';
        this.state.currentAutonomousCue = '🤒 (น้องดูเหนื่อยง่าย นอนหมอบซึมบนเบาะ ไม่ค่อยร่าเริงเลย)';
        return;
      }
      if (riskKey === 'heartworm') {
        this.state.currentAutonomousAnim = 'Idle_Lethargic';
        this.state.currentAutonomousCue = '😷 (น้องเริ่มไอแห้งๆ เวลาตื่นนอนหรือหลังวิ่งเล่น ดูเหนื่อยง่ายผิดปกติ)';
        return;
      }
      if (riskKey === 'periodontal_disease') {
        this.state.currentAutonomousAnim = 'Sniff_Bowl';
        this.state.currentAutonomousCue = '🦷 (น้องเริ่มมีกลิ่นปาก เคี้ยวข้าวช้าลงและเอาขาหน้าเขี่ยปากตัวเอง)';
        return;
      }
    }

    // 4. Check Hunger / Diet Mismatch or Low Socialization
    const stage = this.getLifeStage();
    if (this.state.currentDiet !== stage.idealDiet || this.state.nutrition < 65) {
      this.state.currentAutonomousAnim = 'Sniff_Bowl';
      this.state.currentAutonomousCue = '🥣 (เดินไปดมชามข้าวแล้วถอยออก ดูเหมือนสูตรอาหารยังไม่เหมาะกับวัยของน้องนะ)';
      return;
    }

    if (this.state.behavior < 55) {
      this.state.currentAutonomousAnim = 'Idle_Lethargic';
      this.state.currentAutonomousCue = '😔 (นอนหมอบหูลู่ ดูเหงาๆ เบื่อๆ แวะโยนของเล่นหรือพาน้องไปวิ่งเล่นหน่อยน้า~)';
      return;
    }

    // 5. Healthy Spontaneous Exploration Cycle
    const rand = Math.random();
    if (rand < 0.42) {
      this.state.currentAutonomousAnim = 'Walk_Normal';
      this.state.currentAutonomousCue = isCat
        ? '🐈 (เดินย่องสำรวจรอบเบาะนอนและเสาลับเล็บอย่างอารมณ์ดี เหมียว~)'
        : isRabbit
        ? '🐇 (กระโดดดุ๊กดิ๊กสำรวจรอบเบาะนอนและตะกร้าหญ้าแห้งอย่างร่าเริง!)'
        : isTurtle
        ? '🐢 (คลานต้วมเตี้ยมสำรวจรอบห้องอย่างอารมณ์ดี กระดองแข็งแรง!)'
        : '🐕 (เดินดุ๊กดิ๊กสำรวจรอบเบาะนอนอย่างร่าเริง แข็งแรงสุดๆ!)';
    } else if (rand < 0.65) {
      this.state.currentAutonomousAnim = 'Sniff_Bowl';
      this.state.currentAutonomousCue = isTurtle
        ? '🥬 (คลานมาเล็มผักใบเขียวและแช่น้ำในถาดอย่างสบายใจ~)'
        : '🐾 (แวะเดินไปดมสำรวจแถวชามข้าวและถ้วยน้ำอย่างอารมณ์ดี~)';
    } else {
      this.state.currentAutonomousAnim = 'Idle_Happy';
      this.state.currentAutonomousCue = isCat
        ? '🐈 (ยืนชูหางแกว่งปลายหางดุ๊กดิ๊ก ตาเขียวมรกตสดใสปิ๊ง!)'
        : isRabbit
        ? '🐇 (กระดิกจมูกดุ๊กดิ๊ก หูตั้งรับลม อารมณ์ดีสุขภาพแข็งแรง!)'
        : isTurtle
        ? '🐢 (ยืดคอรับแสงอุ่นๆ กระดองเงางาม สุขภาพแข็งแรงสุดๆ!)'
        : '🐕 (ยืนแกว่งหางดุ๊กดิ๊ก ตาแป๋วแหวว อารมณ์ดีสุขภาพแข็งแรง!)';
    }
  }

  toggleBgm() {
    const btn = document.getElementById('btn-toggle-bgm');
    if (this.bgmPlaying) {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (btn) btn.textContent = '🔇 เพลง';
      return;
    }

    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
    } catch (e) {
      return;
    }

    this.bgmPlaying = true;
    this.bgmStep = 0;
    if (btn) btn.textContent = '🔊 เพลง';

    // Home BGM: Warm cozy cottage music-box lullaby (F Major pentatonic)
    const homeMelody = [
      349.23, 440.0,  523.25, 0,      587.33, 523.25, 440.0,  0,
      392.0,  440.0,  523.25, 0,      440.0,  392.0,  349.23, 0,
      523.25, 587.33, 698.46, 0,      587.33, 523.25, 440.0,  0,
      392.0,  523.25, 440.0,  392.0,  349.23, 0,      0,      0
    ];
    const homeBass = [
      174.61, 0, 0, 261.63, 233.08, 0, 0, 174.61,
      196.0,  0, 0, 261.63, 174.61, 0, 0, 130.81,
      174.61, 0, 0, 261.63, 233.08, 0, 0, 220.0,
      196.0,  0, 0, 130.81, 174.61, 0, 0, 0
    ];

    // Park BGM: Bright cheerful meadow/adventure melody (G Major - Prontera Field vibe)
    const parkMelody = [
      783.99, 987.77, 1174.66, 987.77, 1046.5, 987.77, 880.0, 783.99,
      659.25, 783.99, 880.0,   987.77, 880.0,  783.99, 587.33, 0,
      783.99, 880.0,  987.77,  1174.66, 1318.51, 1174.66, 987.77, 880.0,
      987.77, 880.0,  783.99,  659.25, 783.99, 880.0,  783.99, 0
    ];
    const parkBass = [
      196.0,  0, 293.66, 0, 261.63, 0, 293.66, 0,
      164.81, 0, 246.94, 0, 220.0,  0, 293.66, 0,
      196.0,  0, 246.94, 0, 261.63, 0, 293.66, 0,
      220.0,  0, 293.66, 0, 196.0,  0, 196.0,  0
    ];

    const playNote = (freq, type, vol, dur) => {
      if (!freq || !this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    };

    const tick = () => {
      if (!this.bgmPlaying) return;
      const inPark = this.dog3D?.environmentMode === 'park';
      const mel = inPark ? parkMelody : homeMelody;
      const bas = inPark ? parkBass : homeBass;
      const i = this.bgmStep % mel.length;
      playNote(mel[i], inPark ? 'sine' : 'triangle', inPark ? 0.042 : 0.045, inPark ? 0.34 : 0.38);
      if (bas[i]) playNote(bas[i], 'sine', 0.03, 0.52);
      this.bgmStep++;
    };

    tick();
    this.bgmTimer = setInterval(tick, 340);
  }

  playSfx(type) {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = this.audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'pop' || type === 'pet') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === 'levelup' || type === 'cure') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.connect(g);
          g.connect(ctx.destination);
          o.frequency.setValueAtTime(freq, now + idx * 0.08);
          g.gain.setValueAtTime(0.15, now + idx * 0.08);
          g.gain.linearRampToValueAtTime(0.01, now + idx * 0.08 + 0.22);
          o.start(now + idx * 0.08);
          o.stop(now + idx * 0.08 + 0.22);
        });
      } else if (type === 'alert') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.setValueAtTime(210, now + 0.15);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
    } catch (e) {}
  }

  spawnFloatingFX(text, x = window.innerWidth / 2, y = window.innerHeight * 0.42) {
    const overlay = document.getElementById('world-overlay');
    const el = document.createElement('div');
    el.className = 'floating-fx';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.textContent = text;
    overlay.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 4800);
  }

  addTimelineLog(text, level = 'info') {
    const colorMap = {
      info: '#3b7a8c',
      success: '#4a8754',
      warn: '#c98227',
      danger: '#c24953'
    };

    let category = 'finance';
    if (
      level === 'danger' ||
      level === 'warn' ||
      text.includes('🏥') ||
      text.includes('🚨') ||
      text.includes('🚑')
    ) {
      category = 'clinical';
    } else if (
      text.includes('💉') ||
      text.includes('🪱') ||
      text.includes('🕷️') ||
      text.includes('❤️‍🩹') ||
      text.includes('👂') ||
      text.includes('🪥') ||
      text.includes('🏞️') ||
      text.includes('🍼')
    ) {
      category = 'preventive';
    }

    this.state.timelineLogs.unshift({
      week: this.state.ageWeeks,
      text,
      level,
      category,
      color: colorMap[level] || '#3b7a8c'
    });
    if (this.state.timelineLogs.length > 80) {
      this.state.timelineLogs.length = 80;
    }
    this.renderTimelineLogs();
  }

  renderTimelineLogs() {
    const logContainer = document.getElementById('lifecycle-timeline-log');
    if (!logContainer || !Array.isArray(this.state.timelineLogs)) return;

    const filter = this.currentLogFilter || 'all';
    const filtered = this.state.timelineLogs.filter((item) => {
      if (filter === 'all') return true;
      if (item.category) return item.category === filter;
      // Backward compatibility for existing cloud logs without category property
      const t = item.text || '';
      if (filter === 'clinical') {
        return item.color === '#c24953' || item.color === '#c98227' || t.includes('🏥') || t.includes('🚨');
      }
      if (filter === 'preventive') {
        return (
          t.includes('💉') ||
          t.includes('🪱') ||
          t.includes('🕷️') ||
          t.includes('❤️‍🩹') ||
          t.includes('👂') ||
          t.includes('🪥') ||
          t.includes('🍼')
        );
      }
      if (filter === 'finance') {
        return t.includes('🥣') || t.includes('💰') || t.includes('📋') || t.includes('🎂');
      }
      return true;
    });

    if (filtered.length === 0) {
      logContainer.innerHTML = `<div style="padding:10px; color:var(--text-muted); font-size:0.76rem;">ยังไม่มีรายการบันทึกในหมวดหมู่นี้</div>`;
      return;
    }

    logContainer.innerHTML = filtered
      .map(
        (item) =>
          `<div style="padding:7px 11px; background:#f4ece1; border:1px solid #dfd1c0; border-left:4px solid ${item.color || '#3b7a8c'}; border-radius:8px; color:#3b2f28;">
            <strong>[สัปดาห์ที่ ${item.week}]:</strong> ${item.text}
          </div>`
      )
      .join('');
  }

  adjustScore(delta, reason) {
    this.state.score = Math.max(0, this.state.score + delta);
    const sign = delta >= 0 ? `+${delta}` : `${delta}`;
    this.spawnFloatingFX(`${reason} (${sign} แต้ม)`);
  }

  onPetDog3D(x, y) {
    this.playSfx('pet');
    this.spawnFloatingFX(`🤚 คลำตรวจร่างกาย (BCS ${this.state.bcs}/9)`, x, y);
    this.showToast(`🔍 สังเกตภาษากายตอนนี้: ${this.state.currentAutonomousCue}`, 'info');
    this.syncAllUI(true);
  }

  getLifeStage() {
    const w = this.state.ageWeeks;
    return (
      window.VET_DATA.lifeStages.find((s) => w >= s.minWeek && w <= s.maxWeek) ||
      window.VET_DATA.lifeStages[window.VET_DATA.lifeStages.length - 1]
    );
  }

  getDisease() {
    const base = window.VET_DATA.diseases[this.state.activeDiseaseId] || window.VET_DATA.diseases.healthy;
    const sp = this.state?.species || 'dog';
    if (sp === 'dog' || base.id === 'healthy') return base;

    const speciesLabel =
      sp === 'cat' ? 'แมว' : sp === 'rabbit' ? 'กระต่าย' : sp === 'turtle' ? 'เต่า' : sp === 'bird' ? 'นก' : 'หนูตะเภา';

    const overrides = {
      cat: {
        parvovirus: {
          name: 'Feline Panleukopenia Virus (โรคหัดแมว FPV)',
          pe: 'T: 40.3°C | HR: 210 bpm | MM: ซีดแห้ง (Dehydration ~8%) | คลำท้องพบลำไส้หนาตัวและมีของเหลว',
          scope: 'Rapid Fecal FPV Ag Test: Positive (+) ขึ้น 2 ขีดเข้ม | ไม่พบไข่พยาธิ'
        },
        ehrlichiosis: {
          name: 'Feline Hemotropic Mycoplasmosis (พยาธิเม็ดเลือดแมว M. haemofelis)',
          pe: 'T: 39.8°C | HR: 195 bpm | MM: ซีดมาก (Pale/Icteric) | ม้ามโตเล็กน้อย',
          blood: 'PCV: 18% (โลหิตจางรุนแรง) | Blood Smear: พบเชื้อ Mycoplasma เกาะขอบเม็ดเลือดแดง'
        },
        hip_dysplasia: {
          name: 'Feline Osteochondrodysplasia / Osteoarthritis (ข้อเสื่อมในแมว)',
          xray: 'ท่า VD Pelvis & Hindlimb: พบกระดูกอ่อนข้อสะโพกและข้อขาหลังเสื่อมและมีกระดูกงอก (Osteophytes)'
        }
      },
      rabbit: {
        parvovirus: { name: 'RHDV / Acute Enteritis & GI Stasis (ลำไส้อักเสบและลำไส้อืดในกระต่าย)' },
        otitis_externa: {
          name: 'Psoroptes cuniculi Ear Mites & Otitis (ไรในหูและหูอักเสบในกระต่าย)',
          scope: 'Ear Swab: พบตัวไร Psoroptes cuniculi และคราบสะเก็ดสีน้ำตาลจำนวนมาก (+++)'
        },
        periodontal_disease: {
          name: 'Rabbit Dental Malocclusion (ฟันหน้า/ฟันกรามงอกยาวผิดรูปในกระต่าย)',
          pe: 'ตรวจช่องปาก: พบฟันกรามงอกเป็นเงี่ยงแหลมทิ่มกระพุ้งแก้ม (Molar Spurs) น้ำลายไหลเปียกคาง'
        }
      },
      turtle: {
        hip_dysplasia: {
          name: 'Metabolic Bone Disease - MBD & Pyramiding (กระดองนิ่ม/พีระมิดในเต่า)',
          pe: 'กระดองส่วน Plastron นิ่มกดยุบได้ | ขาหลังอ่อนแรงยกตัวไม่ขึ้น | ประวัติขาดแสง UVB',
          xray: 'Whole-body X-ray: ความหนาแน่นของกระดูกและกระดองลดลงอย่างชัดเจน (Osteopenia)'
        },
        otitis_externa: {
          name: 'Aural Abscess & Shell Rot (ฝีที่ช่องหูและกระดองเน่าในเต่า)',
          pe: 'พบก้อนบวมตึงบริเวณแก้วหู (Tympanic membrane) และรอยหลุมนิ่มบนกระดอง'
        },
        anal_sacculitis: {
          name: 'Reptile Urolithiasis (นิ่วกรดยูริกในกระเพาะปัสสาวะเต่า)',
          xray: 'DV Coelom X-ray: พบเงาวัตถุทึบรังสีทรงกลมในกระเพาะปัสสาวะ (Bladder Stone)'
        }
      },
      bird: {
        parvovirus: {
          name: 'Avian Psittacosis - Chlamydia psittaci (โรคไข้นกแก้ว)',
          pe: 'ขนพองซึม | น้ำมูกใส/ขุ่น | อึสีเขียวมะนาวเหลว (Biliverdinuria)',
          scope: 'Cloacal/Choanal Swab PCR/Ag: Positive (+) Chlamydia psittaci'
        },
        toxocariasis: {
          name: 'Avian Gastric Yeast - AGY (โรคเชื้อราเมกะแบคทีเรียในกระเพาะนก)',
          scope: 'Fecal Gram Stain: พบเชื้อราแท่งยาวขนาดใหญ่ Macrorhabdus ornithogaster (+++)'
        },
        otitis_externa: {
          name: 'Scaly Face Mites - Knemidocoptes (ไรขี้เรื้อนจะงอยปากและแข้งนก)',
          scope: 'Skin Scraping รอบจะงอยปาก: พบตัวไร Knemidocoptes pilae จำนวนมาก'
        }
      },
      fish: {
        hip_dysplasia: {
          name: 'Hypovitaminosis C / Scurvy & Bumblefoot (ขาดวิตามิน C และฝ่าเท้าอักเสบในหนูตะเภา)',
          pe: 'ข้อขาหลังบวมเจ็บไม่ยอมเดิน | เหงือกมีจุดเลือดออก | ฝ่าเท้าแดงบวม (Pododermatitis)'
        },
        periodontal_disease: {
          name: 'Guinea Pig Molar Malocclusion (ฟันกรามงอกยาวผิดรูปในหนูตะเภา)',
          pe: 'ตรวจช่องปาก: ฟันกรามล่างงอกโค้งคลุมลิ้น (Bridge formation) เคี้ยวหญ้าไม่ได้ น้ำลายยืด'
        },
        otitis_externa: {
          name: 'Trixacarus caviae Mites & Dermatitis (ไรขี้เรื้อนในหนูตะเภา)',
          scope: 'Deep Skin Scraping: พบตัวไร Trixacarus caviae (+++) คันรุนแรงและขนร่วง'
        }
      }
    };

    const ov = overrides[sp]?.[base.id] || {};
    const adaptedFindings = { ...base.rawFindings };
    Object.keys(adaptedFindings).forEach((k) => {
      if (ov[k]) {
        adaptedFindings[k] = ov[k];
      } else if (typeof adaptedFindings[k] === 'string') {
        adaptedFindings[k] = adaptedFindings[k].replace(/สุนัข/g, speciesLabel);
      }
    });

    return {
      ...base,
      name: ov.name || base.name.replace(/Canine |ในลูกสุนัข|ในสุนัข/g, `${speciesLabel} `),
      rawFindings: adaptedFindings
    };
  }

  renderPatientIntakeCards() {
    const container = document.getElementById('patient-intake-cards');
    if (!container) return;
    const { maternal, genetics, environment } = this.state.profile;
    const breed = this.state.breed;

    const breedCardHtml =
      breed
        ? `
      <div class="visual-card" style="border-left:4px solid #58b831; grid-column: 1 / -1;">
        <div class="card-top">
          <div class="card-emoji">${breed.emoji || '🐕'}</div>
          <div class="card-title">
            <h4>0. สายพันธุ์ที่สุ่มได้ &amp; โรคเฉพาะสายพันธุ์ (Breed Predisposition)</h4>
            <span style="color:#2b5d34; font-weight:800;">${breed.name} • ${breed.coatDesc}</span>
          </div>
        </div>
        <div style="font-size:0.75rem; color:var(--text-main); line-height:1.5; margin-top:4px;">
          <strong>🩺 โรคประจำสายพันธุ์ที่ต้องเฝ้าระวัง:</strong>
          <ul style="margin:4px 0 6px 18px; padding:0;">
            ${(breed.breedDiseases || []).map((d) => `<li>${d}</li>`).join('')}
          </ul>
          <span style="color:#9e5c11; font-weight:700;">💡 คำแนะนำเฉพาะสายพันธุ์: ${breed.careTip}</span>
        </div>
      </div>
    `
        : '';

    container.innerHTML = `
      ${breedCardHtml}
      <div class="visual-card" style="border-left:4px solid #c98227;">
        <div class="card-top">
          <div class="card-emoji">🤱</div>
          <div class="card-title">
            <h4>1. ประวัติแม่พันธุ์และการคลอด</h4>
            <span style="color:#9e5c11; font-weight:700;">${maternal.title}</span>
          </div>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.45;">${maternal.detail}</p>
      </div>

      <div class="visual-card" style="border-left:4px solid #c86d44;">
        <div class="card-top">
          <div class="card-emoji">🧬</div>
          <div class="card-title">
            <h4>2. ความเสี่ยงทางพันธุกรรม</h4>
            <span style="color:#9e4720; font-weight:700;">${genetics.title}</span>
          </div>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.45;">${genetics.detail}</p>
      </div>

      <div class="visual-card" style="border-left:4px solid #3b7a8c;">
        <div class="card-top">
          <div class="card-emoji">🏡</div>
          <div class="card-title">
            <h4>3. สภาพแวดล้อมและพื้นที่เลี้ยง</h4>
            <span style="color:#2b5d6c; font-weight:700;">${environment.title}</span>
          </div>
        </div>
        <p style="font-size:0.75rem; color:var(--text-muted); line-height:1.45;">${environment.detail}</p>
      </div>
    `;
  }

  renderExpenseLedger() {
    const grid = document.getElementById('expense-breakdown-grid');
    if (!grid) return;
    const e = this.state.expenses;
    const badge = document.getElementById('ui-ledger-summary-badge');
    if (badge) {
      badge.textContent = `งบคงเหลือ: ${this.state.budget.toLocaleString()} ฿ | จ่ายสะสม: ${this.state.totalSpent.toLocaleString()} ฿`;
      badge.style.color = this.state.budget >= 0 ? '#4a8754' : '#c24953';
    }

    const items = [
      { icon: '🥣', label: 'ค่าอาหารสะสม', val: e.food, color: '#3b7a8c' },
      { icon: '💉', label: 'ค่าวัคซีน/ป้องกันปรสิต', val: e.preventive, color: '#4a8754' },
      { icon: '🧼', label: 'ค่าสุขอนามัย/กิจกรรม', val: e.hygiene, color: '#c86d44' },
      { icon: '🔬', label: 'ค่าส่งตรวจแล็บคลินิก', val: e.diagnostics, color: '#c98227' },
      { icon: '💊', label: 'ค่ายาและหัตถการรักษา', val: e.treatment, color: '#a84452' },
      { icon: '⚠️', label: 'ค่าใช้จ่ายสูญเปล่า (กดผิด/ซ้ำ)', val: e.wasted, color: '#c24953' }
    ];

    grid.innerHTML = items
      .map(
        (it) => `
        <div style="background:#f4ece1; border:1px solid #dfd1c0; border-left:4px solid ${it.color}; border-radius:10px; padding:8px 11px; display:flex; justify-content:space-between; align-items:center; color:#3b2f28;">
          <span>${it.icon} ${it.label}</span>
          <strong style="color:${it.color};">${it.val.toLocaleString()} ฿</strong>
        </div>
      `
      )
      .join('');
  }

  renderCompetencyRubric() {
    const grid = document.getElementById('competency-eval-grid');
    const gradeBadge = document.getElementById('ui-competency-grade-badge');
    if (!grid) return;

    const w = this.state.ageWeeks;
    const stage = this.getLifeStage();
    const vacs = this.state.completedVaccines || [];

    // 1. Immunology & Vaccination Timing Score
    let expectedVacs = 0;
    if (w >= 8) expectedVacs++;
    if (w >= 12) expectedVacs++;
    if (w >= 14) expectedVacs++;
    if (w >= 16) expectedVacs++;
    if (w >= 52) expectedVacs++;
    const vacRatio = expectedVacs === 0 ? 1 : Math.min(1, vacs.length / expectedVacs);
    const colostrumScore = w >= 2 && !this.state.colostrumFed ? 55 : 100;
    const immScore = Math.round(colostrumScore * 0.35 + vacRatio * 100 * 0.4 + this.state.immunity * 0.25);

    // 2. Parasite Prevention Score
    const r = this.state.riskAccum || {};
    const maxParaRisk = Math.max(r.toxocariasis || 0, r.ehrlichiosis || 0, r.heartworm || 0);
    const paraScore = Math.max(20, Math.min(100, Math.round(100 - maxParaRisk * 0.65)));

    // 3. Clinical Nutrition & BCS Control Score
    const bcsPenalty = Math.abs(this.state.bcs - 5) * 18;
    const dietMatchBonus = this.state.currentDiet === stage.idealDiet ? 15 : -15;
    const nutScore = Math.max(20, Math.min(100, Math.round(this.state.nutrition - bcsPenalty + dietMatchBonus)));

    // 4. Early Behavioral Observation & Hygiene Score
    const maxHygRisk = Math.max(r.otitis_externa || 0, r.periodontal_disease || 0, r.anal_sacculitis || 0);
    const hygScore = Math.max(
      20,
      Math.min(100, Math.round((this.state.dental * 0.4 + this.state.behavior * 0.4 + (100 - maxHygRisk) * 0.2)))
    );

    // 5. Financial & Diagnostic Stewardship Score
    const total = Math.max(1, this.state.totalSpent);
    const wastePct = (this.state.expenses.wasted / total) * 100;
    const budgetPenalty = this.state.budget < 0 ? 25 : 0;
    const finScore = Math.max(15, Math.min(100, Math.round(100 - wastePct * 1.4 - budgetPenalty)));

    const avg = Math.round((immScore + paraScore + nutScore + hygScore + finScore) / 5);
    let grade = 'A+ (ดีเยี่ยมระดับเกียรตินิยม)';
    let gradeColor = '#2b5d34';
    let gradeBg = '#eef6ee';
    if (avg < 55) {
      grade = 'D (ต้องปรับปรุงการวางแผน)';
      gradeColor = '#9b2c36';
      gradeBg = '#fcebec';
    } else if (avg < 70) {
      grade = 'C (พอใช้)';
      gradeColor = '#9e5c11';
      gradeBg = '#fdf3e3';
    } else if (avg < 82) {
      grade = 'B (ดี)';
      gradeColor = '#2b5d6c';
      gradeBg = '#e9f3f6';
    } else if (avg < 90) {
      grade = 'A (ดีมาก)';
    }

    if (gradeBadge) {
      gradeBadge.textContent = `เกรดสมรรถนะรวม: ${grade} (${avg}%)`;
      gradeBadge.style.color = gradeColor;
      gradeBadge.style.background = gradeBg;
    }

    const pillars = [
      {
        title: '🛡️ 1. ภูมิคุ้มกันและโปรแกรมวัคซีน',
        pct: immScore,
        desc:
          w < 2 && !this.state.colostrumFed
            ? 'ควรป้อนนมน้ำเหลือง (Colostrum) ก่อนอายุครบ 2 สัปดาห์'
            : `ฉีดวัคซีนแล้ว ${vacs.length}/5 เข็ม | ระดับภูมิคุ้มกัน ${this.state.immunity}%`
      },
      {
        title: '🪱 2. การควบคุมปรสิตภายใน-ภายนอก',
        pct: paraScore,
        desc:
          maxParaRisk >= 42
            ? '⚠️ เริ่มมีความเสี่ยงปรสิตสะสม ควรตรวจสอบรอบถ่ายพยาธิ/เห็บหมัด/หนอนหัวใจ'
            : 'ควบคุมความเสี่ยงพยาธิทางเดินอาหาร เห็บหมัด และหนอนหัวใจได้ดี'
      },
      {
        title: '🥣 3. โภชนาการคลินิกและหุ่น (BCS)',
        pct: nutScore,
        desc: `หุ่นปัจจุบัน BCS ${this.state.bcs}/9 (เกณฑ์เหมาะสม 4–5/9) | โภชนาการ ${this.state.nutrition}%`
      },
      {
        title: '👀 4. การสังเกตภาษากายและสุขอนามัย',
        pct: hygScore,
        desc: `สุขภาพช่องปาก ${this.state.dental}% | พฤติกรรม ${this.state.behavior}% | เฝ้าระวังหูและต่อมข้างก้น`
      },
      {
        title: '💳 5. ความคุ้มค่าทางการแพทย์และงบประมาณ',
        pct: finScore,
        desc: `ค่าใช้จ่ายสูญเปล่า ${this.state.expenses.wasted.toLocaleString()} ฿ (${Math.round(wastePct)}% ของรายจ่ายทั้งหมด)`
      }
    ];

    grid.innerHTML = pillars
      .map((p) => {
        const barColor = p.pct >= 75 ? '#4a8754' : p.pct >= 55 ? '#c98227' : '#c24953';
        return `
          <div style="background:#f4ece1; border:1px solid #dfd1c0; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:#3b2f28; font-size:0.77rem;">${p.title}</strong>
              <strong style="color:${barColor}; font-size:0.78rem;">${p.pct}%</strong>
            </div>
            <div style="width:100%; height:7px; background:#e3d6c5; border-radius:99px; overflow:hidden;">
              <div style="width:${p.pct}%; height:100%; background:${barColor}; border-radius:99px;"></div>
            </div>
            <span style="font-size:0.7rem; color:#78675a;">${p.desc}</span>
          </div>
        `;
      })
      .join('');
  }

  renderMyPetsBarn() {
    const grid = document.getElementById('my-pets-barn-grid');
    const activeSp = this.state?.species || 'dog';
    this.savedSpeciesStates[activeSp] = this.cleanSinglePetState(this.state);

    const speciesMeta = [
      { key: 'dog', icon: '🐕', name: 'น้องหมา Lucky', sub: 'สุนัข 5 สายพันธุ์' },
      { key: 'cat', icon: '🐈', name: 'น้องแมว Mochi', sub: 'แมว 4 สายพันธุ์' },
      { key: 'rabbit', icon: '🐇', name: 'น้องกระต่าย Miffy', sub: 'กระต่าย 3 สายพันธุ์' },
      { key: 'turtle', icon: '🐢', name: 'น้องเต่า Shelly', sub: 'เต่า 3 สายพันธุ์' },
      { key: 'bird', icon: '🦜', name: 'น้องนก Kiwi', sub: 'นก 3 สายพันธุ์' },
      { key: 'fish', icon: '🐹', name: 'น้องหนูตะเภา Peanut', sub: 'หนูตะเภา 3 สายพันธุ์' }
    ];

    // Update top bar mini badges
    speciesMeta.forEach((m) => {
      const badgeEl = document.getElementById(`badge-age-${m.key}`);
      const st = this.savedSpeciesStates[m.key];
      if (badgeEl) {
        if (st) {
          badgeEl.textContent = st.activeDiseaseId !== 'healthy' ? '🤒' : `${st.ageWeeks}w`;
        } else {
          badgeEl.textContent = '+';
        }
      }
    });

    if (!grid) return;

    grid.innerHTML = speciesMeta
      .map((m) => {
        const st = this.savedSpeciesStates[m.key];
        const isCurrent = activeSp === m.key;
        if (!st) {
          return `
            <div class="visual-card" style="border-style:dashed;">
              <div class="card-top">
                <div class="card-emoji">${m.icon}</div>
                <div class="card-title">
                  <h4>${m.name}</h4>
                  <span>${m.sub} • รอคุณเปิดบ้านรับเลี้ยง!</span>
                </div>
              </div>
              <button class="game-btn amber" data-barn-switch="${m.key}">🏡 เปิดบ้านรับเลี้ยง ${m.name}</button>
            </div>
          `;
        }
        const petTitle = this.getPetDisplayName(st);
        return `
          <div class="visual-card ${isCurrent ? 'done' : ''}">
            <div class="card-top">
              <div class="card-emoji">${m.icon}</div>
              <div class="card-title">
                <h4>${petTitle} <span style="font-size:0.7rem; color:#8c5828;">(${st.caseHn})</span></h4>
                <span>อายุ ${st.ageWeeks} สัปดาห์ • หนัก ${st.weightKg} kg • ⭐ ${st.score} แต้ม</span>
              </div>
            </div>
            <div style="font-size:0.72rem; color:#5c3717;">
              ❤️ พลังชีวิต ${st.vitalHealth}% | 💰 งบ ${st.budget.toLocaleString()} ฿
            </div>
            ${
              isCurrent
                ? `<button class="game-btn green" disabled style="opacity:0.85;">✨ กำลังดูแลอยู่ในห้อง</button>`
                : `<button class="game-btn primary" data-barn-switch="${m.key}">🐾 สลับไปดูแล ${m.name}</button>`
            }
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('button[data-barn-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-barn-switch');
        this.switchSpecies(target);
        this.openRecordPage(false);
      });
    });
  }

  openRecordPage(open) {
    const page = document.getElementById('page-record');
    if (!page) return;
    if (open) {
      this.closeAllDrawers();
      this.renderMyPetsBarn();
      page.classList.add('open');
      this.playSfx('pop');
      if (window.firebaseService) {
        window.firebaseService.refreshClassLeaderboard();
      }
    } else {
      page.classList.remove('open');
      this.playSfx('pop');
    }
  }

  bindEvents() {
    document.getElementById('btn-pet-avatar').addEventListener('click', () => {
      this.dog3D.triggerHappyJump();
      this.onPetDog3D(window.innerWidth / 2, window.innerHeight * 0.38);
    });

    document.getElementById('btn-rename-pet')?.addEventListener('click', () => {
      this.renameCurrentPet();
    });

    const renameModal = document.getElementById('rename-pet-modal');
    const renameInput = document.getElementById('input-rename-pet');
    const renameCount = document.getElementById('rename-char-count');
    document.getElementById('btn-rename-cancel')?.addEventListener('click', () => this.closeRenameModal());
    document.getElementById('btn-rename-save')?.addEventListener('click', () => this.saveRenamedPet());
    renameModal?.addEventListener('click', (e) => {
      if (e.target === renameModal) this.closeRenameModal();
    });
    renameInput?.addEventListener('input', () => {
      if (renameCount) renameCount.textContent = `${renameInput.value.length}/24`;
    });
    renameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.saveRenamedPet();
      if (e.key === 'Escape') this.closeRenameModal();
    });
    document.querySelectorAll('#rename-suggestions button[data-suggest-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!renameInput) return;
        renameInput.value = btn.getAttribute('data-suggest-name') || '';
        if (renameCount) renameCount.textContent = `${renameInput.value.length}/24`;
        this.playSfx('pop');
        renameInput.focus();
      });
    });

    document.getElementById('btn-species-dog')?.addEventListener('click', () => {
      this.switchSpecies('dog');
    });
    document.getElementById('btn-species-cat')?.addEventListener('click', () => {
      this.switchSpecies('cat');
    });
    document.getElementById('btn-species-rabbit')?.addEventListener('click', () => {
      this.switchSpecies('rabbit');
    });
    document.getElementById('btn-species-turtle')?.addEventListener('click', () => {
      this.switchSpecies('turtle');
    });
    document.getElementById('btn-species-bird')?.addEventListener('click', () => {
      this.switchSpecies('bird');
    });
    document.getElementById('btn-species-fish')?.addEventListener('click', () => {
      this.switchSpecies('fish');
    });

    const toggleDetailsBtn = document.getElementById('btn-toggle-pet-details');
    const detailsDrawer = document.getElementById('pet-details-drawer');
    if (toggleDetailsBtn && detailsDrawer) {
      toggleDetailsBtn.addEventListener('click', () => {
        const isOpen = detailsDrawer.classList.toggle('open');
        toggleDetailsBtn.textContent = isOpen ? '📊 ซ่อนหลอด ▴' : '📊 หลอดพลัง ▾';
        document.body.classList.toggle('ui-overlay-busy', isOpen || !!document.querySelector('.drawer-modal.open'));
        this.playSfx('pop');
      });
    }

    document.getElementById('bowl-3d-marker')?.addEventListener('click', () => {
      this.openBowlDrawer();
    });

    document.getElementById('btn-open-record-top')?.addEventListener('click', () => this.openRecordPage(true));
    document.getElementById('btn-open-record-dock')?.addEventListener('click', () => this.openRecordPage(true));
    document.getElementById('btn-close-record-page')?.addEventListener('click', () => this.openRecordPage(false));

    document.querySelectorAll('#record-tab-bar button[data-record-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-record-tab');
        document.querySelectorAll('#record-tab-bar button[data-record-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.record-tab-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.getAttribute('data-tab-group') === target);
        });
        this.playSfx('pop');
        if (target === 'roster' && window.firebaseService) {
          window.firebaseService.refreshClassLeaderboard();
        }
      });
    });

    document.getElementById('btn-print-report')?.addEventListener('click', () => {
      this.currentLogFilter = 'all';
      this.renderTimelineLogs();
      if (window.firebaseService) {
        window.firebaseService.logClinicalHistoryEvent('EXPORT_CASE_REPORT_PDF', {
          caseHn: this.state.caseHn,
          ageWeeks: this.state.ageWeeks,
          score: this.state.score,
          budget: this.state.budget,
          totalSpent: this.state.totalSpent
        });
      }
      window.print();
    });

    document.querySelectorAll('#log-filter-bar button[data-log-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#log-filter-bar button[data-log-filter]').forEach((b) => b.classList.remove('active-filter'));
        btn.classList.add('active-filter');
        this.currentLogFilter = btn.getAttribute('data-log-filter') || 'all';
        this.renderTimelineLogs();
      });
    });

    document.getElementById('btn-new-user-case').addEventListener('click', async () => {
      const currentSpecies = this.state.species || 'dog';
      if (window.firebaseService) {
        await window.firebaseService.logClinicalHistoryEvent('ARCHIVE_PREVIOUS_CASE', {
          archivedCaseHn: this.state.caseHn,
          species: currentSpecies,
          finalAgeWeeks: this.state.ageWeeks,
          finalScore: this.state.score,
          finalBudget: this.state.budget,
          totalSpent: this.state.totalSpent,
          expenses: this.state.expenses
        });
      }
      this.playSfx('levelup');
      this.initNewPatientCase(null, currentSpecies);
      this.renderVaccinesGrid();
      this.syncAllUI();
      if (window.firebaseService) {
        window.firebaseService.refreshClassLeaderboard();
      }
      const spLabel =
        currentSpecies === 'cat'
          ? 'ลูกแมวตัวใหม่'
          : currentSpecies === 'rabbit'
          ? 'ลูกกระต่ายตัวใหม่'
          : 'ลูกหมาตัวใหม่';
      this.showToast(`🎉 บันทึกประวัติตัวเดิมขึ้น Cloud และเปิดบ้านรับเลี้ยง${spLabel} (${this.state.caseHn}) เรียบร้อย!`, 'success');
    });

    // Auto-start background music on first user interaction (browser autoplay policy)
    const autoStartBgm = () => {
      if (!this.bgmPlaying) this.toggleBgm();
    };
    window.addEventListener('pointerdown', autoStartBgm, { once: true });
    window.addEventListener('keydown', autoStartBgm, { once: true });
    document.getElementById('btn-next-week').addEventListener('click', () => this.advanceWeeks(1));
    document.getElementById('btn-next-month').addEventListener('click', () => this.advanceWeeks(4));

    document.querySelectorAll('.dock-item[data-drawer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-drawer');
        const targetDrawer = document.getElementById(targetId);
        if (!targetDrawer) return;
        const isOpen = targetDrawer.classList.contains('open');

        this.closeAllDrawers();
        if (!isOpen) {
          targetDrawer.classList.add('open');
          btn.classList.add('active');
          document.body.classList.add('ui-overlay-busy');
          this.playSfx('pop');

          if (targetId === 'drawer-clinic') {
            this.dog3D.setEnvironmentMode('clinic', false);
          } else {
            this.dog3D.setEnvironmentMode('home', false);
          }
        }
      });
    });

    document.querySelectorAll('.close-drawer').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeAllDrawers();
        this.dog3D.setEnvironmentMode('home', false);
      });
    });

    // Drawer 1: Hay Day Tap-to-Select Food Basket Cards & Portion Pills
    const updateFoodCostPreview = () => {
      const d = document.getElementById('plan-diet').value;
      const r = document.getElementById('plan-der').value;
      const cost = this.getWeeklyFoodCost(d, r);
      const el = document.getElementById('ui-weekly-food-cost');
      if (el) el.textContent = `${cost.toLocaleString()} ฿ / สัปดาห์`;

      document.querySelectorAll('#hayday-diet-cards .hayday-pick-card').forEach((card) => {
        card.classList.toggle('active', card.getAttribute('data-select-diet') === d);
      });
      document.querySelectorAll('#hayday-der-pills .portion-pill').forEach((pill) => {
        pill.classList.toggle('active', pill.getAttribute('data-select-der') === r);
      });
    };

    document.querySelectorAll('#hayday-diet-cards .hayday-pick-card').forEach((card) => {
      card.addEventListener('click', () => {
        const val = card.getAttribute('data-select-diet');
        const sel = document.getElementById('plan-diet');
        if (sel && val) {
          sel.value = val;
          this.playSfx('pop');
          updateFoodCostPreview();
        }
      });
    });

    document.querySelectorAll('#hayday-der-pills .portion-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const val = pill.getAttribute('data-select-der');
        const sel = document.getElementById('plan-der');
        if (sel && val) {
          sel.value = val;
          this.playSfx('pop');
          updateFoodCostPreview();
        }
      });
    });

    document.getElementById('plan-diet').addEventListener('change', updateFoodCostPreview);
    document.getElementById('plan-der').addEventListener('change', updateFoodCostPreview);

    document.getElementById('btn-feed-colostrum').addEventListener('click', () => this.actionFeedColostrum());
    document.getElementById('btn-save-diet-plan').addEventListener('click', () => this.saveDietPlan());

    // Drawer 2: Behavior, Hygiene & Room Decoration
    document.getElementById('btn-play-indoor').addEventListener('click', () => this.actionPlayIndoor());
    document.getElementById('btn-play-outdoor').addEventListener('click', () => this.actionPlayOutdoor());
    document.getElementById('btn-leave-park')?.addEventListener('click', () => this.leavePublicPark());

    const nModal = document.getElementById('neighbor-pet-modal');
    document.getElementById('btn-neighbor-close')?.addEventListener('click', () => this.closeNeighborModal());
    const npcModal = document.getElementById('npc-doctor-modal');
    document.getElementById('btn-npc-close')?.addEventListener('click', () => npcModal?.classList.remove('open'));
    npcModal?.addEventListener('click', (e) => { if (e.target === npcModal) npcModal.classList.remove('open'); });
    const stModal = document.getElementById('station-npc-modal');
    document.getElementById('btn-station-npc-close')?.addEventListener('click', () => stModal?.classList.remove('open'));
    stModal?.addEventListener('click', (e) => { if (e.target === stModal) stModal.classList.remove('open'); });
    const rkModal = document.getElementById('ranking-stage-modal');
    document.getElementById('btn-ranking-close')?.addEventListener('click', () => rkModal?.classList.remove('open'));
    rkModal?.addEventListener('click', (e) => { if (e.target === rkModal) rkModal.classList.remove('open'); });
    document.querySelectorAll('#ranking-species-tabs button[data-rank-sp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openRankingStageModal(btn.getAttribute('data-rank-sp') || 'dog');
      });
    });

    document.querySelectorAll('#park-emote-bar button[data-park-emote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const em = btn.getAttribute('data-park-emote') || '❤️';
        this.dog3D.triggerHappyJump();
        this.playSfx('pet');
        this.spawnFloatingFX(`${em} ${this.getPetDisplayName(this.state)} ${em}`);
        if (window.firebaseService?.updateParkEmote) {
          window.firebaseService.updateParkEmote(em);
        }
      });
    });

    document.getElementById('btn-park-photo')?.addEventListener('click', () => {
      try {
        this.dog3D.renderer.render(this.dog3D.scene, this.dog3D.camera);
        const dataUrl = this.dog3D.canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `vetsim_park_${Date.now()}.png`;
        a.click();
        this.playSfx('levelup');
        this.showToast('📸 บันทึกภาพที่ระลึกในสวนสาธารณะเรียบร้อย!', 'success');
      } catch (e) {
        this.showToast('⚠️ ไม่สามารถบันทึกภาพได้ในขณะนี้', 'warn');
      }
    });
    document.getElementById('btn-npc-checkup')?.addEventListener('click', () => this.npcDoctorFreeCheckup());
    document.getElementById('btn-npc-bonus')?.addEventListener('click', () => this.npcDoctorGrantBonus());
    nModal?.addEventListener('click', (e) => {
      if (e.target === nModal) this.closeNeighborModal();
    });
    document.getElementById('btn-neighbor-greet')?.addEventListener('click', () => {
      if (!this.selectedNeighbor) return;
      const targetNeighbor = this.selectedNeighbor;
      const { petName, ownerName } = targetNeighbor;
      this.closeNeighborModal();
      this.dog3D.walkToNeighbor(targetNeighbor);
      this.dog3D.triggerHappyJump();
      this.playSfx('pet');
      this.spawnFloatingFX(`💕 วิ่งไปทักทาย ${petName} ของ ${ownerName}!`);
      this.showToast(`🐾 น้องกำลังวิ่งไปทักทาย <strong>${petName}</strong> (ของ ${ownerName}) อย่างร่าเริง!`, 'success');
    });
    document.getElementById('btn-brush-teeth').addEventListener('click', () => this.actionBrushTeeth());
    document.getElementById('btn-clean-ears').addEventListener('click', () => this.actionCleanEars());

    document.querySelectorAll('#room-theme-pills button[data-room-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.state.roomDecor) {
          this.state.roomDecor = { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true };
        }
        this.state.roomDecor.theme = btn.getAttribute('data-room-theme') || 'cozy_wood';
        this.playSfx('pop');
        this.syncAllUI();
      });
    });

    document.querySelectorAll('#room-prop-pills button[data-room-prop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.state.roomDecor) {
          this.state.roomDecor = { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true };
        }
        const propKey = btn.getAttribute('data-room-prop');
        if (propKey) {
          this.state.roomDecor[propKey] = this.state.roomDecor[propKey] === false;
          this.playSfx('pop');
          this.syncAllUI();
        }
      });
    });

    // Drawer 3: Parasite Control
    document.getElementById('btn-deworm').addEventListener('click', () => this.actionDeworm());
    document.getElementById('btn-tick').addEventListener('click', () => this.actionTick());
    document.getElementById('btn-hw').addEventListener('click', () => this.actionHeartworm());

    // Drawer 4: Clinic Diagnostic Tools, Quick Dose Chips & Live Rx Cost Preview
    document.getElementById('tool-pe').addEventListener('click', () => this.inspectTool('pe'));
    document.getElementById('tool-blood').addEventListener('click', () => this.inspectTool('blood'));
    document.getElementById('tool-scope').addEventListener('click', () => this.inspectTool('scope'));
    document.getElementById('tool-xray').addEventListener('click', () => this.inspectTool('xray'));

    document.querySelectorAll('#dose-helper-pills .dose-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const mult = parseFloat(chip.getAttribute('data-dose-mult')) || 1.0;
        const dis = this.getDisease();
        const targetPerKg = dis?.solution?.targetMgPerKg || 10;
        const calcMg = +(this.state.weightKg * targetPerKg * mult).toFixed(1);
        const inputEl = document.getElementById('input-dose-mg');
        if (inputEl) {
          inputEl.value = calcMg;
          this.playSfx('pop');
        }
      });
    });

    const updateClinicRxEstimate = () => this.syncClinicCostsUI();
    document.getElementById('select-drug').addEventListener('change', updateClinicRxEstimate);
    document.getElementById('select-procedure').addEventListener('change', updateClinicRxEstimate);

    document.getElementById('btn-cure-now').addEventListener('click', () => this.evaluateClinicalPlan());
  }

  closeAllDrawers() {
    document.querySelectorAll('.drawer-modal').forEach((d) => d.classList.remove('open'));
    document.querySelectorAll('.dock-item').forEach((b) => b.classList.remove('active'));
    const detailsDrawer = document.getElementById('pet-details-drawer');
    const toggleDetailsBtn = document.getElementById('btn-toggle-pet-details');
    if (detailsDrawer && detailsDrawer.classList.contains('open')) {
      detailsDrawer.classList.remove('open');
      if (toggleDetailsBtn) toggleDetailsBtn.textContent = '📊 หลอดพลัง ▾';
    }
    document.body.classList.remove('ui-overlay-busy');
  }

  actionBrushTeeth() {
    const cost = window.VET_DATA.costs.hygiene.brushTeeth || 40;

    if (this.state.activeDiseaseId === 'periodontal_disease') {
      this.chargeExpense(cost, 'hygiene', 'แปรงฟันขณะหินปูนและเหงือกอักเสบรุนแรง', true);
      this.playSfx('alert');
      this.showToast(
        `⚠️ เกิดคราบหินปูนแข็ง (Calculus) และโรคปริทันต์อักเสบรุนแรงแล้ว! การแปรงฟันเองที่บ้านไม่สามารถขจัดหินปูนใต้เหงือกได้ (เสียเงิน ${cost} ฿ ฟรี) ต้องพาไปขูดหินปูนที่ "🏥 คลินิกตรวจ"`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    const caughtEarly = (this.state.riskAccum.periodontal_disease || 0) >= 40;
    const isRedundant = this.state.dental >= 98 && (this.state.riskAccum.periodontal_disease || 0) < 15;
    this.chargeExpense(cost, 'hygiene', 'แปรงฟัน', isRedundant);

    if (isRedundant) {
      this.playSfx('alert');
      this.adjustScore(-5, 'แปรงฟันซ้ำซ้อนสิ้นเปลือง');
      this.showToast(`⚠️ ช่องปากสะอาดอยู่แล้ว (100%) การกดแปรงฟันซ้ำทันทีทำให้เสียเงิน ${cost} ฿ โดยไม่จำเป็น (-5 แต้ม)`, 'warn');
      this.syncAllUI();
      return;
    }

    this.state.lastTeethBrushWeek = this.state.ageWeeks;
    this.state.dental = Math.min(100, this.state.dental + 25);
    this.state.riskAccum.periodontal_disease = 0;

    if (caughtEarly) {
      this.playSfx('levelup');
      this.adjustScore(20, 'สังเกตกลิ่นปาก/คราบจุลินทรีย์และแปรงฟันทันเวลา!');
      this.addTimelineLog(
        `🪥 สังเกตเห็นสุนัขเริ่มมีกลิ่นปากและเขี่ยปาก จึงแปรงฟันขจัดคราบ Plaque ทันเวลา (จ่ายเพียง ${cost} ฿ ประหยัดค่าขูดหินปูนในคลินิก > 1,500 ฿!)`,
        'success'
      );
      this.showToast(
        `🎉 เยี่ยมมาก! คุณแปรงฟันขจัดคราบจุลินทรีย์ก่อนที่จะกลายเป็นหินปูนแข็งได้ทันเวลาด้วยงบเพียง ${cost} ฿ (+20 แต้ม)`,
        'success'
      );
    } else {
      this.playSfx('pop');
      this.addTimelineLog(`🪥 แปรงฟันและดูแลช่องปาก (จ่าย ${cost} ฿)`, 'success');
      this.showToast(`🪥 แปรงฟันลดคราบจุลินทรีย์เรียบร้อย (-${cost} ฿)`, 'success');
    }

    this.closeAllDrawers();
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }
  }

  actionCleanEars() {
    const cost = window.VET_DATA.costs.hygiene.cleanEars || 60;

    if (this.state.activeDiseaseId === 'otitis_externa') {
      this.chargeExpense(cost, 'hygiene', 'เช็ดหูขณะอักเสบรุนแรง', true);
      this.playSfx('alert');
      this.showToast(
        `⚠️ ช่องหูอักเสบรุนแรงและมีเชื้อยีสต์สะสมมากเกินกว่าการเช็ดหูเองที่บ้านแล้ว! (เสียค่าน้ำยา ${cost} ฿ ฟรี) ต้องพาไปตรวจและใช้ยารักษาที่ "🏥 คลินิกตรวจ"`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    const caughtEarly = this.state.riskAccum.otitis_externa >= 40;
    const isRedundant = this.state.riskAccum.otitis_externa < 15 && this.state.ageWeeks - this.state.lastEarCleanWeek <= 1;

    this.chargeExpense(cost, 'hygiene', 'เช็ดทำความสะอาดใบหู', isRedundant);

    if (isRedundant) {
      this.playSfx('alert');
      this.adjustScore(-5, 'เช็ดหูถี่เกินจำเป็น');
      this.showToast(`⚠️ เพิ่งเช็ดหูไปและช่องหูยังสะอาดดี เสียค่าน้ำยาเช็ดหู ${cost} ฿ โดยไม่จำเป็น (-5 แต้ม)`, 'warn');
      this.syncAllUI();
      return;
    }

    this.state.lastEarCleanWeek = this.state.ageWeeks;
    this.state.riskAccum.otitis_externa = 0;
    this.playSfx('levelup');

    if (caughtEarly) {
      this.adjustScore(20, 'สังเกตอาการคันหูและเช็ดหูทันเวลา!');
      this.addTimelineLog(`👂 สังเกตเห็นสุนัขเริ่มเกาหู จึงเช็ดใบหูทันเวลา (จ่ายเพียง ${cost} ฿ ประหยัดค่ารักษาหูอักเสบในคลินิก > 1,100 ฿!)`, 'success');
      this.showToast(
        `🎉 เยี่ยมมาก! คุณสังเกตเห็นท่าเกาหูระยะเริ่มต้นและเช็ดหูดูแลได้ทันเวลาด้วยงบเพียง ${cost} ฿ (ประหยัดค่ารักษาในคลินิกได้มากกว่า 1,100 ฿! +20 แต้ม)`,
        'success'
      );
    } else {
      this.addTimelineLog(`👂 ตรวจและเช็ดทำความสะอาดช่องหู (จ่าย ${cost} ฿)`, 'success');
      this.showToast(`👂 เช็ดทำความสะอาดใบหูเรียบร้อย (-${cost} ฿)`, 'success');
    }

    this.closeAllDrawers();
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }
  }

  saveDietPlan() {
    const prevDiet = this.state.currentDiet;
    this.state.currentDiet = document.getElementById('plan-diet').value;
    this.state.currentDer = document.getElementById('plan-der').value;
    const stage = this.getLifeStage();
    const weeklyCost = this.getWeeklyFoodCost();

    if (this.state.currentDiet === stage.idealDiet && this.state.riskAccum.anal_sacculitis >= 40 && this.state.activeDiseaseId === 'healthy') {
      this.state.riskAccum.anal_sacculitis = Math.max(0, this.state.riskAccum.anal_sacculitis - 45);
      this.adjustScore(20, 'ปรับสูตรอาหารแก้ภาวะไถก้นทันเวลา!');
      this.showToast('🎉 คุณสังเกตเห็นอาการไถก้น/อาหารไม่ย่อยแล้วปรับสูตรอาหารให้ตรงวัยทันเวลา!', 'success');
    } else if (parseFloat(this.state.currentDer) <= 1.2 && this.state.bcs >= 6) {
      this.state.bcs = Math.max(4, this.state.bcs - 1);
      this.state.riskAccum.hip_dysplasia = Math.max(0, this.state.riskAccum.hip_dysplasia - 35);
      this.adjustScore(20, 'คุมพลังงานลดแรงกดข้อสะโพก!');
      this.showToast('🎉 ปรับลดพลังงานเพื่อลดน้ำหนักตัว ช่วยลดค่าอาหารและลดแรงกดที่ข้อสะโพกได้ทันเวลา!', 'success');
    } else if (prevDiet !== this.state.currentDiet) {
      this.showToast(`📋 บันทึกแผนโภชนาการเรียบร้อย (ค่าอาหาร ${weeklyCost} ฿/สัปดาห์)`, 'info');
    }

    this.playSfx('pop');
    this.dog3D.setBowlDietVisual(this.state.currentDiet);

    const decor = this.state.roomDecor || { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true };
    this.dog3D.applyRoomDecor(decor);
    document.querySelectorAll('#room-theme-pills button[data-room-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-room-theme') === decor.theme);
    });
    document.querySelectorAll('#room-prop-pills button[data-room-prop]').forEach((btn) => {
      const k = btn.getAttribute('data-room-prop');
      btn.classList.toggle('active', decor[k] !== false);
    });
    this.dog3D.triggerEatFromBowl();
    this.addTimelineLog(`🥣 ตั้งค่าแผนอาหาร: ${this.state.currentDiet} | พลังงาน ${this.state.currentDer}x RER (ค่าอาหาร ${weeklyCost} ฿/สัปดาห์)`, 'info');
    this.closeAllDrawers();
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }
  }

  advanceWeeks(weeks) {
    this.playSfx('pop');
    let actualWeeks = 0;
    const startedHealthy = this.state.activeDiseaseId === 'healthy';
    const hadSubclinicalAtStart = Object.values(this.state.riskAccum || {}).some((v) => v >= 42);

    for (let i = 0; i < weeks; i++) {
      this.state.ageWeeks += 1;
      actualWeeks += 1;
      this.simulateOneWeek();

      // Stop multi-week jump immediately if a new clinical disease breaks out so student can respond
      if (weeks > 1 && startedHealthy && this.state.activeDiseaseId !== 'healthy') {
        const dis = this.getDisease();
        this.showToast(
          `🚨 หยุดการข้ามเวลาที่สัปดาห์ที่ ${this.state.ageWeeks}! สุนัขแสดงอาการป่วยเฉียบพลัน: ${dis.name} กรุณาพาเข้าคลินิกตรวจรักษาทันที`,
          'danger'
        );
        break;
      }

      // Also pause multi-week jump if a new subclinical warning appears so student can observe 3D cues early
      if (weeks > 1 && startedHealthy && !hadSubclinicalAtStart && this.state.activeDiseaseId === 'healthy') {
        const hasNewSubclinical = Object.values(this.state.riskAccum || {}).some((v) => v >= 42);
        if (hasNewSubclinical) {
          this.showToast(
            `👀 หยุดการข้ามเวลาที่สัปดาห์ที่ ${this.state.ageWeeks}! น้องเริ่มแสดงภาษากายผิดปกติระยะเริ่มต้น ลองสังเกตอาการและดูแลให้ทันเวลา`,
            'warn'
          );
          break;
        }
      }
    }
    this.evaluateAutonomousBehavior();
    this.spawnFloatingFX(`⏳ เวลาผ่านไป +${actualWeeks} สัปดาห์`);
    this.syncAllUI();
  }

  simulateOneWeek() {
    const w = this.state.ageWeeks;
    const stage = this.getLifeStage();
    const { maternal, genetics, environment } = this.state.profile;

    // 1. Monthly Owner Allowance every 4 weeks (+1,800 ฿)
    if (w % 4 === 0) {
      const allowance = window.VET_DATA.costs.monthlyAllowance || 1800;
      this.state.budget += allowance;
      this.addTimelineLog(`💰 ครบรอบเดือน (สัปดาห์ที่ ${w}): ได้รับงบดูแลรายเดือนเพิ่ม +${allowance.toLocaleString()} ฿`, 'info');
    }

    // 2. Weekly Food Expense Deduction
    const chosenDer = parseFloat(this.state.currentDer);
    const idealDer = parseFloat(stage.idealDerFactor);
    const derDiff = chosenDer - idealDer;
    const weeklyFoodCost = this.getWeeklyFoodCost();
    const isOverfeedingWaste = derDiff >= 0.6;
    this.chargeExpense(weeklyFoodCost, 'food', 'ค่าอาหารรายสัปดาห์', false);
    if (isOverfeedingWaste) {
      const extraWaste = Math.round(weeklyFoodCost * 0.25);
      this.state.expenses.wasted += extraWaste;
    }

    if (w === 2 && !this.state.colostrumFed) {
      this.state.immunity = Math.max(10, this.state.immunity - 15);
      this.adjustScore(-20, 'พลาดช่วงป้อน Colostrum');
      this.addTimelineLog('⚠️ ลำไส้ลูกสุนัขปิดการดูดซึม IgG (Gut Closure) โดยไม่ได้รับนมน้ำเหลือง!', 'danger');
    }

    const dietMismatch = this.state.currentDiet !== stage.idealDiet;
    if (dietMismatch) {
      this.state.nutrition = Math.max(20, this.state.nutrition - 10);
      const analSacGain = 22 * (genetics.analSacRiskMult || 1.0);
      this.state.riskAccum.anal_sacculitis += analSacGain;
    } else {
      this.state.nutrition = Math.min(100, this.state.nutrition + 4);
      this.state.riskAccum.anal_sacculitis = Math.max(0, this.state.riskAccum.anal_sacculitis - 5);
    }

    if (derDiff >= 0.5 && w % 2 === 0) {
      this.state.bcs = Math.min(9, this.state.bcs + 1);
    } else if (derDiff <= -0.5 && w % 2 === 0) {
      this.state.bcs = Math.max(1, this.state.bcs - 1);
    }

    if (this.state.bcs >= 6 && w >= 10) {
      const hipGain = (this.state.bcs - 5) * 16 * (genetics.hipRiskMult || 1.0);
      this.state.riskAccum.hip_dysplasia += hipGain;
    }

    const bcsMod = 1 + (this.state.bcs - 5) * 0.09;
    if (this.state.species === 'cat') {
      if (w <= 8) this.state.weightKg = +((0.10 + w * 0.10) * bcsMod).toFixed(2);
      else if (w <= 26) this.state.weightKg = +((0.90 + (w - 8) * 0.095) * bcsMod).toFixed(2);
      else if (w <= 52) this.state.weightKg = +((2.61 + (w - 26) * 0.06) * bcsMod).toFixed(2);
      else this.state.weightKg = +(4.2 * bcsMod).toFixed(2);
    } else if (this.state.species === 'rabbit') {
      if (w <= 8) this.state.weightKg = +((0.06 + w * 0.055) * bcsMod).toFixed(2);
      else if (w <= 26) this.state.weightKg = +((0.50 + (w - 8) * 0.065) * bcsMod).toFixed(2);
      else if (w <= 52) this.state.weightKg = +((1.67 + (w - 26) * 0.022) * bcsMod).toFixed(2);
      else this.state.weightKg = +(2.25 * bcsMod).toFixed(2);
    } else {
      if (w <= 8) this.state.weightKg = +((0.40 + w * 0.34) * bcsMod).toFixed(2);
      else if (w <= 26) this.state.weightKg = +((3.12 + (w - 8) * 0.58) * bcsMod).toFixed(2);
      else if (w <= 52) this.state.weightKg = +((13.56 + (w - 26) * 0.22) * bcsMod).toFixed(2);
      else this.state.weightKg = +(19.3 * bcsMod).toFixed(2);
    }

    if (w >= 5 && w <= 15) {
      this.state.immunity = Math.max(15, this.state.immunity - 6);
    }

    const eligibleEvents = window.VET_DATA.weeklyEvents.filter((ev) => w >= ev.minWeek && w <= ev.maxWeek);
    if (eligibleEvents.length > 0 && Math.random() < 0.32) {
      const ev = eligibleEvents[Math.floor(Math.random() * eligibleEvents.length)];
      this.addTimelineLog(ev.text, 'warn');
      if (ev.effect === 'ear_moisture') {
        this.state.riskAccum.otitis_externa += 25 * (genetics.otitisRiskMult || 1.0);
      } else if (ev.effect === 'tick_wave') {
        if (w - this.state.lastTickPrevWeek > 4) {
          this.state.riskAccum.ehrlichiosis += 35 * (environment.ehrlichiaRiskMult || 1.0);
        }
      } else if (ev.effect === 'parvo_outbreak') {
        if (this.state.immunity < 65) {
          this.state.riskAccum.parvovirus += 35 * (environment.parvoRiskMult || 1.0);
        }
      } else if (ev.effect === 'soft_stool') {
        this.state.riskAccum.anal_sacculitis += 25 * (genetics.analSacRiskMult || 1.0);
      }
    }

    const reqDewormInterval = w <= 12 ? 2 : w <= 24 ? 4 : 12;
    if (w >= 2 && w - this.state.lastDewormWeek > reqDewormInterval) {
      const toxGain = 22 * (maternal.toxocaraRiskMult || 1.0) * (environment.toxocaraRiskMult || 1.0);
      this.state.riskAccum.toxocariasis += toxGain;
    }

    if (w >= 8 && w - this.state.lastTickPrevWeek > 4) {
      const ehrGain = 18 * (environment.ehrlichiaRiskMult || 1.0) * (maternal.ehrlichiaRiskMult || 1.0);
      this.state.riskAccum.ehrlichiosis += ehrGain;
    }

    if (w >= 12 && w - this.state.lastHeartwormPrevWeek > 4) {
      const hwGain = 18 * (environment.heartwormRiskMult || 1.0);
      this.state.riskAccum.heartworm = (this.state.riskAccum.heartworm || 0) + hwGain;
    }

    if (w >= 4 && w - this.state.lastEarCleanWeek > 3) {
      const otitisGain = 16 * (genetics.otitisRiskMult || 1.0) * (environment.otitisRiskMult || 1.0);
      this.state.riskAccum.otitis_externa += otitisGain;
    }

    this.state.dental = Math.max(25, this.state.dental - 2);
    this.state.behavior = Math.max(25, this.state.behavior - 4);

    if (this.state.dental < 58) {
      const dentalGain = Math.round((65 - this.state.dental) * 0.65);
      this.state.riskAccum.periodontal_disease = (this.state.riskAccum.periodontal_disease || 0) + dentalGain;
    }

    if (this.state.activeDiseaseId === 'healthy') {
      const riskEntries = Object.entries(this.state.riskAccum).sort((a, b) => b[1] - a[1]);
      const [topDiseaseId, topRiskVal] = riskEntries[0];
      if (topRiskVal >= 100) {
        this.state.riskAccum[topDiseaseId] = 0;
        this.triggerDisease(topDiseaseId);
      }
    } else {
      this.state.vitalHealth = Math.max(12, this.state.vitalHealth - 12);
      // Emergency ICU Stabilization if student ignores active clinical disease until critical collapse
      if (this.state.vitalHealth <= 15) {
        const emergencyFee = 1200;
        this.chargeExpense(emergencyFee, 'treatment', 'ค่ารักษาพยุงชีพฉุกเฉิน (Emergency ICU)', true);
        this.state.vitalHealth = 42;
        this.adjustScore(-30, 'ปล่อยให้สัตว์ป่วยวิกฤตจนต้องเข้า ICU ฉุกเฉิน!');
        this.addTimelineLog(
          `🚑 สุนัขป่วยหนักจนเกิดภาวะวิกฤต! โรงพยาบาลสัตว์ต้องให้การพยุงชีพฉุกเฉิน (เสียค่า ICU ฉุกเฉิน ${emergencyFee.toLocaleString()} ฿ และ -30 แต้ม) กรุณาวินิจฉัยและรักษาที่คลินิกทันที!`,
          'danger'
        );
        this.showToast(
          `🚑 สุนัขทรุดหนักจากการไม่ได้รับการรักษา! เสียค่าพยุงชีพฉุกเฉิน ${emergencyFee.toLocaleString()} ฿ (-30 แต้ม) รีบเปิดแท็บ "🏥 คลินิกตรวจ" เพื่อรักษาที่ต้นเหตุ!`,
          'danger'
        );
      }
    }

    // 1-Year (52 Weeks) Lifecycle Milestone
    if (w === 52 && !this.state.milestone52Reached) {
      this.state.milestone52Reached = true;
      this.adjustScore(50, 'เลี้ยงดูสุนัขครบ 1 ปีบริบูรณ์!');
      this.addTimelineLog(
        `🎂 ครบรอบอายุ 1 ปีบริบูรณ์ (52 สัปดาห์)! สุนัขเติบโตเป็นสุนัขโตเต็มวัย (คะแนนสะสม ${this.state.score} แต้ม | งบคงเหลือ ${this.state.budget.toLocaleString()} ฿)`,
        'success'
      );
      this.showToast('🎂 ยินดีด้วย! คุณดูแลสุนัขจนเติบโตครบ 1 ปีบริบูรณ์ (52 สัปดาห์) รับโบนัส +50 แต้ม!', 'success');
    }
  }

  actionFeedColostrum() {
    const cost = window.VET_DATA.costs.colostrumSupplement || 180;
    const { maternal } = this.state.profile;

    if (this.state.ageWeeks > 2) {
      this.chargeExpense(cost, 'food', 'ป้อน Colostrum ช้าเกินไป', true);
      this.playSfx('alert');
      this.adjustScore(-15, 'ป้อนนมน้ำเหลืองช้าเกินไป');
      this.showToast(
        `❌ ผิดหลักสรีรวิทยา! อายุเกิน 48 ชม. แรก ลำไส้ลูกสุนัขเกิด Gut Closure ดูดซึม IgG ไม่ได้แล้ว (เสียค่า Colostrum ${cost} ฿ ฟรี และ -15 แต้ม)`,
        'danger'
      );
      this.syncAllUI();
      return;
    }
    if (this.state.colostrumFed) {
      this.showToast('ลูกสุนัขได้รับนมน้ำเหลืองไปแล้ว ไม่จำเป็นต้องเสียเงินซื้อซ้ำ', 'info');
      return;
    }

    this.chargeExpense(cost, 'food', 'ป้อนนมน้ำเหลือง Colostrum', false);
    this.state.colostrumFed = true;
    this.state.immunity = maternal.colostrumMaxImmunity;
    this.state.preventiveHistoryText.push(`สัปดาห์ที่ ${this.state.ageWeeks}: ได้รับ Colostrum (${cost} ฿)`);
    this.addTimelineLog(`🍼 ป้อนนมน้ำเหลืองสำเร็จ (จ่าย ${cost} ฿ | ระดับภูมิคุ้มกันแม่ MDA = ${this.state.immunity}%)`, 'success');
    this.dog3D.triggerHappyJump();
    this.playSfx('levelup');
    this.adjustScore(25, 'ป้อน Colostrum ทันเวลา');
    this.showToast(`✅ ป้อนนมน้ำเหลืองสำเร็จ (-${cost} ฿)! ลูกสุนัขได้รับ MDA (${this.state.immunity}%)`, 'success');
    this.closeAllDrawers();
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }
  }

  actionPlayIndoor() {
    if (this.state.lastIndoorPlayWeek === this.state.ageWeeks) {
      this.playSfx('pop');
      this.showToast('🏠 สัปดาห์นี้น้องเล่นในบ้านจนเหนื่อยแล้ว พักผ่อนก่อนนะ (เล่นในบ้านได้สัปดาห์ละ 1 ครั้ง)', 'info');
      this.closeAllDrawers();
      return;
    }
    this.state.lastIndoorPlayWeek = this.state.ageWeeks;
    this.state.behavior = Math.min(100, this.state.behavior + 12);
    this.dog3D.triggerPlayBall();
    this.playSfx('pet');
    this.closeAllDrawers();
    this.evaluateAutonomousBehavior();
    this.showToast('🏠 เล่นฝึกทักษะในบ้านปลอดเชื้อ (ฟรี 0 ฿) ลดความเครียดของสุนัขได้อย่างปลอดภัย', 'info');
    this.syncAllUI();
  }

  actionPlayOutdoor() {
    const w = this.state.ageWeeks;
    const cost = window.VET_DATA.costs.hygiene.outdoorPark || 50;
    const hasCore3 = this.state.completedVaccines.includes('core_3_lepto_2');
    const { environment, maternal } = this.state.profile;
    this.state.lastOutdoorWeek = w;

    this.chargeExpense(cost, 'hygiene', 'พาไปสวนสาธารณะ', w < 16 || !hasCore3);
    this.dog3D.triggerPlayBall();
    this.closeAllDrawers();

    if (!this.isGM() && (w < 16 || !hasCore3)) {
      const parvoJump = 65 * (environment.parvoRiskMult || 1.0) * (maternal.parvoRiskMult || 1.0);
      this.state.riskAccum.parvovirus += parvoJump;
      if (this.state.riskAccum.parvovirus >= 80) {
        this.state.riskAccum.parvovirus = 0;
        this.adjustScore(-25, 'พาออกนอกบ้านก่อนภูมิคุ้มกันครบ');
        this.triggerDisease('parvovirus');
        return;
      }
    }

    this.state.behavior = 100;
    this.playSfx('levelup');
    this.addTimelineLog(`🏞️ พาสุนัขไปออกกำลังกายและพบเพื่อนในสวนสาธารณะ (จ่าย ${cost} ฿)`, 'success');
    this.evaluateAutonomousBehavior();
    this.showToast(`🏞️ พาไปเดินสวนสาธารณะเรียบร้อย! พบเพื่อนสัตว์เลี้ยงของผู้เล่นอื่นด้วยนะ (-${cost} ฿)`, 'success');
    this.syncAllUI();
    this.enterPublicPark();
  }

  async enterPublicPark() {
    this.closeAllDrawers();
    document.body.classList.add('in-park-mode');
    this.dog3D.setEnvironmentMode('park', false);
    const panel = document.getElementById('park-hud-panel');
    if (panel) panel.style.display = 'flex';

    // Spawn poop piles & clear old neighbors
    this.dog3D.spawnParkNeighbors([]);

    const myPayload = {
      petName: this.getPetDisplayName(this.state),
      species: this.state.species || 'dog',
      breedId: this.state.breed?.id || 'golden',
      breedName: this.state.breed?.shortName || (this.state.species === 'cat' ? 'แมวส้ม' : this.state.species === 'rabbit' ? 'กระต่าย' : 'โกลเด้น'),
      ageWeeks: this.state.ageWeeks || 0,
      activeDiseaseId: this.state.activeDiseaseId || 'healthy'
    };

    let receivedRealtime = false;
    this._seenEmotes = this._seenEmotes || {};
    const joinedRtdb = window.firebaseService?.joinParkRealtime(myPayload, (livePlayers) => {
      receivedRealtime = true;
      if (livePlayers.length > 0) {
        this.dog3D.syncRealtimeParkNeighbors(livePlayers);
        livePlayers.forEach((p) => {
          if (p.emote && p.emoteAt && this._seenEmotes[p.uid] !== p.emoteAt) {
            this._seenEmotes[p.uid] = p.emoteAt;
            this.spawnFloatingFX(`${p.emote} ${p.petName || 'เพื่อน'} ${p.emote}`);
          }
        });
      }
    });

    // Only query Firestore fallback if RTDB didn't connect or has no other live players after 1.2s
    if (!joinedRtdb) {
      const snapshotVisitors = window.firebaseService ? await window.firebaseService.fetchParkNeighbors() : [];
      this.dog3D.spawnParkNeighbors(snapshotVisitors);
    } else {
      setTimeout(async () => {
        if (this.dog3D.environmentMode !== 'park') return;
        const liveCount = Object.keys(this.dog3D.parkNeighborMap || {}).length;
        if (!receivedRealtime || liveCount === 0) {
          const snapshotVisitors = window.firebaseService ? await window.firebaseService.fetchParkNeighbors() : [];
          this.dog3D.spawnParkNeighbors(snapshotVisitors);
        }
      }, 1200);
    }
  }

  openNeighborModal(neighbor) {
    this.selectedNeighbor = neighbor;
    const modal = document.getElementById('neighbor-pet-modal');
    const emojiEl = document.getElementById('neighbor-modal-emoji');
    const nameEl = document.getElementById('neighbor-modal-name');
    const metaEl = document.getElementById('neighbor-modal-meta');
    if (!modal) return;

    if (emojiEl) {
      emojiEl.textContent = neighbor.species === 'cat' ? '🐈' : neighbor.species === 'rabbit' ? '🐇' : '🐕';
    }
    if (nameEl) nameEl.textContent = neighbor.petName || 'น้องสัตว์เลี้ยง';
    if (metaEl) {
      const isSick = neighbor.activeDiseaseId && neighbor.activeDiseaseId !== 'healthy';
      const healthBadge = isSick
        ? `<div style="margin-top:6px; padding:5px 8px; border-radius:10px; background:#fff0f1; border:1.5px solid #e34c58; color:#9e212b; font-size:0.74rem;">🤒 <strong>สังเกตอาการ:</strong> น้องกำลังป่วย (${neighbor.activeDiseaseId}) — ควรแนะนำเจ้าของพาเข้าคลินิก!</div>`
        : `<div style="margin-top:6px; padding:4px 8px; border-radius:10px; background:#eef7ef; border:1px solid #58b831; color:#2b5d34; font-size:0.74rem;">✅ สุขภาพแข็งแรง ร่าเริงพร้อมเล่น!</div>`;
      metaEl.innerHTML = `สายพันธุ์: <strong>${neighbor.breedName || '-'}</strong> • อายุ <strong>${neighbor.ageWeeks ?? 0} สัปดาห์</strong><br>เจ้าของ: <strong>${neighbor.ownerName || 'เพื่อนร่วมชั้น'}</strong>${healthBadge}`;
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    this.playSfx('pop');
  }

  closeNeighborModal() {
    const modal = document.getElementById('neighbor-pet-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  async openRankingStageModal(speciesKey = 'dog') {
    const modal = document.getElementById('ranking-stage-modal');
    const listEl = document.getElementById('ranking-stage-list');
    if (!modal || !listEl) return;

    document.querySelectorAll('#ranking-species-tabs button[data-rank-sp]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-rank-sp') === speciesKey);
    });
    modal.classList.add('open');
    this.playSfx('pop');
    listEl.innerHTML = '<div style="text-align:center; font-size:0.78rem; color:var(--text-muted);">⏳ กำลังจัดอันดับ...</div>';

    const rows = window.firebaseService
      ? await window.firebaseService.fetchSpeciesRankings(speciesKey)
      : [];

    if (rows.length === 0) {
      listEl.innerHTML = '<div style="text-align:center; font-size:0.78rem; color:var(--text-muted); padding:12px;">ยังไม่มีนิสิตเลี้ยงสัตว์ชนิดนี้ในระบบ</div>';
      return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    listEl.innerHTML = rows
      .map((r, i) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 10px; border-radius:12px; background:${i === 0 ? '#fff3cc' : '#f4ece1'}; border:1.5px solid ${i === 0 ? '#e5a912' : '#d9c5aa'}; font-size:0.76rem;">
          <div>
            <strong>${medals[i] || `#${i + 1}`} ${r.petName}</strong>
            <span style="color:#7b5636;">(${r.breedName} • ${r.ageWeeks}w)</span>
            <div style="font-size:0.68rem; color:var(--text-muted);">เจ้าของ: ${r.ownerName}</div>
          </div>
          <strong style="color:#c98227; font-size:0.84rem;">⭐ ${r.score}</strong>
        </div>
      `)
      .join('');
  }

  openStationNpcModal(npcId) {
    const modal = document.getElementById('station-npc-modal');
    const ribbon = document.getElementById('station-npc-ribbon');
    const icon = document.getElementById('station-npc-icon');
    const title = document.getElementById('station-npc-title');
    const body = document.getElementById('station-npc-body');
    const actions = document.getElementById('station-npc-actions');
    if (!modal || !actions) return;

    this.playSfx('pop');
    actions.innerHTML = '';

    if (npcId === 'quiz') {
      ribbon.textContent = '🎓 ศาลาพี่ติวสัตวแพทย์ (ทิศเหนือ)';
      icon.textContent = '🎓';
      title.textContent = 'ควิซสัตวแพทย์รับโบนัส!';
      const qBank = [
        { q: 'วัคซีนเข็มปิดท้ายของลูกสุนัข/ลูกแมว (WSAVA) ควรฉีดที่อายุอย่างน้อยกี่สัปดาห์?', opts: ['8 สัปดาห์', '16 สัปดาห์', '4 สัปดาห์'], ans: 1 },
        { q: 'สัตว์ชนิดใดสังเคราะห์ Vitamin C เองไม่ได้และเสี่ยงโรค Scurvy?', opts: ['สุนัข', 'หนูตะเภา', 'แมว'], ans: 1 },
        { q: 'การขาดแสง UVB และแคลเซียมในเต่าบกทำให้เกิดโรคใด?', opts: ['MBD / กระดองพีระมิด', 'พาร์โวไวรัส', 'หนอนหัวใจ'], ans: 0 },
        { q: 'ยาใดห้ามใช้ในแมวและสุนัขโดยเด็ดขาดเพราะเป็นพิษรุนแรง?', opts: ['Doxycycline', 'Paracetamol', 'Pyrantel'], ans: 1 }
      ];
      const item = qBank[Math.floor(Math.random() * qBank.length)];
      body.innerHTML = `<strong>คำถาม:</strong> ${item.q}<br><span style="color:#4a8754;">(ตอบถูกได้ +25 แต้ม และ +150 ฿ สัปดาห์ละ 1 ครั้ง)</span>`;
      item.opts.forEach((optText, idx) => {
        const b = document.createElement('button');
        b.className = 'game-btn primary';
        b.style.justifyContent = 'center';
        b.textContent = optText;
        b.onclick = () => {
          if (idx === item.ans) {
            if (this.state.lastQuizBonusWeek === this.state.ageWeeks) {
              this.showToast('🎓 ตอบถูกเก่งมาก! (สัปดาห์นี้รับโบนัสควิซไปแล้ว มาเล่นใหม่สัปดาห์หน้า)', 'info');
            } else {
              this.state.lastQuizBonusWeek = this.state.ageWeeks;
              this.state.budget += 150;
              this.adjustScore(25, 'ตอบควิซพี่ติวถูก!');
              this.showToast('🎉 ตอบถูกต้อง! รับโบนัส +25 แต้ม และ +150 ฿', 'success');
              this.syncAllUI();
            }
            this.playSfx('levelup');
            modal.classList.remove('open');
          } else {
            this.playSfx('alert');
            this.showToast('❌ ยังไม่ถูกนะ ลองคิดใหม่อีกที!', 'warn');
          }
        };
        actions.appendChild(b);
      });
    } else if (npcId === 'nutrition') {
      const stage = this.getLifeStage();
      ribbon.textContent = '🧑‍🍳 บาร์โภชนาการสัตว์เลี้ยง (ทิศตะวันตก)';
      icon.textContent = '🧑‍🍳';
      title.textContent = 'คำแนะนำโภชนาการเฉพาะตัว';
      body.innerHTML = `ช่วงวัยตอนนี้: <strong>${stage.name}</strong><br>สูตรที่แนะนำ: <code>${stage.idealDiet}</code> • พลังงานที่พอดี: <strong>${stage.idealDerFactor}x RER</strong><br>หุ่นปัจจุบัน: <strong>BCS ${this.state.bcs}/9</strong>`;
      const b = document.createElement('button');
      b.className = 'game-btn green';
      b.style.justifyContent = 'center';
      b.textContent = '🥗 รับขนมสุขภาพฟรี (+15% โภชนาการ • สัปดาห์ละครั้ง)';
      b.onclick = () => {
        if (this.state.lastNutriSnackWeek === this.state.ageWeeks) {
          this.showToast('🧑‍🍳 สัปดาห์นี้รับขนมสุขภาพไปแล้วนะจ๊ะ!', 'info');
          return;
        }
        this.state.lastNutriSnackWeek = this.state.ageWeeks;
        this.state.nutrition = Math.min(100, this.state.nutrition + 15);
        this.playSfx('levelup');
        this.showToast('🥗 น้องกินขนมสุขภาพอร่อยมาก! โภชนาการ +15%', 'success');
        modal.classList.remove('open');
        this.syncAllUI();
      };
      actions.appendChild(b);
    } else if (npcId === 'groomer') {
      ribbon.textContent = '✂️ ซุ้มกรูมมิ่งใจดี (ทิศตะวันออก)';
      icon.textContent = '✂️';
      title.textContent = 'อาบน้ำ-แต่งขน-เช็ดหูในสวน';
      body.innerHTML = 'บริการดูแลความสะอาดฟรีสำหรับนิสิตในสวน! ช่วยลดความเสี่ยงโรคหู/ผิวหนัง และทำให้น้องอารมณ์ดีสุดๆ';
      const b = document.createElement('button');
      b.className = 'game-btn amber';
      b.style.justifyContent = 'center';
      b.textContent = '✨ แต่งขน & ทำความสะอาดฟรี! (สัปดาห์ละครั้ง)';
      b.onclick = () => {
        if (this.state.lastGroomParkWeek === this.state.ageWeeks) {
          this.showToast('✂️ สัปดาห์นี้เพิ่งแต่งขนไป ตัวหอมอยู่เลยจ้า!', 'info');
          return;
        }
        this.state.lastGroomParkWeek = this.state.ageWeeks;
        this.state.riskAccum.otitis_externa = Math.max(0, (this.state.riskAccum.otitis_externa || 0) - 35);
        this.state.behavior = 100;
        this.playSfx('levelup');
        this.showToast('✨ น้องตัวหอมฟุ้ง! ลดเสี่ยงโรคหู/ผิวหนัง และอารมณ์ดี 100%', 'success');
        modal.classList.remove('open');
        this.syncAllUI();
      };
      actions.appendChild(b);
    }

    modal.classList.add('open');
  }

  openNpcDoctorModal() {
    const modal = document.getElementById('npc-doctor-modal');
    const report = document.getElementById('npc-doctor-report');
    if (report) {
      report.innerHTML = 'อ.จจ เดินตรวจเยี่ยมสัตว์เลี้ยงในสวนอยู่พอดี อยากให้ช่วยตรวจสุขภาพเบื้องต้นฟรี หรือรับทุนดูแลน้องไหมจ๊ะ?';
    }
    if (modal) modal.classList.add('open');
    this.playSfx('pop');
  }

  npcDoctorFreeCheckup() {
    const report = document.getElementById('npc-doctor-report');
    const r = this.state.riskAccum || {};
    const top = Object.entries(r).sort((a, b) => b[1] - a[1])[0];
    this.playSfx('levelup');
    if (this.state.activeDiseaseId !== 'healthy') {
      const dis = this.getDisease();
      if (report) {
        report.innerHTML = `<span style="color:#b52430;"><strong>🚨 อ.จจ ตรวจพบอาการป่วยชัดเจน!</strong></span><br>น้องกำลังป่วยเป็น <strong>${dis.name}</strong> รีบกลับไปเปิดแท็บ <strong>🏥 หาคุณหมอ</strong> เพื่อตรวจแล็บและรักษาด่วนเลยจ้า!`;
      }
      return;
    }
    if (top && top[1] >= 35) {
      if (report) {
        report.innerHTML = `<span style="color:#9e5c11;"><strong>👀 อ.จจ ตรวจพบความเสี่ยงสะสม!</strong></span><br>ความเสี่ยงสูงสุดตอนนี้คือ <code>${top[0]}</code> (${Math.round(top[1])}/100) แนะนำให้รีบดูแลป้องกัน (เช็ดหู/แปรงฟัน/ถ่ายพยาธิ/ปรับอาหาร) ก่อนจะลุกลามนะจ๊ะ!`;
      }
    } else {
      if (report) {
        report.innerHTML = `<span style="color:#2b6e1c;"><strong>✅ อ.จจ ตรวจแล้ว สุขภาพดีเยี่ยม!</strong></span><br>ไม่พบความเสี่ยงโรคสะสมที่อันตราย (BCS ${this.state.bcs}/9 • ภูมิคุ้มกัน ${this.state.immunity}%) เลี้ยงดูได้เก่งมากจ้า!`;
      }
    }
  }

  npcDoctorGrantBonus() {
    if (this.state.lastNpcBonusWeek === this.state.ageWeeks) {
      this.playSfx('alert');
      this.showToast('👩‍⚕️ สัปดาห์นี้รับทุนดูแลจาก อ.จจ ไปแล้วนะจ๊ะ มาเจอกันใหม่สัปดาห์หน้า!', 'info');
      return;
    }
    this.state.lastNpcBonusWeek = this.state.ageWeeks;
    this.state.budget += 200;
    this.playSfx('levelup');
    this.adjustScore(10, 'คุยกับ อ.จจ ในสวน!');
    this.addTimelineLog('👩‍⚕️ พบ อ.จจ ในสวนสาธารณะ ได้รับคำแนะนำและทุนดูแลสัตว์เลี้ยง +200 ฿', 'success');
    this.showToast('🎁 อ.จจ มอบทุนดูแลสัตว์เลี้ยง +200 ฿ และ +10 แต้ม!', 'success');
    document.getElementById('npc-doctor-modal')?.classList.remove('open');
    this.syncAllUI();
  }

  onScoopParkPoop() {
    this.playSfx('levelup');
    this.adjustScore(5, 'เก็บอึในสวน ลดไข่พยาธิ!');
    this.showToast('💩 เก็บอึในสวนสาธารณะเรียบร้อย! ช่วยลดการแพร่ไข่พยาธิไส้เดือน (+5 แต้ม)', 'success');
    this.syncAllUI();
  }

  leavePublicPark() {
    this.closeNeighborModal();
    document.body.classList.remove('in-park-mode');
    if (window.firebaseService?.leaveParkRealtime) {
      window.firebaseService.leaveParkRealtime();
    }
    this.dog3D.parkNeighborMap = {};
    this.dog3D.parkWalkTarget = null;
    if (this.dog3D.parkPetPos) this.dog3D.parkPetPos.set(0, 0, 0);
    this.dog3D.parkPetRotY = 0.25;
    const panel = document.getElementById('park-hud-panel');
    if (panel) panel.style.display = 'none';
    this.dog3D.setEnvironmentMode('home', false);
    const decor = this.state.roomDecor || { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true };
    this.dog3D.applyRoomDecor(decor);
    this.playSfx('pop');
    this.showToast('🏡 พาน้องกลับมาพักผ่อนที่บ้านเรียบร้อยแล้ว!', 'info');
  }

  actionDeworm() {
    const w = this.state.ageWeeks;
    const cost = window.VET_DATA.costs.preventive.deworm || 100;

    if (w < 2) {
      this.chargeExpense(cost, 'preventive', 'ถ่ายพยาธิเร็วเกินเกณฑ์', true);
      this.playSfx('alert');
      this.adjustScore(-15, 'ถ่ายพยาธิเร็วเกินเกณฑ์');
      this.showToast(
        `❌ ผิดเกณฑ์อายุ! การถ่ายพยาธิไส้เดือนในลูกสุนัขเริ่มที่อายุ 2 สัปดาห์ขึ้นไป (เสียค่ายา ${cost} ฿ ฟรี และ -15 แต้ม)`,
        'danger'
      );
      this.syncAllUI();
      return;
    }

    if (w - this.state.lastDewormWeek < 2) {
      this.chargeExpense(cost, 'preventive', 'ถ่ายพยาธิซ้ำถี่เกินไป', true);
      this.playSfx('alert');
      this.adjustScore(-10, 'ให้ยาถ่ายพยาธิซ้ำซ้อน');
      this.showToast(
        `⚠️ เพิ่งป้อนยาถ่ายพยาธิไปเมื่อสัปดาห์ที่ ${this.state.lastDewormWeek}! การให้ซ้ำถี่เกิน 2 สัปดาห์เป็นการสิ้นเปลืองงบ (${cost} ฿) โดยไม่จำเป็น (-10 แต้ม)`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    this.chargeExpense(cost, 'preventive', 'ยาถ่ายพยาธิทางเดินอาหาร', false);
    const caughtSubclinical = this.state.riskAccum.toxocariasis >= 42 && this.state.activeDiseaseId === 'healthy';
    this.state.lastDewormWeek = w;
    this.state.riskAccum.toxocariasis = 0;
    this.state.preventiveHistoryText.push(`สัปดาห์ที่ ${w}: ถ่ายพยาธิ (${cost} ฿)`);
    this.addTimelineLog(`🪱 ป้อนยาถ่ายพยาธิลำไส้ที่อายุ ${w} สัปดาห์ (จ่าย ${cost} ฿)`, 'success');
    this.playSfx('levelup');
    this.adjustScore(caughtSubclinical ? 25 : 15, caughtSubclinical ? 'สังเกตพุงกางเริ่มต้นและถ่ายพยาธิทัน!' : 'ถ่ายพยาธิเหมาะสม');
    this.evaluateAutonomousBehavior();
    this.showToast(`✅ ป้อนยาถ่ายพยาธิที่อายุ ${w} สัปดาห์เรียบร้อย (-${cost} ฿)!`, 'success');
    this.syncAllUI();
  }

  actionTick() {
    const w = this.state.ageWeeks;
    const cost = window.VET_DATA.costs.preventive.tick || 320;

    if (w < 6) {
      this.chargeExpense(cost, 'preventive', 'ให้ยาเห็บหมัดก่อนเกณฑ์อายุ', true);
      this.playSfx('alert');
      this.adjustScore(-15, 'ให้ยาเห็บหมัดในลูกหมาอ่อนเกินไป');
      this.showToast(
        `❌ อันตราย! ยาป้องกันเห็บหมัดห้ามใช้ในลูกสุนัขอายุต่ำกว่า 6–8 สัปดาห์ (เสียค่ายา ${cost} ฿ ฟรี และ -15 แต้ม)`,
        'danger'
      );
      this.syncAllUI();
      return;
    }

    if (w - this.state.lastTickPrevWeek < 3) {
      this.chargeExpense(cost, 'preventive', 'ให้ยาเห็บหมัดซ้ำก่อนครบเดือน', true);
      this.playSfx('alert');
      this.adjustScore(-10, 'ให้ยาเห็บหมัดซ้ำซ้อนสิ้นเปลือง');
      this.showToast(
        `⚠️ ยาป้องกันเห็บหมัดออกฤทธิ์คุ้มครองนาน 4 สัปดาห์! การกดให้ซ้ำตั้งแต่สัปดาห์ที่ ${w} ทำให้สูญเงิน ${cost} ฿ ฟรี (-10 แต้ม)`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    this.chargeExpense(cost, 'preventive', 'ยาป้องกันเห็บหมัด', false);
    this.state.lastTickPrevWeek = w;
    this.state.riskAccum.ehrlichiosis = 0;
    this.state.preventiveHistoryText.push(`สัปดาห์ที่ ${w}: ป้องกันเห็บหมัด (${cost} ฿)`);
    this.addTimelineLog(`🕷️ ให้ยาป้องกันเห็บหมัดที่อายุ ${w} สัปดาห์ (จ่าย ${cost} ฿ คุ้มครอง 4 สัปดาห์)`, 'success');
    this.playSfx('levelup');
    this.adjustScore(15, 'ป้องกันเห็บหมัดถูกช่วงวัย');
    this.evaluateAutonomousBehavior();
    this.showToast(`✅ ให้ยาป้องกันเห็บหมัดที่อายุ ${w} สัปดาห์เรียบร้อย (-${cost} ฿)`, 'success');
    this.syncAllUI();
  }

  actionHeartworm() {
    const w = this.state.ageWeeks;
    const cost = window.VET_DATA.costs.preventive.heartworm || 180;

    if (this.state.activeDiseaseId === 'heartworm') {
      this.chargeExpense(cost, 'preventive', 'ให้ยาป้องกันขณะป่วยโรคหนอนหัวใจตัวเต็มวัย', true);
      this.playSfx('alert');
      this.showToast(
        `⚠️ สุนัขป่วยเป็นโรคพยาธิหนอนหัวใจตัวเต็มวัยในหลอดเลือดปอดแล้ว! ยาป้องกันรายเดือนฆ่าได้เฉพาะตัวอ่อนระยะ L3–L4 เท่านั้น ต้องพาไปรักษาด้วย Melarsomine ที่ "🏥 คลินิกตรวจ"`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    if (w < 6) {
      this.chargeExpense(cost, 'preventive', 'ให้ยาหนอนหัวใจเร็วเกินเกณฑ์', true);
      this.playSfx('alert');
      this.adjustScore(-15, 'ให้ยาหนอนหัวใจเร็วเกินเกณฑ์');
      this.showToast(
        `❌ เร็วเกินไป! การป้องกันพยาธิหนอนหัวใจเริ่มที่อายุ 6–8 สัปดาห์ขึ้นไป (เสียค่ายา ${cost} ฿ ฟรี และ -15 แต้ม)`,
        'danger'
      );
      this.syncAllUI();
      return;
    }

    if (w - this.state.lastHeartwormPrevWeek < 3) {
      this.chargeExpense(cost, 'preventive', 'ให้ยาหนอนหัวใจซ้ำก่อนครบเดือน', true);
      this.playSfx('alert');
      this.adjustScore(-10, 'ให้ยาหนอนหัวใจซ้ำซ้อน');
      this.showToast(
        `⚠️ ยาป้องกันหนอนหัวใจให้เดือนละ 1 ครั้ง (ทุก 4 สัปดาห์)! การกดให้ซ้ำเร็วเกินไปทำให้เสียเงิน ${cost} ฿ ฟรี (-10 แต้ม)`,
        'warn'
      );
      this.syncAllUI();
      return;
    }

    this.chargeExpense(cost, 'preventive', 'ยาป้องกันหนอนหัวใจ', false);
    this.state.lastHeartwormPrevWeek = w;
    this.state.riskAccum.heartworm = 0;
    this.state.preventiveHistoryText.push(`สัปดาห์ที่ ${w}: ป้องกันหนอนหัวใจ (${cost} ฿)`);
    this.addTimelineLog(`❤️‍🩹 ให้ยาป้องกันพยาธิหนอนหัวใจที่อายุ ${w} สัปดาห์ (จ่าย ${cost} ฿ คุ้มครอง 4 สัปดาห์)`, 'success');
    this.playSfx('levelup');
    this.adjustScore(15, 'ป้องกันหนอนหัวใจถูกต้อง');
    this.evaluateAutonomousBehavior();
    this.showToast(`✅ ให้ยาป้องกันพยาธิหนอนหัวใจที่อายุ ${w} สัปดาห์เรียบร้อย (-${cost} ฿)`, 'success');
    this.syncAllUI();
  }

  administerVaccine(vacId) {
    const vac = this.getVaccinesList().find((v) => v.id === vacId);
    if (!vac) return;
    const w = this.state.ageWeeks;
    const cost = vac.cost || 350;

    if (this.state.activeDiseaseId !== 'healthy') {
      this.chargeExpense(cost, 'preventive', `ฉีด ${vac.name} ขณะสัตว์ป่วย`, true);
      this.playSfx('alert');
      this.adjustScore(-25, 'ฉีดวัคซีนขณะสัตว์ป่วย!');
      this.showToast(
        `❌ ข้อห้ามทางคลินิก! ห้ามฉีดวัคซีนในขณะที่สัตว์กำลังป่วยหรือมีไข้ (สูญเสียค่าวัคซีน ${cost} ฿ ฟรี และ -25 แต้ม)`,
        'danger'
      );
      this.syncAllUI();
      return;
    }

    if (vac.prereq && !this.state.completedVaccines.includes(vac.prereq)) {
      this.playSfx('alert');
      this.adjustScore(-20, 'ฉีดวัคซีนข้ามลำดับ!');
      this.showToast(`❌ ลำดับวัคซีนไม่ถูกต้อง! ${vac.wrongOrderMsg} (-20 แต้ม)`, 'danger');
      return;
    }

    if (w < vac.minValidWeek) {
      this.chargeExpense(cost, 'preventive', `ฉีด ${vac.name} ก่อนเกณฑ์ (ติด MDA)`, true);
      this.playSfx('alert');
      this.adjustScore(-20, 'ฉีดวัคซีนก่อนเกณฑ์อายุ!');
      this.addTimelineLog(`❌ ฉีด ${vac.name} เร็วเกินเกณฑ์ที่อายุ ${w} สัปดาห์ (ภูมิแม่บล็อกวัคซีน สูญเงิน ${cost} ฿ ฟรี!)`, 'danger');
      this.showToast(`❌ ${vac.tooEarlyMsg} (-20 แต้ม)`, 'danger');
      this.syncAllUI();
      return;
    }

    // Enforce minimum booster interval spacing (e.g. 2-4 weeks between Core boosters)
    if (vac.prereq && this.state.vaccineGivenWeek && this.state.vaccineGivenWeek[vac.prereq] !== undefined) {
      const prevWeek = this.state.vaccineGivenWeek[vac.prereq];
      const minGap = vac.minIntervalWeeks || 2;
      if (w - prevWeek < minGap) {
        this.chargeExpense(cost, 'preventive', `ฉีด ${vac.name} กระชั้นชิดเกินไป`, true);
        this.playSfx('alert');
        this.adjustScore(-20, 'ฉีดวัคซีนกระตุ้นถี่เกินเกณฑ์!');
        this.addTimelineLog(
          `❌ ฉีดวัคซีนกระตุ้น ${vac.name} ห่างจากเข็มก่อนเพียง ${w - prevWeek} สัปดาห์ (ต้องเว้นระยะอย่างน้อย ${minGap} สัปดาห์ สูญเงิน ${cost} ฿ ฟรี!)`,
          'danger'
        );
        this.showToast(
          `❌ ฉีดวัคซีนกระตุ้นกระชั้นชิดเกินไป! เพิ่งฉีดเข็มก่อนเมื่อสัปดาห์ที่ ${prevWeek} ต้องเว้นระยะอย่างน้อย ${minGap} สัปดาห์เพื่อให้ Memory B-cells พัฒนาเต็มที่ (เสียเงิน ${cost} ฿ ฟรี และ -20 แต้ม)`,
          'danger'
        );
        this.syncAllUI();
        return;
      }
    }

    if (!this.state.completedVaccines.includes(vacId)) {
      this.chargeExpense(cost, 'preventive', vac.name, false);
      this.state.completedVaccines.push(vacId);
      if (!this.state.vaccineGivenWeek) this.state.vaccineGivenWeek = {};
      this.state.vaccineGivenWeek[vacId] = w;
      this.state.immunity = Math.min(100, this.state.immunity + vac.immunityBoost);
      this.state.preventiveHistoryText.push(`สัปดาห์ที่ ${w}: ฉีด ${vac.name} (${cost} ฿)`);
      this.addTimelineLog(`💉 ฉีดวัคซีน ${vac.name} ที่อายุ ${w} สัปดาห์ (จ่าย ${cost} ฿)`, 'success');
      this.dog3D.triggerHappyJump();
      this.playSfx('levelup');
      this.adjustScore(30, 'วางแผนวัคซีนถูกต้อง');
      this.showToast(`🎉 ฉีด ${vac.name} ที่อายุ ${w} สัปดาห์ ถูกต้องตามหลักภูมิคุ้มกันวิทยา! (-${cost} ฿ | +30 แต้ม)`, 'success');
      this.renderVaccinesGrid();
      this.syncAllUI();
    }
  }

  triggerDisease(diseaseId) {
    this.state.activeDiseaseId = diseaseId;
    this.state.inspectedTools = { pe: false, blood: false, scope: false, xray: false };
    this.state.currentVisitDiagCost = 0;
    this.state.vitalHealth = 52;
    this.playSfx('alert');

    document.getElementById('select-dx').value = '';
    document.getElementById('select-drug').value = '';
    document.getElementById('select-procedure').value = '';
    document.getElementById('input-dose-mg').value = '';
    document.getElementById('clinical-eval-box').style.display = 'none';

    const dis = this.getDisease();
    this.evaluateAutonomousBehavior();
    this.addTimelineLog(`🚨 อาการลุกลามเป็นโรคระดับคลินิก (ต้องพาเข้าคลินิกและมีค่าใช้จ่ายการรักษา): ${dis.observableBubble}`, 'danger');
    this.syncAllUI();
  }

  inspectTool(toolKey) {
    if (this.state.inspectedTools[toolKey]) {
      this.showToast('ตรวจรายการนี้ไปแล้ว ดูผลตรวจได้ในกล่องด้านล่าง (ไม่เสียค่าตรวจซ้ำ)', 'info');
      return;
    }

    const cost = window.VET_DATA.costs.diagnostics[toolKey] || 150;
    const dis = this.getDisease();
    const isRelevant = (dis.relevantTools || ['pe']).includes(toolKey);

    this.state.inspectedTools[toolKey] = true;
    this.state.currentVisitDiagCost += cost;
    this.chargeExpense(cost, 'diagnostics', `ส่งตรวจ ${toolKey.toUpperCase()}`, !isRelevant);

    if (!isRelevant) {
      this.playSfx('alert');
      this.adjustScore(-8, `สั่งตรวจ ${toolKey.toUpperCase()} เกินจำเป็น`);
      this.showToast(
        `⚠️ ผลตรวจ ${toolKey.toUpperCase()} ออกแล้ว (จ่าย ${cost} ฿) — แต่ในทางคลินิก การส่งตรวจนี้ไม่จำเป็นต่อการยืนยันโรคของเคสนี้ (Over-testing -8 แต้ม)`,
        'warn'
      );
    } else {
      this.playSfx('pop');
      this.showToast(`🔬 ส่งตรวจ ${toolKey.toUpperCase()} เรียบร้อย (ค่าตรวจ ${cost} ฿)`, 'info');
    }

    this.syncAllUI();
  }

  syncClinicCostsUI() {
    const diagEl = document.getElementById('ui-clinic-diag-cost');
    const rxEl = document.getElementById('ui-clinic-rx-cost');
    const totalClinicEl = document.getElementById('ui-clinic-total-spent');

    const drug = document.getElementById('select-drug')?.value || '';
    const proc = document.getElementById('select-procedure')?.value || '';
    const drugCost = window.VET_DATA.costs.drugBaseCost[drug] || 0;
    const procCost = window.VET_DATA.costs.procedures[proc] || 0;
    const estRx = drugCost + procCost;

    if (diagEl) diagEl.textContent = `${this.state.currentVisitDiagCost.toLocaleString()} ฿`;
    if (rxEl) rxEl.textContent = `${estRx.toLocaleString()} ฿`;
    if (totalClinicEl) {
      const totalClinic = this.state.expenses.diagnostics + this.state.expenses.treatment;
      totalClinicEl.textContent = `${totalClinic.toLocaleString()} ฿`;
    }
  }

  evaluateClinicalPlan() {
    const dis = this.getDisease();
    const evalBox = document.getElementById('clinical-eval-box');
    evalBox.style.display = 'block';

    if (dis.id === 'healthy') {
      evalBox.style.background = 'rgba(14,165,233,0.18)';
      evalBox.style.border = '1px solid #38bdf8';
      evalBox.innerHTML =
        'สุนัขยังไม่ป่วยเป็นโรคระดับคลินิก! หากเห็นท่าทางเริ่มต้น (เช่น เริ่มเกาหู เริ่มไถก้น หรือเริ่มซึม) สามารถดูแลแก้ไขที่ต้นเหตุในแท็บแผนอาหาร/สุขอนามัย/ปรสิตได้เลย ซึ่งประหยัดค่าใช้จ่ายกว่าการรอให้ป่วยเข้าคลินิกหลายเท่า!';
      return;
    }

    const dx = document.getElementById('select-dx').value;
    const drug = document.getElementById('select-drug').value;
    const proc = document.getElementById('select-procedure').value;
    const enteredMg = parseFloat(document.getElementById('input-dose-mg').value);

    if (!dx || !drug || !proc || isNaN(enteredMg)) {
      this.playSfx('alert');
      evalBox.style.background = 'rgba(245,158,11,0.2)';
      evalBox.style.border = '1px solid #fbbf24';
      evalBox.innerHTML =
        '⚠️ กรุณาเลือก <strong>1. การวินิจฉัยโรค, 2. ตัวยาหลัก, 3. หัตถการร่วม และ 4. คำนวณปริมาณยา (mg)</strong> ให้ครบทั้ง 4 ข้อ!';
      return;
    }

    const drugCost = window.VET_DATA.costs.drugBaseCost[drug] || 0;
    const procCost = window.VET_DATA.costs.procedures[proc] || 0;

    if (drug === 'paracetamol_toxic') {
      const isCat = this.state.species === 'cat';
      this.chargeExpense(drugCost, 'treatment', 'สั่งยาพิษ Paracetamol', true);
      this.playSfx('alert');
      this.adjustScore(-40, isCat ? 'ใช้ยาพิษ Paracetamol ในแมว!' : 'ใช้ยาพิษต่อสุนัข!');
      evalBox.style.background = 'rgba(225,29,72,0.25)';
      evalBox.style.border = '1px solid #f43f5e';
      evalBox.innerHTML = isCat
        ? '🚨 <strong>อันตรายถึงชีวิตในแมว (-40 แต้ม)!</strong> แมวขาดเอนไซม์ <code>UGT1A6 (Glucuronyl transferase)</code> ทำให้เกิดพิษจาก Paracetamol รุนแรงมาก เกิดภาวะ <strong>Methemoglobinemia</strong> (เลือดสีช็อกโกแลต เหงือกคล้ำ หน้าและอุ้งเท้าบวม เม็ดเลือดแดงแตกเฉียบพลัน)!'
        : '🚨 <strong>อันตรายร้ายแรง (-40 แต้ม)!</strong> ห้ามใช้ Paracetamol หรือ Ibuprofen ของคนในสุนัขโดยเด็ดขาด! (สูญเสียค่ายาและเกิดพิษต่อตับ/เม็ดเลือด)';
      this.syncAllUI();
      return;
    }

    const sol = dis.solution;

    if (dx !== sol.dx) {
      this.playSfx('alert');
      this.adjustScore(-15, 'วินิจฉัยแยกโรคผิด');
      evalBox.style.background = 'rgba(225,29,72,0.22)';
      evalBox.style.border = '1px solid #f43f5e';
      evalBox.innerHTML =
        '❌ <strong>การวินิจฉัยโรคยังไม่ถูกต้อง (-15 แต้ม)!</strong> ลองตรวจสอบผลตรวจร่างกาย (PE) และผลแล็บที่จำเป็นอีกครั้ง';
      return;
    }

    if (drug !== sol.drug) {
      this.chargeExpense(drugCost, 'treatment', 'สั่งจ่ายยาไม่ตรงโรค', true);
      this.playSfx('alert');
      this.adjustScore(-10, 'เลือกตัวยาไม่ตรงโรค');
      evalBox.style.background = 'rgba(245,158,11,0.22)';
      evalBox.style.border = '1px solid #fbbf24';
      evalBox.innerHTML = `⚠️ <strong>คุณวินิจฉัยโรคถูกต้องแล้ว!</strong> แต่ตัวยาหลักที่เลือกยังไม่จำเพาะต่อโรคนี้ (สูญเสียค่ายา ${drugCost} ฿ ฟรี และ -10 แต้ม)`;
      this.syncAllUI();
      return;
    }

    if (proc !== sol.procedure) {
      this.playSfx('alert');
      this.adjustScore(-10, 'หัตถการร่วมไม่ครบถ้วน');
      evalBox.style.background = 'rgba(245,158,11,0.22)';
      evalBox.style.border = '1px solid #fbbf24';
      evalBox.innerHTML =
        '⚠️ <strong>วินิจฉัยโรคและเลือกตัวยาหลักถูกต้อง!</strong> แต่หัตถการร่วม (Supportive Care) ยังไม่ตรงกับสิ่งที่เคสนี้ต้องการ (-10 แต้ม)';
      return;
    }

    const idealMg = this.state.weightKg * sol.targetMgPerKg;
    const minMg = idealMg * 0.7;
    const maxMg = idealMg * 1.3;

    if (enteredMg < minMg || enteredMg > maxMg) {
      this.playSfx('alert');
      this.adjustScore(-10, 'คำนวณโดสยาผิดพลาด');
      const status = enteredMg < minMg ? 'ต่ำกว่าขนาดรักษา (Subtherapeutic Dose)' : 'สูงเกินขนาดปลอดภัย (Overdose!)';
      evalBox.style.background = 'rgba(225,29,72,0.22)';
      evalBox.style.border = '1px solid #f43f5e';
      evalBox.innerHTML = `❌ <strong>คำนวณขนาดยาไม่ถูกต้อง (${status})!</strong><br>น้ำหนักสุนัขคือ <strong>${this.state.weightKg} kg</strong> ขนาดยามาตรฐานของยานี้คือ <strong>${sol.targetMgPerKg} mg/kg</strong> ลองคูณคำนวณใหม่แล้วกรอกอีกครั้ง!`;
      return;
    }

    // Charge final treatment cost (Drug + Procedure)
    const rxTotalCost = drugCost + procCost;
    this.chargeExpense(rxTotalCost, 'treatment', `ค่ายาและหัตถการรักษา ${dis.name}`, false);
    const totalVisitBill = this.state.currentVisitDiagCost + rxTotalCost;

    // Check which diagnostic tools were ordered vs relevantTools
    const usedTools = Object.entries(this.state.inspectedTools)
      .filter(([, used]) => used)
      .map(([k]) => k);
    const unnecessaryTools = usedTools.filter((k) => !(dis.relevantTools || []).includes(k));
    const overTestNote =
      unnecessaryTools.length > 0
        ? `<div style="margin-top:4px; color:#fbbf24;">⚠️ <strong>หมายเหตุความคุ้มค่าทางแล็บ:</strong> คุณสั่งตรวจ <code>${unnecessaryTools
            .join(', ')
            .toUpperCase()}</code> ซึ่งไม่จำเป็นสำหรับโรคนี้ ทำให้ค่าตรวจแล็บสูงกว่าที่ควรเป็น</div>`
        : `<div style="margin-top:4px; color:#4ade80;">✅ <strong>การเลือกส่งตรวจแล็บคุ้มค่าแม่นยำ (Diagnostic Stewardship ดีเยี่ยม!):</strong> เลือกส่งตรวจเฉพาะแล็บที่จำเป็นโดยไม่สิ้นเปลืองงบเจ้าของสัตว์</div>`;

    this.state.riskAccum[dis.id] = 0;
    if (dis.id === 'toxocariasis') this.state.lastDewormWeek = this.state.ageWeeks;
    if (dis.id === 'ehrlichiosis') this.state.lastTickPrevWeek = this.state.ageWeeks;
    if (dis.id === 'heartworm') this.state.lastHeartwormPrevWeek = this.state.ageWeeks;
    if (dis.id === 'otitis_externa') this.state.lastEarCleanWeek = this.state.ageWeeks;
    if (dis.id === 'hip_dysplasia') this.state.bcs = Math.min(5, this.state.bcs);
    if (dis.id === 'periodontal_disease') {
      this.state.dental = 100;
      this.state.lastTeethBrushWeek = this.state.ageWeeks;
    }

    this.state.activeDiseaseId = 'healthy';
    this.state.vitalHealth = 100;
    this.state.inspectedTools = { pe: false, blood: false, scope: false, xray: false };
    this.dog3D.setEnvironmentMode('clinic', proc === 'iv_fluid');
    this.dog3D.triggerHappyJump();
    this.playSfx('cure');
    this.adjustScore(60, 'วินิจฉัยและรักษาแม่นยำ!');
    this.addTimelineLog(
      `🏥 รักษาโรค ${dis.name} สำเร็จ! (ใบเสร็จคลินิกรอบนี้รวม ${totalVisitBill.toLocaleString()} ฿ = ค่าตรวจ ${this.state.currentVisitDiagCost} ฿ + ค่ายา ${drugCost} ฿ + หัตถการ ${procCost} ฿)`,
      'success'
    );

    evalBox.style.background = '#eef7ef';
    evalBox.style.border = '1.5px solid #4a8754';
    evalBox.style.color = '#2b4c30';
    evalBox.innerHTML = `
      <div>🎉 <strong>รักษาสำเร็จยอดเยี่ยม (+60 แต้ม)!</strong></div>
      <div style="margin-top:6px; padding:8px 10px; background:#fdfaf5; border-radius:10px; border:1px solid #dfd1c0; color:#3b2f28;">
        <strong>🧾 ใบเสร็จรับเงินคลินิกสัตวแพทย์ (Itemized Clinic Receipt):</strong><br>
        • ค่าตรวจวินิจฉัยและห้องปฏิบัติการ: <strong>${this.state.currentVisitDiagCost.toLocaleString()} ฿</strong><br>
        • ค่ายาหลัก (${enteredMg} mg): <strong>${drugCost.toLocaleString()} ฿</strong><br>
        • ค่าหัตถการและการจัดการร่วม: <strong>${procCost.toLocaleString()} ฿</strong><br>
        <span style="color:#c86d44; font-weight:800;">💳 รวมค่าใช้จ่ายคลินิกครั้งนี้: ${totalVisitBill.toLocaleString()} ฿</span>
        (สะสมรวมทุกหมวด: ${this.state.totalSpent.toLocaleString()} ฿ | งบคงเหลือ: ${this.state.budget.toLocaleString()} ฿)
        ${overTestNote}
      </div>
      <div style="margin-top:6px;"><em>📖 สรุปพยาธิกำเนิดและการวิเคราะห์ความคุ้มค่า: ${sol.explanation}</em></div>
    `;

    if (window.firebaseService) {
      window.firebaseService.logClinicalHistoryEvent('CLINIC_TREATMENT_RECEIPT', {
        diseaseId: dis.id,
        diseaseName: dis.name,
        drugUsed: drug,
        doseMg: enteredMg,
        procedureUsed: proc,
        diagnosticToolsUsed: usedTools,
        unnecessaryTools,
        diagCost: this.state.currentVisitDiagCost,
        drugCost,
        procCost,
        totalVisitBill
      });
    }

    this.state.currentVisitDiagCost = 0;
    this.evaluateAutonomousBehavior();
    this.syncAllUI();

    if (this.dog3D.environmentMode === 'park' && window.firebaseService?.updateParkPetProfile) {
      window.firebaseService.updateParkPetProfile({
        petName: this.getPetDisplayName(this.state),
        species: this.state.species || 'dog',
        breedId: this.state.breed?.id || 'golden',
        breedName: this.state.breed?.shortName || this.state.species || 'dog',
        ageWeeks: this.state.ageWeeks || 0,
        activeDiseaseId: this.state.activeDiseaseId || 'healthy'
      });
    }
  }

  renderVaccinesGrid() {
    const grid = document.getElementById('vaccine-cards-grid');
    if (!grid) return;
    grid.innerHTML = '';

    this.getVaccinesList().forEach((vac) => {
      const isDone = this.state.completedVaccines.includes(vac.id);
      const cost = vac.cost || 350;
      const card = document.createElement('div');
      card.className = `visual-card ${isDone ? 'done' : ''}`;
      card.innerHTML = `
        <div class="card-top">
          <div class="card-emoji">${isDone ? '✅' : '💉'}</div>
          <div class="card-title">
            <h4>${vac.name} <span style="color:#c86d44; font-size:0.74rem;">(${cost} ฿)</span></h4>
            <span>${vac.desc}</span>
          </div>
        </div>
        ${
          isDone
            ? `<button class="game-btn" disabled style="justify-content:center; opacity:0.65;">ฉีดแล้ว ✓ (${cost} ฿)</button>`
            : `<button class="game-btn primary" data-vac="${vac.id}" style="justify-content:center;">ตัดสินใจฉีดเข็มนี้ (${cost} ฿)</button>`
        }
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll('button[data-vac]').forEach((btn) => {
      btn.addEventListener('click', () => this.administerVaccine(btn.getAttribute('data-vac')));
    });
  }

  syncBehaviorAnd3D() {
    const stage = this.getLifeStage();
    const dis = this.getDisease();
    const r = this.state.riskAccum;

    const bubble = document.getElementById('dog-speech');
    const sText = document.getElementById('speech-text');
    const badgeClinic = document.getElementById('badge-clinic');

    if (dis.id !== 'healthy') {
      bubble.className = 'dog-speech-bubble sick';
      sText.textContent = dis.observableBubble;
      badgeClinic.style.display = 'flex';
    } else {
      const hasSubclinicalWarning = Object.values(r).some((val) => val >= 42);
      bubble.className = hasSubclinicalWarning ? 'dog-speech-bubble sick' : 'dog-speech-bubble';
      sText.textContent = this.state.currentAutonomousCue;
      badgeClinic.style.display = 'none';
    }

    let gumHex = 0xff8da1;
    if (dis.id === 'parvovirus' || dis.id === 'ehrlichiosis' || dis.id === 'toxocariasis') {
      gumHex = 0xf1d5d9;
    }

    const bloatVal =
      dis.shapeKeyOverride && dis.shapeKeyOverride.bloat
        ? 1.0
        : r.toxocariasis >= 42
        ? 0.5
        : 0;

    this.dog3D.updateDogMorphology({
      scale: stage.scale3D,
      headProp: stage.proportionHead,
      bcs: this.state.bcs,
      bloat: bloatVal,
      gumColor: gumHex,
      earInflamed: dis.id === 'otitis_externa' || r.otitis_externa >= 45,
      ageWeeks: this.state.ageWeeks,
      breedId: this.state.breed?.id || (this.state.species === 'cat' ? 'scottish_fold' : this.state.species === 'rabbit' ? 'holland_lop' : this.state.species === 'turtle' ? 'sulcata' : this.state.species === 'bird' ? 'cockatiel' : this.state.species === 'fish' ? 'american' : 'golden')
    });

    this.dog3D.setAnimationState(this.state.currentAutonomousAnim);
  }

  syncAllUI(skipCloudSync = false) {
    const w = this.state.ageWeeks;
    const stage = this.getLifeStage();
    const weeklyFoodCost = this.getWeeklyFoodCost();
    const sp = this.state.species || 'dog';
    const isCat = sp === 'cat';
    const isRabbit = sp === 'rabbit';
    const isTurtle = sp === 'turtle';
    const isBird = sp === 'bird';
    const isFish = sp === 'fish';

    this.dog3D.setSpecies(sp);

    const petAvatarBtn = document.getElementById('btn-pet-avatar');
    if (petAvatarBtn) petAvatarBtn.textContent = isCat ? '🐱' : isRabbit ? '🐰' : isTurtle ? '🐢' : isBird ? '🦜' : isFish ? '🐹' : '🐶';

    const speechEmoji = document.getElementById('speech-emoji');
    if (speechEmoji) speechEmoji.textContent = isCat ? '🐈' : isRabbit ? '🐇' : isTurtle ? '🐢' : isBird ? '🦜' : isFish ? '🐹' : '🐕';

    const petNameEl = document.getElementById('ui-pet-name');
    if (petNameEl) {
      const baseName = this.getPetDisplayName(this.state);
      const breedTag = this.state.breed?.shortName ? ` (${this.state.breed.shortName})` : '';
      petNameEl.textContent = `${baseName}${breedTag}`;
    }

    const btnDog = document.getElementById('btn-species-dog');
    const btnCat = document.getElementById('btn-species-cat');
    const btnRabbit = document.getElementById('btn-species-rabbit');
    const btnTurtle = document.getElementById('btn-species-turtle');
    const btnBird = document.getElementById('btn-species-bird');
    const btnFish = document.getElementById('btn-species-fish');
    if (btnDog) btnDog.classList.toggle('active-filter', sp === 'dog');
    if (btnCat) btnCat.classList.toggle('active-filter', sp === 'cat');
    if (btnRabbit) btnRabbit.classList.toggle('active-filter', sp === 'rabbit');
    if (btnTurtle) btnTurtle.classList.toggle('active-filter', sp === 'turtle');
    if (btnBird) btnBird.classList.toggle('active-filter', sp === 'bird');
    if (btnFish) btnFish.classList.toggle('active-filter', sp === 'fish');

    document.getElementById('ui-case-hn').textContent = this.state.caseHn;
    document.getElementById('ui-age').textContent = `${w} สัปดาห์`;
    document.getElementById('ui-weight').textContent = `${this.state.weightKg} kg`;
    document.getElementById('ui-xp').textContent = `${this.state.score} แต้ม`;

    const bcsMood =
      this.state.bcs <= 3
        ? 'ผอมบาง'
        : this.state.bcs <= 5
        ? 'พอดีเป๊ะ'
        : this.state.bcs <= 7
        ? 'เริ่มตุ้ยนุ้ย'
        : 'พุงกลมอ้วนปุ๊ก';
    document.getElementById('ui-bcs-pill').textContent = `หุ่น ${this.state.bcs}/9 ${bcsMood}`;
    document.getElementById('clinic-weight-label').textContent = `${this.state.weightKg} kg`;

    const stagePillEl = document.getElementById('ui-stage-pill');
    if (stagePillEl && stage) {
      stagePillEl.textContent = stage.name;
    }

    const careStripEl = document.getElementById('ui-care-status-strip');
    if (careStripEl) {
      const fmtWk = (wk) => (wk === undefined || wk < 0 ? 'ยังไม่เคย' : `สัปดาห์ที่ ${wk}`);
      careStripEl.innerHTML =
        `📋 <strong>สมุดบันทึกการดูแลล่าสุด:</strong> ถ่ายพยาธิ: <code>${fmtWk(this.state.lastDewormWeek)}</code> • ` +
        `เห็บหมัด: <code>${fmtWk(this.state.lastTickPrevWeek)}</code> • ` +
        `หนอนหัวใจ: <code>${fmtWk(this.state.lastHeartwormPrevWeek)}</code> • ` +
        `เช็ดหู: <code>${fmtWk(this.state.lastEarCleanWeek)}</code> • ` +
        `แปรงฟัน: <code>${fmtWk(this.state.lastTeethBrushWeek)}</code>`;
    }

    // Financial HUD
    const budgetEl = document.getElementById('ui-budget');
    const spentEl = document.getElementById('ui-spent');
    if (budgetEl) {
      budgetEl.textContent = `${this.state.budget.toLocaleString()} ฿`;
      budgetEl.style.color = this.state.budget >= 1000 ? '#265c0e' : this.state.budget >= 0 ? '#9c5800' : '#b8252f';
    }
    if (spentEl) {
      spentEl.textContent = `${this.state.totalSpent.toLocaleString()} ฿`;
    }

    const weeklyCostPreview = document.getElementById('ui-weekly-food-cost');
    if (weeklyCostPreview) {
      weeklyCostPreview.textContent = `${weeklyFoodCost.toLocaleString()} ฿ / สัปดาห์`;
    }

    this.setMeter('bar-vital', 'val-vital', this.state.vitalHealth);
    this.setMeter('bar-immunity', 'val-immunity', this.state.immunity);
    this.setMeter('bar-nutrition', 'val-nutrition', this.state.nutrition);
    this.setMeter('bar-dental', 'val-dental', this.state.dental);
    this.setMeter('bar-behavior', 'val-behavior', this.state.behavior);

    const dietLabels = isCat
      ? {
          colostrum_milk: 'นมแม่แมว / นมทดแทนลูกแมว',
          puppy_growth: 'อาหารลูกแมววัยซน (Kitten)',
          adult_maint: 'อาหารแมวโตบำรุงขน (Adult Cat)',
          senior_care: 'อาหารแมววัยเก๋าย่อยง่าย'
        }
      : isRabbit
      ? {
          colostrum_milk: 'นมแม่กระต่าย / นมทดแทน',
          puppy_growth: 'หญ้าอัลฟัลฟ่าลูกกระต่ายโตไว',
          adult_maint: 'หญ้าทิโมธี & อัดเม็ดกระต่ายโต',
          senior_care: 'หญ้าทิโมธีสับนุ่มกระต่ายวัยเก๋า'
        }
      : isTurtle
      ? {
          colostrum_milk: 'ผักใบเขียวสับละเอียด + แคลเซียมลูกเต่า',
          puppy_growth: 'ผักใบเขียวสด & หญ้าไฟเบอร์วัยกำลังโต',
          adult_maint: 'พืชใบเขียวไฟเบอร์สูง (เต่าโตเต็มวัย)',
          senior_care: 'สูตรบำรุงกระดองและไตเต่าสูงวัย'
        }
      : isBird
      ? {
          colostrum_milk: 'อาหารลูกป้อนอุ่นๆ สูตรนกแรกฟัก',
          puppy_growth: 'อาหารเม็ด Pellets หัดแทะ & ผักสด',
          adult_maint: 'อาหารเม็ด Pellets สมดุล & ผลไม้สด',
          senior_care: 'สูตรบำรุงตับและขนนกสูงวัย'
        }
      : isFish
      ? {
          colostrum_milk: 'หญ้าอัลฟัลฟ่า + วิตามิน C ลูกหนูตะเภา',
          puppy_growth: 'หญ้าอัลฟัลฟ่า & อาหารเม็ดเสริมวิตามิน C',
          adult_maint: 'หญ้าทิโมธีไฟเบอร์สูง & ผักสดวิตามิน C',
          senior_care: 'หญ้าทิโมธีสับนุ่มบำรุงข้อและฟัน'
        }
      : {
          colostrum_milk: 'นมแม่อุ่นๆ / นมทดแทน',
          puppy_growth: 'ข้าวลูกหมาวัยซน (Puppy)',
          adult_maint: 'มื้อหลักสุนัขโตแข็งแรง (Adult)',
          senior_care: 'สูตรย่อยง่ายสุนัขวัยเก๋า'
        };

    const colostrumBtn = document.getElementById('btn-feed-colostrum');
    if (colostrumBtn) {
      colostrumBtn.textContent = isTurtle
        ? '☀️ เปิดแสง UVB & เสริมแคลเซียมแรกฟัก (180 ฿)'
        : isBird
        ? '🦜 ป้อนอาหารลูกป้อนสูตรนกแรกฟัก (180 ฿)'
        : isFish
        ? '🍊 เสริมวิตามิน C เข้มข้นป้องกัน Scurvy (180 ฿)'
        : '🍼 ป้อนนมน้ำเหลืองขวดพิเศษ (180 ฿)';
    }

    // Update Hay Day Food Basket Card Titles dynamically per species
    const milkCardTitle = document.getElementById('card-diet-milk-title');
    const growthCardTitle = document.getElementById('card-diet-growth-title');
    const adultCardTitle = document.getElementById('card-diet-adult-title');
    const seniorCardTitle = document.getElementById('card-diet-senior-title');
    if (milkCardTitle) milkCardTitle.textContent = dietLabels.colostrum_milk;
    if (growthCardTitle) growthCardTitle.textContent = dietLabels.puppy_growth;
    if (adultCardTitle) adultCardTitle.textContent = dietLabels.adult_maint;
    if (seniorCardTitle) seniorCardTitle.textContent = dietLabels.senior_care;

    document.querySelectorAll('#hayday-diet-cards .hayday-pick-card').forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-select-diet') === this.state.currentDiet);
    });
    document.querySelectorAll('#hayday-der-pills .portion-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.getAttribute('data-select-der') === String(this.state.currentDer));
    });

    const dietTitle = dietLabels[this.state.currentDiet] || dietLabels.colostrum_milk;
    document.getElementById('obs-desc').textContent =
      `[${this.state.caseHn}] เมนูตอนนี้: ${dietTitle} (มื้อขนาด ${this.state.currentDer}x = ${weeklyFoodCost} ฿/สัปดาห์) | ใช้เหรียญสะสม: ${this.state.totalSpent.toLocaleString()} ฿`;

    const bowlTagTitle = document.getElementById('ui-bowl-tag-title');
    const bowlTagSub = document.getElementById('ui-bowl-tag-sub');
    if (bowlTagTitle) {
      bowlTagTitle.textContent = `${dietTitle}`;
    }
    if (bowlTagSub) {
      bowlTagSub.textContent = `มื้อ ${this.state.currentDer}x (${weeklyFoodCost} ฿/สัปดาห์) • แตะจัดมื้อ`;
    }
    this.dog3D.setBowlDietVisual(this.state.currentDiet);

    const decor = this.state.roomDecor || { theme: 'cozy_wood', window: true, plant: true, lamp: true, frame: true };
    this.dog3D.applyRoomDecor(decor);
    document.querySelectorAll('#room-theme-pills button[data-room-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-room-theme') === decor.theme);
    });
    document.querySelectorAll('#room-prop-pills button[data-room-prop]').forEach((btn) => {
      const k = btn.getAttribute('data-room-prop');
      btn.classList.toggle('active', decor[k] !== false);
    });

    const hxEl = document.getElementById('preventive-history-log');
    hxEl.textContent =
      this.state.preventiveHistoryText.length > 0
        ? this.state.preventiveHistoryText.join(' • ')
        : 'ยังไม่มีประวัติการได้รับวัคซีนหรือยาถ่ายพยาธิ';

    const adminBtn = document.getElementById('btn-open-admin');
    if (adminBtn) {
      adminBtn.style.display = this.isGM() ? 'inline-flex' : 'none';
    }

    this.syncSpeciesMenuLabels(sp);
    this.renderMyPetsBarn();
    this.renderCompetencyRubric();
    this.renderExpenseLedger();
    this.syncClinicCostsUI();
    this.syncBehaviorAnd3D();
    this.renderRawClinicFindings();
    if (!skipCloudSync) {
      this.syncCloudState();
    }
  }

  syncSpeciesMenuLabels(sp = 'dog') {
    const cfgMap = {
      dog: {
        dockFeed: 'ชามข้าว/นม', dockPlay: 'เล่น/อาบน้ำ', dockVac: 'วัคซีน/เห็บหมัด',
        brush: '🪥 แปรงฟันให้น้อง (40 ฿)', ear: '👂 เช็ดใบหูให้น้อง (60 ฿)',
        deworm: '🪱 ป้อนยาถ่ายพยาธิ (100 ฿)', tick: '🕷️ หยดยากันเห็บหมัด (320 ฿)', hw: '❤️‍🩹 ป้อนยากันหนอนหัวใจ (180 ฿)'
      },
      cat: {
        dockFeed: 'ชามข้าว/นม', dockPlay: 'เล่น/อาบน้ำ', dockVac: 'วัคซีน/หมัด',
        brush: '🪥 แปรงฟันน้องแมว (40 ฿)', ear: '👂 เช็ดหูกันไรในหู (60 ฿)',
        deworm: '🪱 ป้อนยาถ่ายพยาธิแมว (100 ฿)', tick: '🕷️ หยดยากันหมัดแมว (320 ฿)', hw: '❤️‍🩹 หยดยากันหนอนหัวใจ (180 ฿)'
      },
      rabbit: {
        dockFeed: 'หญ้า/อาหาร', dockPlay: 'เล่น/แต่งขน', dockVac: 'ตรวจ/ป้องกัน',
        brush: '🌿 ให้กิ่งไม้ลับฟัน (40 ฿)', ear: '👂 เช็ดหู & ตรวจไรหู (60 ฿)',
        deworm: '🪱 ถ่ายพยาธิ/บิดกระต่าย (100 ฿)', tick: '🕷️ หยดยากันไรขน/หมัด (320 ฿)', hw: '❤️‍🩹 เสริมไฟเบอร์ป้องกันอืด (180 ฿)'
      },
      turtle: {
        dockFeed: 'ผัก/UVB', dockPlay: 'อาบแดด/สวน', dockVac: 'ตรวจกระดอง',
        brush: '🧽 ขัดทำความสะอาดกระดอง (40 ฿)', ear: '🛁 แช่น้ำอุ่นช่วยขับถ่าย (60 ฿)',
        deworm: '🪱 ถ่ายพยาธิสัตว์เลื้อยคลาน (100 ฿)', tick: '☀️ ตรวจแสง UVB & กระดอง (320 ฿)', hw: '💊 เสริมแคลเซียม & วิตามิน A (180 ฿)'
      },
      bird: {
        dockFeed: 'เม็ด/ลูกป้อน', dockPlay: 'ฝึกบิน/สวน', dockVac: 'ตรวจคัดกรอง',
        brush: '🪵 คอนลับจะงอยปาก/เล็บ (40 ฿)', ear: '💦 สเปรย์อาบน้ำขนสวย (60 ฿)',
        deworm: '🪱 ตรวจ/กำจัดเชื้อรา AGY (100 ฿)', tick: '🕷️ หยดยากันไรจะงอยปาก (320 ฿)', hw: '💊 เสริมวิตามิน A & แคลเซียม (180 ฿)'
      },
      fish: {
        dockFeed: 'หญ้า/วิตามิน C', dockPlay: 'เล่น/แต่งขน', dockVac: 'ตรวจ/ป้องกัน',
        brush: '🌿 ให้หญ้าลับฟันกราม (40 ฿)', ear: '🐾 ตรวจฝ่าเท้า & เช็ดหู (60 ฿)',
        deworm: '🪱 ถ่ายพยาธิทางเดินอาหาร (100 ฿)', tick: '🕷️ หยดยากันไรขี้เรื้อน (320 ฿)', hw: '🍊 เสริมวิตามิน C รายเดือน (180 ฿)'
      }
    };
    const c = cfgMap[sp] || cfgMap.dog;

    const setDock = (drawerId, text) => {
      const el = document.querySelector(`.dock-item[data-drawer="${drawerId}"] .label`);
      if (el) el.textContent = text;
    };
    setDock('drawer-feed', c.dockFeed);
    setDock('drawer-play', c.dockPlay);
    setDock('drawer-vaccine', c.dockVac);

    const setBtn = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    setBtn('btn-brush-teeth', c.brush);
    setBtn('btn-clean-ears', c.ear);
    setBtn('btn-deworm', c.deworm);
    setBtn('btn-tick', c.tick);
    setBtn('btn-hw', c.hw);

    // Sync Clinic #select-dx disease labels per species
    const dxMap = {
      dog: {
        parvovirus: 'Canine Parvovirus / Viral Enteritis (ลำไส้อักเสบจากไวรัส)',
        ehrlichiosis: 'Canine Monocytic Ehrlichiosis (พยาธิเม็ดเลือด E. canis)',
        toxocariasis: 'Toxocariasis (พยาธิไส้เดือนในทางเดินอาหาร)',
        otitis_externa: 'Malassezia Otitis Externa (ช่องหูชั้นนอกอักเสบจากเชื้อยีสต์)',
        anal_sacculitis: 'Anal Sacculitis / Impaction (ต่อมข้างก้นอุดตันและอักเสบ)',
        hip_dysplasia: 'Canine Hip Dysplasia & Osteoarthritis (ข้อสะโพกเสื่อมและข้ออักเสบ)',
        heartworm: 'Canine Heartworm Disease (โรคพยาธิหนอนหัวใจ D. immitis)',
        periodontal_disease: 'Severe Periodontal Disease (โรคปริทันต์และเหงือกอักเสบรุนแรง)'
      },
      cat: {
        parvovirus: 'Feline Panleukopenia Virus (โรคหัดแมว FPV)',
        ehrlichiosis: 'Feline Hemotropic Mycoplasmosis (พยาธิเม็ดเลือดแมว M. haemofelis)',
        toxocariasis: 'Toxocara cati Infection (พยาธิไส้เดือนในแมว)',
        otitis_externa: 'Otitis Externa & Ear Mites (หูอักเสบและไรในหูแมว)',
        anal_sacculitis: 'Feline Anal Sacculitis (ต่อมข้างก้นอักเสบในแมว)',
        hip_dysplasia: 'Feline Osteochondrodysplasia / OA (ข้อเสื่อมในแมว)',
        heartworm: 'Feline Heartworm Disease (พยาธิหนอนหัวใจในแมว)',
        periodontal_disease: 'Feline Gingivostomatitis & Periodontal Disease (เหงือกอักเสบในแมว)'
      },
      rabbit: {
        parvovirus: 'RHDV / Acute Enteritis & GI Stasis (ลำไส้อักเสบ/ลำไส้อืดในกระต่าย)',
        otitis_externa: 'Psoroptes cuniculi Ear Mites (ไรในหูและหูอักเสบในกระต่าย)',
        periodontal_disease: 'Rabbit Dental Malocclusion (ฟันหน้า/ฟันกรามงอกยาวผิดรูป)',
        hip_dysplasia: 'Pododermatitis & Hindlimb OA (ฝ่าเท้าอักเสบและข้อเสื่อมในกระต่าย)'
      },
      turtle: {
        hip_dysplasia: 'Metabolic Bone Disease - MBD & Pyramiding (กระดองนิ่ม/พีระมิด)',
        otitis_externa: 'Aural Abscess & Shell Rot (ฝีช่องหูและกระดองเน่าในเต่า)',
        anal_sacculitis: 'Reptile Urolithiasis (นิ่วกรดยูริกในกระเพาะปัสสาวะเต่า)',
        toxocariasis: 'Reptile GI Parasites (พยาธิทางเดินอาหารในสัตว์เลื้อยคลาน)'
      },
      bird: {
        parvovirus: 'Avian Psittacosis - Chlamydia psittaci (โรคไข้นกแก้ว)',
        toxocariasis: 'Avian Gastric Yeast - AGY (เชื้อราเมกะแบคทีเรียในกระเพาะนก)',
        otitis_externa: 'Scaly Face Mites - Knemidocoptes (ไรขี้เรื้อนจะงอยปากและแข้ง)',
        hip_dysplasia: 'Hepatic Lipidosis / Hypocalcemia (ไขมันพอกตับและขาดแคลเซียม)'
      },
      fish: {
        hip_dysplasia: 'Hypovitaminosis C / Scurvy & Bumblefoot (ขาดวิตามิน C และฝ่าเท้าอักเสบ)',
        periodontal_disease: 'Guinea Pig Molar Malocclusion (ฟันกรามงอกยาวผิดรูปในหนูตะเภา)',
        otitis_externa: 'Trixacarus caviae Mites & Dermatitis (ไรขี้เรื้อนในหนูตะเภา)',
        anal_sacculitis: 'Guinea Pig Urolithiasis (นิ่วในทางเดินปัสสาวะหนูตะเภา)'
      }
    };
    const dxSel = document.getElementById('select-dx');
    if (dxSel) {
      const merged = { ...dxMap.dog, ...(dxMap[sp] || {}) };
      Object.entries(merged).forEach(([val, label]) => {
        const opt = dxSel.querySelector(`option[value="${val}"]`);
        if (opt) opt.textContent = label;
      });
    }
  }

  setMeter(barId, valId, pct) {
    const bar = document.getElementById(barId);
    const val = document.getElementById(valId);
    const color = pct >= 70 ? '#4a8754' : pct >= 45 ? '#c98227' : '#c24953';
    if (bar) {
      bar.style.width = `${pct}%`;
      bar.style.backgroundColor = color;
    }
    if (val) {
      val.textContent = `${pct}%`;
      val.style.color = color;
    }
  }

  renderRawClinicFindings() {
    const dis = this.getDisease();
    const t = this.state.inspectedTools;
    const c = window.VET_DATA.costs.diagnostics;

    document.getElementById('tool-pe').classList.toggle('inspected', t.pe);
    document.getElementById('res-pe').textContent = t.pe ? `ตรวจแล้ว ✓ (${c.pe} ฿)` : `${c.pe} ฿ • คลิกตรวจ`;

    document.getElementById('tool-blood').classList.toggle('inspected', t.blood);
    document.getElementById('res-blood').textContent = t.blood ? `ผลออกแล้ว ✓ (${c.blood} ฿)` : `${c.blood} ฿ • ส่งแล็บ`;

    document.getElementById('tool-scope').classList.toggle('inspected', t.scope);
    document.getElementById('res-scope').textContent = t.scope ? `ผลออกแล้ว ✓ (${c.scope} ฿)` : `${c.scope} ฿ • ส่งแล็บ`;

    document.getElementById('tool-xray').classList.toggle('inspected', t.xray);
    document.getElementById('res-xray').textContent = t.xray ? `ถ่ายภาพแล้ว ✓ (${c.xray} ฿)` : `${c.xray} ฿ • ถ่ายภาพ`;

    const rawBox = document.getElementById('clinic-raw-findings');
    const lines = [];
    if (t.pe) lines.push(`<div><strong style="color:#3b7a8c;">[Physical Exam - ${c.pe} ฿]:</strong> ${dis.rawFindings.pe}</div>`);
    if (t.blood) lines.push(`<div style="margin-top:4px;"><strong style="color:#c24953;">[CBC & Blood Smear - ${c.blood} ฿]:</strong> ${dis.rawFindings.blood}</div>`);
    if (t.scope) lines.push(`<div style="margin-top:4px;"><strong style="color:#c98227;">[Fecal / Ag / Cytology - ${c.scope} ฿]:</strong> ${dis.rawFindings.scope}</div>`);
    if (t.xray) lines.push(`<div style="margin-top:4px;"><strong style="color:#4a8754;">[Radiography X-ray - ${c.xray} ฿]:</strong> ${dis.rawFindings.xray}</div>`);

    rawBox.innerHTML =
      lines.length > 0
        ? lines.join('')
        : `<span style="color:var(--text-muted);">🔍 เลือกส่งตรวจเฉพาะรายการที่จำเป็นด้านบนเพื่ออ่านผลตรวจ...</span>`;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.vetGame = new VetGameApp();
});
