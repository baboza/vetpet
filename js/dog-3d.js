// Three.js Real Blender .GLB Animated Dog Loader & Autonomous Behavioral Rig Controller
// Renders autonomous canine body language (Lethargy, Ear Scratching, Anal Scooting,
// Hindlimb Limping, Pot-Belly Bloat, BCS 1-9, and Normal Exploration) for student observation.

class Dog3DScene {
  constructor(canvasId, onPetCallback, onBowlClickCallback) {
    this.canvas = document.getElementById(canvasId);
    this.onPetCallback = onPetCallback;
    this.onBowlClickCallback = onBowlClickCallback;
    this.species = 'dog';
    this.animState = 'Idle_Happy';
    this.environmentMode = 'home';
    this.lifeScale = 0.52;
    this.headProportion = 1.22;
    this.bcs = 5;
    this.bloatFactor = 0;
    this.gumColorHex = 0xff7b9c;
    this.earInflamed = false;
    this.showIvPole = false;
    this.jumpTimer = 0;
    this.ballTimer = 0;
    this.eatTimer = 0;

    // Autonomous wandering state on the rug
    this.wanderAngle = 0;
    this.wanderRadius = 0;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.activeModelRoot = null;
    this.normalizedScale = 1.0;
    this.mixer = null;
    this.gltfActions = {};
    this.currentClipName = null;
    this.bones = {};

    this.presetModels = {
      golden_animated: {
        phpUrl: 'download_model.php?model=golden_animated',
        rawUrl: 'https://raw.githubusercontent.com/nishit47/Blender-Pre-vis-Pipeline---Screenplay-to-Animatic/main/assets/Animated%20Animal%20Pack-glb/Shiba%20Inu.glb',
        applyGoldenCoat: true
      },
      husky_golden: {
        phpUrl: 'download_model.php?model=husky_animated',
        rawUrl: 'https://raw.githubusercontent.com/nishit47/Blender-Pre-vis-Pipeline---Screenplay-to-Animatic/main/assets/Animated%20Animal%20Pack-glb/Husky.glb',
        applyGoldenCoat: true
      },
      shiba_original: {
        phpUrl: 'download_model.php?model=golden_animated',
        rawUrl: 'https://raw.githubusercontent.com/nishit47/Blender-Pre-vis-Pipeline---Screenplay-to-Animatic/main/assets/Animated%20Animal%20Pack-glb/Shiba%20Inu.glb',
        applyGoldenCoat: false
      },
      shiba_painted: {
        phpUrl: 'download_model.php?model=shiba_painted',
        rawUrl: 'https://raw.githubusercontent.com/Geo-Web-Project/webxr-experiments/main/shiba.glb',
        applyGoldenCoat: false
      }
    };

    this.initScene();
    this.buildEnvironment();
    this.buildFallbackDog();
    this.buildArticulatedCat();
    this.buildArticulatedRabbit();
    this.bindPointer();
    this.animate();

    this.loadPresetModel('golden_animated');
    window.addEventListener('resize', () => this.onResize());
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xeaddcf);
    this.scene.fog = new THREE.FogExp2(0xeaddcf, 0.045);

    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(2.15, 1.48, 2.85);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.82;

    if (THREE.OrbitControls) {
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.target.set(0.08, 0.34, 0.08);
      this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
      this.controls.minDistance = 1.4;
      this.controls.maxDistance = 5.5;
    }

    // Balanced warm indoor lighting (prevents white washout)
    this.ambientLight = new THREE.HemisphereLight(0xfff3e0, 0x9c7a54, 0.58);
    this.scene.add(this.ambientLight);

    this.mainLight = new THREE.DirectionalLight(0xffeed6, 0.78);
    this.mainLight.position.set(2.8, 5.2, 3.6);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.width = 2048;
    this.mainLight.shadow.mapSize.height = 2048;
    this.mainLight.shadow.camera.near = 0.5;
    this.mainLight.shadow.camera.far = 15;
    const d = 3.2;
    this.mainLight.shadow.camera.left = -d;
    this.mainLight.shadow.camera.right = d;
    this.mainLight.shadow.camera.top = d;
    this.mainLight.shadow.camera.bottom = -d;
    this.mainLight.shadow.bias = -0.0005;
    this.scene.add(this.mainLight);

    this.fillLight = new THREE.DirectionalLight(0xffe4c4, 0.28);
    this.fillLight.position.set(-2.5, 2.2, 2.5);
    this.scene.add(this.fillLight);

    this.adjustCameraForViewport();
  }

  buildEnvironment() {
    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);

    // 1. Rich Warm Oak Wooden Floor (Distinct wood tone, never washed-out white)
    const floorGeo = new THREE.CircleGeometry(9.0, 64);
    this.floorMat = new THREE.MeshLambertMaterial({
      color: 0xc49a6c
    });
    const floor = new THREE.Mesh(floorGeo, this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.envGroup.add(floor);

    this.homeProps = new THREE.Group();

    // Subtle wooden floor plank lines for depth & perspective
    const plankMat = new THREE.MeshBasicMaterial({ color: 0xa67c52, transparent: true, opacity: 0.35 });
    for (let z = -3.0; z <= 3.0; z += 0.45) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.015), plankMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.002, z);
      this.homeProps.add(line);
    }

    // Cozy Back Room Wall & Wood Baseboard Trim behind the scene
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.4, 0.12),
      new THREE.MeshLambertMaterial({ color: 0xe6d7c3 })
    );
    backWall.position.set(0, 1.2, -1.85);
    backWall.receiveShadow = true;
    this.homeProps.add(backWall);

    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.18, 0.15),
      new THREE.MeshLambertMaterial({ color: 0x8b5a2b })
    );
    baseboard.position.set(0, 0.09, -1.82);
    this.homeProps.add(baseboard);

    // 2. Cozy Living Room Woven Rug (Warm Terracotta Rim + Oatmeal Center)
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.46, 0.024, 48),
      new THREE.MeshLambertMaterial({ color: 0xb5633f })
    );
    rugOuter.position.set(-0.18, 0.012, 0.02);
    rugOuter.receiveShadow = true;
    this.homeProps.add(rugOuter);

    const innerRug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.26, 1.28, 0.028, 48),
      new THREE.MeshLambertMaterial({ color: 0xe8d8c3 })
    );
    innerRug.position.set(-0.18, 0.015, 0.02);
    innerRug.receiveShadow = true;
    this.homeProps.add(innerRug);

    // 3. Soft Cozy Pet Bed Cushion on the back-left
    const bedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.5, 0.09, 32),
      new THREE.MeshLambertMaterial({ color: 0x5c8263 })
    );
    bedBase.position.set(-0.82, 0.055, -0.46);
    bedBase.castShadow = true;
    bedBase.receiveShadow = true;
    this.homeProps.add(bedBase);

    const bedInner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.38, 0.1, 32),
      new THREE.MeshLambertMaterial({ color: 0xf0e4d4 })
    );
    bedInner.position.set(-0.82, 0.062, -0.46);
    this.homeProps.add(bedInner);

    // =========================================================
    // 4. PROMINENT 3D FEEDING STATION (Placed cleanly to the right so the dog never clips through it)
    // =========================================================
    this.feedingStationGroup = new THREE.Group();
    this.feedingStationGroup.position.set(0.84, 0, 0.36);
    this.feedingStationGroup.rotation.y = -0.28;

    // Dark Walnut Raised Wooden Stand (Clean geometry, no protruding corners)
    const woodStand = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.075, 0.42),
      new THREE.MeshLambertMaterial({ color: 0x6b4226 })
    );
    woodStand.position.y = 0.038;
    woodStand.castShadow = true;
    woodStand.receiveShadow = true;
    this.feedingStationGroup.add(woodStand);

    const standTopTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.018, 0.45),
      new THREE.MeshLambertMaterial({ color: 0x855433 })
    );
    standTopTrim.position.y = 0.08;
    standTopTrim.receiveShadow = true;
    this.feedingStationGroup.add(standTopTrim);

    // LEFT BOWL: Ceramic Food Bowl (Warm Terracotta with Cream Rim)
    const foodBowlOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.155, 0.115, 32),
      new THREE.MeshLambertMaterial({ color: 0xd95f38 })
    );
    foodBowlOuter.position.set(-0.2, 0.14, 0);
    foodBowlOuter.castShadow = true;
    this.feedingStationGroup.add(foodBowlOuter);

    const foodBowlRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.178, 0.018, 14, 32),
      new THREE.MeshLambertMaterial({ color: 0xfaf3e8 })
    );
    foodBowlRim.rotation.x = Math.PI / 2;
    foodBowlRim.position.set(-0.2, 0.198, 0);
    this.feedingStationGroup.add(foodBowlRim);

    // Food Mound inside Left Bowl
    this.foodMoundMat = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    this.foodMound = new THREE.Mesh(new THREE.SphereGeometry(0.155, 24, 16), this.foodMoundMat);
    this.foodMound.scale.set(1, 0.36, 1);
    this.foodMound.position.set(-0.2, 0.18, 0);
    this.feedingStationGroup.add(this.foodMound);

    // 3D Kibble Pellets on top of the mound
    this.kibblePelletsGroup = new THREE.Group();
    this.kibblePelletsGroup.position.set(-0.2, 0.205, 0);
    const pelletGeo = new THREE.DodecahedronGeometry(0.024, 0);
    const pelletMat = new THREE.MeshLambertMaterial({ color: 0x5c2c0c });
    const pelletPositions = [
      [0, 0.012, 0],
      [0.055, 0.008, 0.035],
      [-0.055, 0.008, 0.025],
      [0.035, 0.008, -0.055],
      [-0.045, 0.008, -0.045],
      [0.09, 0, -0.01],
      [-0.09, 0, 0.01],
      [0.01, 0.004, 0.08],
      [-0.01, 0.004, -0.08]
    ];
    pelletPositions.forEach(([px, py, pz]) => {
      const p = new THREE.Mesh(pelletGeo, pelletMat);
      p.position.set(px, py, pz);
      p.rotation.set(px * 8, py * 8, pz * 8);
      this.kibblePelletsGroup.add(p);
    });
    this.feedingStationGroup.add(this.kibblePelletsGroup);

    // RIGHT BOWL: Ceramic Milk/Water Bowl (Teal-Blue with Cream Rim)
    const waterBowlOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.155, 0.115, 32),
      new THREE.MeshLambertMaterial({ color: 0x3b86a8 })
    );
    waterBowlOuter.position.set(0.2, 0.14, 0);
    waterBowlOuter.castShadow = true;
    this.feedingStationGroup.add(waterBowlOuter);

    const waterBowlRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.178, 0.018, 14, 32),
      new THREE.MeshLambertMaterial({ color: 0xfaf3e8 })
    );
    waterBowlRim.rotation.x = Math.PI / 2;
    waterBowlRim.position.set(0.2, 0.198, 0);
    this.feedingStationGroup.add(waterBowlRim);

    this.liquidMat = new THREE.MeshLambertMaterial({ color: 0x7ec8e3 });
    const milkSurface = new THREE.Mesh(
      new THREE.CylinderGeometry(0.162, 0.162, 0.018, 28),
      this.liquidMat
    );
    milkSurface.position.set(0.2, 0.186, 0);
    this.feedingStationGroup.add(milkSurface);

    this.homeProps.add(this.feedingStationGroup);

    // 5. Small Toy Ball in front-left
    this.toyBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 24, 24),
      new THREE.MeshLambertMaterial({ color: 0xd95f43 })
    );
    this.toyBall.position.set(-0.78, 0.11, 0.54);
    this.toyBall.castShadow = true;
    this.homeProps.add(this.toyBall);

    // 6. Cat Scratching Post & Perch (Visible when species === 'cat')
    this.catScratchPost = new THREE.Group();
    this.catScratchPost.position.set(0.88, 0, -0.58);
    this.catScratchPost.visible = false;

    const postBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.3, 0.05, 28),
      new THREE.MeshLambertMaterial({ color: 0xd9c2a6 })
    );
    postBase.position.y = 0.025;
    postBase.receiveShadow = true;
    this.catScratchPost.add(postBase);

    const sisalPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.56, 20),
      new THREE.MeshLambertMaterial({ color: 0xc29b61 })
    );
    sisalPole.position.y = 0.305;
    sisalPole.castShadow = true;
    this.catScratchPost.add(sisalPole);

    const topPerch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.055, 28),
      new THREE.MeshLambertMaterial({ color: 0xb5633f })
    );
    topPerch.position.y = 0.59;
    topPerch.castShadow = true;
    this.catScratchPost.add(topPerch);

    const danglingBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 16, 16),
      new THREE.MeshLambertMaterial({ color: 0xf4b942 })
    );
    danglingBall.position.set(-0.14, 0.44, 0.08);
    this.catScratchPost.add(danglingBall);

    this.homeProps.add(this.catScratchPost);

    // 7. Rabbit Hay & Carrot Feeder Basket (Visible when species === 'rabbit')
    this.rabbitHayBasket = new THREE.Group();
    this.rabbitHayBasket.position.set(-0.88, 0, 0.46);
    this.rabbitHayBasket.visible = false;

    const basketWood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.19, 0.16, 24),
      new THREE.MeshLambertMaterial({ color: 0xb97b42 })
    );
    basketWood.position.y = 0.08;
    basketWood.castShadow = true;
    this.rabbitHayBasket.add(basketWood);

    const hayMound = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 20, 14),
      new THREE.MeshLambertMaterial({ color: 0x7fb04b })
    );
    hayMound.scale.set(1.0, 0.65, 1.0);
    hayMound.position.y = 0.16;
    this.rabbitHayBasket.add(hayMound);

    // 2 Bright Orange Carrots sticking out of the hay
    [-0.07, 0.08].forEach((cx, i) => {
      const carrot = new THREE.Mesh(
        new THREE.ConeGeometry(0.036, 0.16, 14),
        new THREE.MeshLambertMaterial({ color: 0xf26d21 })
      );
      carrot.rotation.z = (i === 0 ? 1 : -1) * 0.45;
      carrot.rotation.x = Math.PI;
      carrot.position.set(cx, 0.24, 0.02);
      this.rabbitHayBasket.add(carrot);

      const leafTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        new THREE.MeshLambertMaterial({ color: 0x3b8c32 })
      );
      leafTop.position.set(cx * 1.4, 0.30, 0.02);
      this.rabbitHayBasket.add(leafTop);
    });

    this.homeProps.add(this.rabbitHayBasket);

    this.envGroup.add(this.homeProps);

    // Vet Clinic Props
    this.clinicProps = new THREE.Group();
    this.clinicProps.visible = false;

    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.55,
      roughness: 0.28
    });
    const examPad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.4), steelMat);
    examPad.position.y = 0.04;
    examPad.receiveShadow = true;
    this.clinicProps.add(examPad);

    const rubber = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.02, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x6497a6, roughness: 0.78 })
    );
    rubber.position.y = 0.085;
    this.clinicProps.add(rubber);

    this.ivPoleGroup = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 16), steelMat);
    pole.position.set(-0.95, 1.0, -0.45);
    this.ivPoleGroup.add(pole);

    const fluidBag = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.3, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.82 })
    );
    fluidBag.position.set(-0.95, 1.8, -0.45);
    fluidBag.position.set(-0.95, 1.8, -0.45);
    this.ivPoleGroup.add(fluidBag);
    this.clinicProps.add(this.ivPoleGroup);

    this.envGroup.add(this.clinicProps);
  }

  buildFallbackDog() {
    this.dogRoot = new THREE.Group();
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xe0963c, roughness: 0.72 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xfbe5c0, roughness: 0.75 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x221a15, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), coatMat);
    body.scale.set(1.0, 0.85, 1.38);
    body.position.set(0, 0.28, 0);
    body.castShadow = true;
    this.dogRoot.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 18), coatMat);
    head.position.set(0, 0.46, 0.26);
    head.castShadow = true;
    this.dogRoot.add(head);

    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), creamMat);
    muzzle.scale.set(0.95, 0.78, 1.15);
    muzzle.position.set(0, 0.42, 0.42);
    this.dogRoot.add(muzzle);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), darkMat);
    nose.position.set(0, 0.45, 0.51);
    this.dogRoot.add(nose);

    [-0.075, 0.075].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), darkMat);
      eye.position.set(ex, 0.49, 0.41);
      this.dogRoot.add(eye);
    });

    [-0.17, 0.17].forEach((earX) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), coatMat);
      ear.scale.set(0.45, 1.35, 0.75);
      ear.position.set(earX, 0.42, 0.24);
      this.dogRoot.add(ear);
    });

    [
      [-0.11, 0.12, 0.18],
      [0.11, 0.12, 0.18],
      [-0.11, 0.12, -0.18],
      [0.11, 0.12, -0.18]
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.24, 16), coatMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      this.dogRoot.add(leg);
    });

    this.scene.add(this.dogRoot);
  }

  buildArticulatedCat() {
    this.catRoot = new THREE.Group();
    this.catRoot.visible = false;

    const gingerMat = new THREE.MeshLambertMaterial({ color: 0xe38c3b });
    const stripeMat = new THREE.MeshLambertMaterial({ color: 0xb85d19 });
    const creamMat = new THREE.MeshLambertMaterial({ color: 0xfaf0e1 });
    const pinkMat = new THREE.MeshLambertMaterial({ color: 0xf29ca3 });
    const eyeGreenMat = new THREE.MeshLambertMaterial({ color: 0x3b9e66 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x1d1815 });

    // 1. Sleek Feline Torso
    this.catBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), gingerMat);
    this.catBody.scale.set(0.92, 0.86, 1.42);
    this.catBody.position.set(0, 0.27, 0);
    this.catBody.castShadow = true;
    this.catRoot.add(this.catBody);

    // Tabby Dorsal Stripes on Back
    [-0.1, 0, 0.1].forEach((sz) => {
      const stripe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), stripeMat);
      stripe.scale.set(1.12, 0.45, 0.22);
      stripe.position.set(0, 0.37, sz);
      this.catRoot.add(stripe);
    });

    // Soft Cream Chest Bib
    const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 16), creamMat);
    chestBib.scale.set(0.88, 0.82, 0.95);
    chestBib.position.set(0, 0.25, 0.19);
    this.catRoot.add(chestBib);

    // 2. Articulated Cat Head Pivot
    this.catHeadPivot = new THREE.Group();
    this.catHeadPivot.position.set(0, 0.42, 0.24);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 20), gingerMat);
    headSphere.scale.set(1.06, 0.95, 0.96);
    headSphere.castShadow = true;
    this.catHeadPivot.add(headSphere);

    // Cute Puffy Whisker Pads (Peanut cheeks)
    [-0.055, 0.055].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), creamMat);
      cheek.scale.set(1.1, 0.85, 0.95);
      cheek.position.set(cx, -0.035, 0.15);
      this.catHeadPivot.add(cheek);
    });

    // Pink Triangle Cat Nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.028, 3), pinkMat);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.z = Math.PI;
    nose.position.set(0, -0.01, 0.195);
    this.catHeadPivot.add(nose);

    // Large Emerald Feline Eyes with Vertical Slit Pupils
    [-0.072, 0.072].forEach((ex) => {
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 14), eyeGreenMat);
      iris.scale.set(1.0, 1.05, 0.55);
      iris.position.set(ex, 0.032, 0.158);
      this.catHeadPivot.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), darkMat);
      pupil.scale.set(0.45, 1.15, 0.6);
      pupil.position.set(ex, 0.032, 0.172);
      this.catHeadPivot.add(pupil);
    });

    // 6 Fine White Whiskers
    const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach((side) => {
      [-0.08, 0, 0.08].forEach((wy, idx) => {
        const wGeo = new THREE.CylinderGeometry(0.0025, 0.0015, 0.14, 6);
        const wMesh = new THREE.Mesh(wGeo, whiskerMat);
        wMesh.rotation.z = (Math.PI / 2) + side * (idx - 1) * 0.12;
        wMesh.position.set(side * 0.11, -0.035 + wy * 0.12, 0.155);
        this.catHeadPivot.add(wMesh);
      });
    });

    // Pointed Upright Triangular Cat Ears + Pink Inner Ear
    this.catEars = [];
    [-1, 1].forEach((side) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.115, 0.135, 0.02);
      earGroup.rotation.z = -side * 0.24;
      earGroup.rotation.x = 0.12;

      const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.145, 4), gingerMat);
      outerEar.rotation.y = Math.PI / 4;
      outerEar.position.y = 0.05;
      outerEar.castShadow = true;
      earGroup.add(outerEar);

      const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.105, 4), pinkMat);
      innerEar.rotation.y = Math.PI / 4;
      innerEar.position.set(0, 0.045, 0.018);
      earGroup.add(innerEar);

      this.catHeadPivot.add(earGroup);
      this.catEars.push(earGroup);
    });

    this.catRoot.add(this.catHeadPivot);

    // 3. 4 Articulated Cat Legs with White Socks/Paws
    this.catLegs = [];
    const legCoords = [
      [-0.095, 0.18, 0.16],
      [0.095, 0.18, 0.16],
      [-0.095, 0.18, -0.17],
      [0.095, 0.18, -0.17]
    ];
    legCoords.forEach(([lx, ly, lz]) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, ly, lz);

      const upperLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.18, 14), gingerMat);
      upperLeg.position.y = -0.07;
      upperLeg.castShadow = true;
      legPivot.add(upperLeg);

      const whitePaw = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), creamMat);
      whitePaw.scale.set(1.0, 0.68, 1.25);
      whitePaw.position.set(0, -0.155, 0.015);
      legPivot.add(whitePaw);

      this.catRoot.add(legPivot);
      this.catLegs.push(legPivot);
    });

    // 4. Expressive Long Upright Swaying Feline Tail
    this.catTailPivot = new THREE.Group();
    this.catTailPivot.position.set(0, 0.31, -0.26);

    const tailLower = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.24, 14), gingerMat);
    tailLower.position.set(0, 0.1, -0.06);
    tailLower.rotation.x = -0.55;
    tailLower.castShadow = true;
    this.catTailPivot.add(tailLower);

    const tailUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.22, 14), stripeMat);
    tailUpper.position.set(0, 0.27, -0.12);
    tailUpper.rotation.x = -0.18;
    this.catTailPivot.add(tailUpper);

    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), creamMat);
    tailTip.position.set(0, 0.38, -0.14);
    this.catTailPivot.add(tailTip);

    this.catRoot.add(this.catTailPivot);
    this.scene.add(this.catRoot);
  }

  buildArticulatedRabbit() {
    this.rabbitRoot = new THREE.Group();
    this.rabbitRoot.visible = false;

    const snowMat = new THREE.MeshLambertMaterial({ color: 0xfdf8ef });
    const caramelMat = new THREE.MeshLambertMaterial({ color: 0xe6b88a });
    const pinkMat = new THREE.MeshLambertMaterial({ color: 0xf498a6 });
    const darkEyeMat = new THREE.MeshLambertMaterial({ color: 0x291a16 });

    // 1. Plump Round Bunny Torso
    this.rabbitBody = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 18), snowMat);
    this.rabbitBody.scale.set(0.96, 0.92, 1.26);
    this.rabbitBody.position.set(0, 0.23, -0.02);
    this.rabbitBody.castShadow = true;
    this.rabbitRoot.add(this.rabbitBody);

    // Caramel Back Patch
    const backPatch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), caramelMat);
    backPatch.scale.set(0.95, 0.55, 1.05);
    backPatch.position.set(0, 0.32, -0.03);
    this.rabbitRoot.add(backPatch);

    // 2. Rabbit Head Pivot
    this.rabbitHeadPivot = new THREE.Group();
    this.rabbitHeadPivot.position.set(0, 0.37, 0.21);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 20), snowMat);
    headSphere.scale.set(1.04, 0.96, 1.04);
    headSphere.castShadow = true;
    this.rabbitHeadPivot.add(headSphere);

    // Chubby Bunny Cheeks
    [-0.055, 0.055].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), snowMat);
      cheek.scale.set(1.1, 0.88, 0.95);
      cheek.position.set(cx, -0.03, 0.12);
      this.rabbitHeadPivot.add(cheek);
    });

    // Twitching Pink Bunny Nose
    this.rabbitNose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), pinkMat);
    this.rabbitNose.scale.set(1.15, 0.85, 0.85);
    this.rabbitNose.position.set(0, -0.005, 0.175);
    this.rabbitHeadPivot.add(this.rabbitNose);

    // Glossy Dark Eyes
    [-0.082, 0.082].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), darkEyeMat);
      eye.position.set(ex, 0.032, 0.132);
      this.rabbitHeadPivot.add(eye);
    });

    // Long Expressive Rabbit Ears
    this.rabbitEars = [];
    [-1, 1].forEach((side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.068, 0.13, -0.01);
      earPivot.rotation.z = -side * 0.14;
      earPivot.rotation.x = -0.12;

      const outerEar = new THREE.Mesh(new THREE.SphereGeometry(0.052, 16, 14), caramelMat);
      outerEar.scale.set(0.72, 2.75, 0.42);
      outerEar.position.y = 0.12;
      outerEar.castShadow = true;
      earPivot.add(outerEar);

      const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), pinkMat);
      innerEar.scale.set(0.68, 2.35, 0.35);
      innerEar.position.set(0, 0.115, 0.014);
      earPivot.add(innerEar);

      this.rabbitHeadPivot.add(earPivot);
      this.rabbitEars.push(earPivot);
    });

    this.rabbitRoot.add(this.rabbitHeadPivot);

    // 3. 4 Bunny Feet (2 Front Paws + 2 Long Hind Hopping Feet)
    this.rabbitLegs = [];
    const pawCoords = [
      [-0.08, 0.11, 0.14, false],
      [0.08, 0.11, 0.14, false],
      [-0.10, 0.10, -0.12, true],
      [0.10, 0.10, -0.12, true]
    ];
    pawCoords.forEach(([lx, ly, lz, isHind]) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, ly, lz);

      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), snowMat);
      foot.scale.set(0.95, 0.65, isHind ? 1.65 : 1.15);
      foot.position.set(0, -0.06, isHind ? 0.03 : 0.01);
      foot.castShadow = true;
      legPivot.add(foot);

      this.rabbitRoot.add(legPivot);
      this.rabbitLegs.push(legPivot);
    });

    // 4. Fluffy Cotton-Ball Tail
    this.rabbitTail = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 14), snowMat);
    this.rabbitTail.position.set(0, 0.22, -0.27);
    this.rabbitTail.castShadow = true;
    this.rabbitRoot.add(this.rabbitTail);

    this.scene.add(this.rabbitRoot);
  }

  setSpecies(species) {
    if (species === 'cat' || species === 'rabbit') {
      this.species = species;
    } else {
      this.species = 'dog';
    }
    const isCat = this.species === 'cat';
    const isRabbit = this.species === 'rabbit';
    const isDog = this.species === 'dog';

    if (this.catRoot) {
      this.catRoot.visible = isCat;
    }
    if (this.catScratchPost) {
      this.catScratchPost.visible = isCat && this.environmentMode === 'home';
    }
    if (this.rabbitRoot) {
      this.rabbitRoot.visible = isRabbit;
    }
    if (this.rabbitHayBasket) {
      this.rabbitHayBasket.visible = isRabbit && this.environmentMode === 'home';
    }
    if (this.activeModelRoot) {
      this.activeModelRoot.visible = isDog;
    }
    if (this.dogRoot) {
      this.dogRoot.visible = isDog && !this.activeModelRoot;
    }
  }

  loadPresetModel(presetKey, onReady) {
    const preset = this.presetModels[presetKey] || this.presetModels.golden_animated;
    if (!THREE.GLTFLoader) return;

    const loader = new THREE.GLTFLoader();
    const isHttp = window.location.protocol.startsWith('http');
    const primaryUrl = isHttp ? preset.phpUrl : preset.rawUrl;

    loader.load(
      primaryUrl,
      (gltf) => {
        this.setupLoadedGltf(gltf, preset.applyGoldenCoat, onReady);
      },
      undefined,
      () => {
        if (primaryUrl !== preset.rawUrl) {
          loader.load(
            preset.rawUrl,
            (gltf) => this.setupLoadedGltf(gltf, preset.applyGoldenCoat, onReady)
          );
        }
      }
    );
  }

  loadBlenderGLB(file, onLoadedCallback) {
    if (!THREE.GLTFLoader) return;
    const loader = new THREE.GLTFLoader();
    const reader = new FileReader();
    reader.onload = (e) => {
      loader.parse(e.target.result, '', (gltf) => {
        this.setupLoadedGltf(gltf, false, onLoadedCallback);
      });
    };
    reader.readAsArrayBuffer(file);
  }

  setupLoadedGltf(gltf, applyGoldenCoat, callback) {
    if (this.activeModelRoot) {
      this.scene.remove(this.activeModelRoot);
    }

    this.activeModelRoot = new THREE.Group();
    const model = gltf.scene;

    this.bones = {};
    model.traverse((child) => {
      if (child.isBone) {
        const bName = child.name.toLowerCase();
        if (bName.includes('head')) this.bones.head = child;
        if (bName.includes('neck')) this.bones.neck = child;
        if (bName.includes('spine') || bName.includes('body') || bName.includes('abdomen') || bName.includes('torso')) {
          if (!this.bones.spine) this.bones.spine = child;
        }
        if (bName.includes('tail')) {
          if (!this.bones.tail) this.bones.tail = child;
        }
        if ((bName.includes('back') || bName.includes('hind') || bName.includes('leg_b') || bName.includes('thigh')) && bName.includes('r')) {
          if (!this.bones.hindLegR) this.bones.hindLegR = child;
        }
      }

      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (applyGoldenCoat && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          const newMats = mats.map((m) => {
            const matClone = m.clone();
            matClone.flatShading = false;
            const mName = (m.name || '').toLowerCase();
            if (
              mName.includes('main') ||
              mName.includes('orange') ||
              mName.includes('grey') ||
              mName.includes('gray') ||
              mName.includes('body') ||
              mName.includes('coat')
            ) {
              matClone.color.setHex(0xd4882a);
              matClone.roughness = 0.78;
            } else if (
              mName.includes('belly') ||
              mName.includes('white') ||
              mName.includes('light') ||
              mName.includes('secondary') ||
              mName.includes('muzzle')
            ) {
              matClone.color.setHex(0xf3d7a8);
              matClone.roughness = 0.8;
            } else if (mName.includes('ear') || mName.includes('dark')) {
              if (!mName.includes('eye') && !mName.includes('nose') && !mName.includes('black')) {
                matClone.color.setHex(0xb36418);
              }
            }
            matClone.needsUpdate = true;
            return matClone;
          });
          child.material = Array.isArray(child.material) ? newMats : newMats[0];
        }
      }
    });

    model.position.set(0, 0, 0);
    model.scale.set(1, 1, 1);
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    this.normalizedScale = 1.35 / maxDim;

    model.scale.setScalar(this.normalizedScale);
    model.position.x = -center.x * this.normalizedScale;
    model.position.y = -box.min.y * this.normalizedScale;
    model.position.z = -center.z * this.normalizedScale;

    this.innerModel = model;
    this.activeModelRoot.add(model);
    this.scene.add(this.activeModelRoot);
    this.setSpecies(this.species);

    this.gltfActions = {};
    this.mixer = null;
    if (gltf.animations && gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(model);
      gltf.animations.forEach((clip) => {
        this.gltfActions[clip.name] = this.mixer.clipAction(clip);
      });
    }

    this.updateDogMorphology({
      scale: this.lifeScale,
      headProp: this.headProportion,
      bcs: this.bcs,
      bloat: this.bloatFactor,
      gumColor: this.gumColorHex,
      earInflamed: this.earInflamed
    });
    this.setAnimationState(this.animState);

    if (callback) {
      callback(Object.keys(this.gltfActions));
    }
  }

  findBestClipForState(stateName) {
    const names = Object.keys(this.gltfActions);
    if (names.length === 0) return null;
    if (names.includes(stateName)) return stateName;

    const findMatch = (keywords) => {
      for (const kw of keywords) {
        const hit = names.find((n) => n.toLowerCase().includes(kw.toLowerCase()));
        if (hit) return hit;
      }
      return null;
    };

    switch (stateName) {
      case 'Idle_Happy':
        return findMatch(['idle_2', 'idle', 'sit', 'survey', 'stand']) || names[0];
      case 'Sniff_Bowl':
        return findMatch(['eating', 'idle_2', 'idle']) || names[0];
      case 'Idle_Lethargic':
        // Never use 'death' clip (which flops sideways & twists the neck); use slow calm 'idle'
        return findMatch(['idle', 'sit', 'stand']) || names[0];
      case 'Walk_Normal':
        return findMatch(['walk', 'gallop', 'run', 'trot']) || names[0];
      case 'Walk_Limping':
        return findMatch(['walk', 'idle']) || names[0];
      case 'Scratch_Ear':
        return findMatch(['idle_2', 'eating', 'idle']) || names[0];
      case 'Scooting':
        return findMatch(['walk', 'idle']) || names[0];
      default:
        return names[0];
    }
  }

  playMatchedClip(stateName) {
    if (!this.mixer) return;
    const clipName = this.findBestClipForState(stateName);
    if (!clipName || !this.gltfActions[clipName]) return;

    Object.values(this.gltfActions).forEach((act) => act.stop());
    const action = this.gltfActions[clipName];
    action.reset();

    if (stateName === 'Idle_Lethargic') {
      // Very slow, weak, low-energy movement
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.clampWhenFinished = false;
      action.timeScale = 0.25;
    } else if (stateName === 'Walk_Limping') {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 0.58;
    } else if (stateName === 'Scratch_Ear') {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 1.25;
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 1.0;
    }

    action.fadeIn(0.25).play();
    this.currentClipName = clipName;
  }

  bindPointer() {
    let downTime = 0;
    this.canvas.addEventListener('pointerdown', () => {
      downTime = performance.now();
    });
    this.canvas.addEventListener('pointerup', (e) => {
      if (performance.now() - downTime > 250) return;
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      // Check if student clicked on the 3D Feeding Station (Food/Milk Bowls)
      if (this.feedingStationGroup && this.homeProps.visible) {
        const bowlHits = this.raycaster.intersectObjects(this.feedingStationGroup.children, true);
        if (bowlHits.length > 0) {
          this.triggerEatFromBowl();
          if (this.onBowlClickCallback) {
            this.onBowlClickCallback(e.clientX, e.clientY);
          }
          return;
        }
      }

      const targetRoot =
        this.species === 'cat'
          ? this.catRoot
          : this.species === 'rabbit'
          ? this.rabbitRoot
          : this.activeModelRoot || this.dogRoot;
      const intersects = this.raycaster.intersectObjects(targetRoot.children, true);
      if (intersects.length > 0) {
        this.triggerHappyJump();
        if (this.onPetCallback) {
          this.onPetCallback(e.clientX, e.clientY);
        }
      }
    });
  }

  triggerHappyJump() {
    this.jumpTimer = 1.0;
  }

  triggerPlayBall() {
    this.ballTimer = 2.5;
    this.triggerHappyJump();
  }

  triggerEatFromBowl() {
    this.eatTimer = 2.8;
  }

  setBowlDietVisual(dietKey) {
    if (!this.foodMoundMat || !this.kibblePelletsGroup) return;
    if (dietKey === 'colostrum_milk') {
      this.foodMoundMat.color.setHex(0xeed294);
      this.kibblePelletsGroup.visible = false;
    } else if (dietKey === 'puppy_growth') {
      this.foodMoundMat.color.setHex(0x9c5221);
      this.kibblePelletsGroup.visible = true;
    } else if (dietKey === 'adult_maint') {
      this.foodMoundMat.color.setHex(0x733812);
      this.kibblePelletsGroup.visible = true;
    } else {
      this.foodMoundMat.color.setHex(0xa86b32);
      this.kibblePelletsGroup.visible = true;
    }
  }

  updateScreenLabels() {
    const bowlTag = document.getElementById('bowl-3d-marker');
    const speechBubble = document.getElementById('dog-speech');
    if (!bowlTag || !this.camera) return;

    const recordOpen = document.getElementById('page-record')?.classList.contains('open');
    const authOpen = !document.getElementById('auth-overlay')?.classList.contains('hidden');
    const drawerOpen = Boolean(document.querySelector('.drawer-modal.open'));
    const detailsOpen = document.getElementById('pet-details-drawer')?.classList.contains('open');

    if (speechBubble) {
      speechBubble.style.display = recordOpen || authOpen || drawerOpen ? 'none' : 'flex';
    }

    if (this.environmentMode !== 'home' || recordOpen || authOpen || drawerOpen || detailsOpen) {
      bowlTag.style.display = 'none';
      return;
    }

    const pos = new THREE.Vector3(0.86, 0.32, 0.36);
    pos.project(this.camera);

    if (pos.z > 1) {
      bowlTag.style.display = 'none';
      return;
    }

    bowlTag.style.display = 'flex';
    const x = (pos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(pos.y * 0.5) + 0.5) * window.innerHeight;

    const tagW = bowlTag.offsetWidth || 190;
    const halfW = tagW * 0.5 + 10;
    const clampedX = Math.max(halfW, Math.min(window.innerWidth - halfW, x));
    const clampedY = Math.max(210, Math.min(window.innerHeight - 95, y));

    bowlTag.style.left = `${clampedX}px`;
    bowlTag.style.top = `${clampedY}px`;
  }

  setEnvironmentMode(mode, showIv = false) {
    this.environmentMode = mode;
    this.showIvPole = showIv;
    const isClinic = mode === 'clinic';

    this.homeProps.visible = !isClinic;
    this.clinicProps.visible = isClinic;
    this.ivPoleGroup.visible = isClinic && showIv;
    if (this.catScratchPost) {
      this.catScratchPost.visible = this.species === 'cat' && !isClinic;
    }
    if (this.rabbitHayBasket) {
      this.rabbitHayBasket.visible = this.species === 'rabbit' && !isClinic;
    }

    if (isClinic) {
      this.scene.background.setHex(0xdce7ec);
      if (this.scene.fog) this.scene.fog.color.setHex(0xdce7ec);
      this.floorMat.color.setHex(0xb8cad4);
    } else {
      this.scene.background.setHex(0xeaddcf);
      if (this.scene.fog) this.scene.fog.color.setHex(0xeaddcf);
      this.floorMat.color.setHex(0xc49a6c);
    }
  }

  setAnimationState(stateName) {
    if (this.animState === stateName && this.currentClipName) return;
    this.animState = stateName;
    this.playMatchedClip(stateName);
  }

  updateDogMorphology({ scale, headProp, bcs, bloat, gumColor, earInflamed }) {
    if (scale !== undefined) this.lifeScale = Math.max(0.55, scale);
    if (headProp !== undefined) this.headProportion = headProp;
    if (bcs !== undefined) this.bcs = bcs;
    if (bloat !== undefined) this.bloatFactor = bloat;
    if (gumColor !== undefined) this.gumColorHex = gumColor;
    if (earInflamed !== undefined) this.earInflamed = earInflamed;

    if (!this.activeModelRoot) return;

    const yOffset = this.environmentMode === 'clinic' ? 0.09 : 0.03;
    const bcsWidthMod = 1.0 + (this.bcs - 5) * 0.075 + this.bloatFactor * 0.25;

    this.activeModelRoot.scale.set(
      this.lifeScale * bcsWidthMod,
      this.lifeScale,
      this.lifeScale
    );
    this.activeModelRoot.position.y = yOffset;

    this.activeModelRoot.traverse((child) => {
      if (child.isMesh && child.morphTargetDictionary && child.morphTargetInfluences) {
        const dict = child.morphTargetDictionary;
        if ('BCS_Thin' in dict) {
          child.morphTargetInfluences[dict['BCS_Thin']] = Math.max(0, (5 - this.bcs) / 4);
        }
        if ('BCS_Obese' in dict) {
          child.morphTargetInfluences[dict['BCS_Obese']] = Math.max(0, (this.bcs - 5) / 4);
        }
        if ('Abdomen_Bloat' in dict) {
          child.morphTargetInfluences[dict['Abdomen_Bloat']] = this.bloatFactor;
        }
      }
    });
  }

  adjustCameraForViewport() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPortrait = w < h || w <= 768;

    if (isPortrait) {
      this.camera.fov = 50;
      this.camera.position.set(1.85, 1.92, 3.65);
      if (this.controls) {
        this.controls.target.set(0.02, 0.36, 0.08);
      }
    } else {
      this.camera.fov = 38;
      this.camera.position.set(2.05, 1.48, 2.75);
      if (this.controls) {
        this.controls.target.set(0.08, 0.34, 0.08);
      }
    }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  onResize() {
    this.adjustCameraForViewport();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const t = this.clock.getElapsedTime();

    if (this.mixer) {
      this.mixer.update(delta);
    }

    if (this.jumpTimer > 0) {
      this.jumpTimer = Math.max(0, this.jumpTimer - delta * 2.2);
    }

    if (this.eatTimer > 0) {
      this.eatTimer = Math.max(0, this.eatTimer - delta);
    }

    if (this.ballTimer > 0) {
      this.ballTimer = Math.max(0, this.ballTimer - delta);
      this.toyBall.position.y = 0.11 + Math.abs(Math.sin(t * 10)) * 0.4 * (this.ballTimer / 2.5);
      this.toyBall.position.x = -0.78 + Math.sin(t * 4) * 0.28;
    }

    const rig =
      this.species === 'cat'
        ? this.catRoot
        : this.species === 'rabbit'
        ? this.rabbitRoot
        : this.activeModelRoot || this.dogRoot;
    if (rig) {
      const baseY = this.environmentMode === 'clinic' ? 0.09 : 0.03;
      const homeCenterX = this.environmentMode === 'clinic' ? 0 : -0.18;
      const homeCenterZ = this.environmentMode === 'clinic' ? 0 : 0.02;
      const jumpArc = Math.sin(this.jumpTimer * Math.PI) * 0.26;
      const bcsWidthMod = 1.0 + (this.bcs - 5) * 0.075 + this.bloatFactor * 0.25;

      // Default normal scale & upright posture
      rig.scale.set(
        this.lifeScale * bcsWidthMod,
        this.lifeScale,
        this.lifeScale
      );
      rig.position.set(homeCenterX, baseY + jumpArc, homeCenterZ);
      rig.rotation.set(0, 0.25, 0);

      // Reset articulated cat parts before applying state-specific motion
      if (this.species === 'cat' && this.catHeadPivot && this.catTailPivot && this.catLegs) {
        this.catHeadPivot.rotation.set(Math.sin(t * 1.8) * 0.04, Math.sin(t * 1.1) * 0.12, 0);
        this.catTailPivot.rotation.set(0, 0, Math.sin(t * 3.2) * 0.28);
        this.catLegs.forEach((leg) => {
          leg.rotation.set(0, 0, 0);
          leg.visible = true;
        });
      }

      // Reset articulated rabbit parts (nose twitch + gentle ear sway)
      if (this.species === 'rabbit' && this.rabbitHeadPivot && this.rabbitEars && this.rabbitLegs) {
        this.rabbitHeadPivot.rotation.set(Math.sin(t * 2.5) * 0.04, Math.sin(t * 1.2) * 0.1, 0);
        if (this.rabbitNose) {
          this.rabbitNose.position.y = -0.005 + Math.sin(t * 14) * 0.006;
        }
        this.rabbitEars[0].rotation.set(-0.12 + Math.sin(t * 2.8) * 0.08, 0, 0.14);
        this.rabbitEars[1].rotation.set(-0.12 + Math.cos(t * 2.8) * 0.08, 0, -0.14);
        this.rabbitLegs.forEach((leg) => {
          leg.rotation.set(0, 0, 0);
        });
      }

      // 1. Eating / Sniffing Bowl: Stand neatly in front of the bowl
      if ((this.eatTimer > 0 || this.animState === 'Sniff_Bowl') && this.environmentMode === 'home') {
        rig.position.set(0.14, baseY, 0.16);
        rig.rotation.y = 1.15;
        if (this.species === 'cat' && this.catHeadPivot) {
          this.catHeadPivot.rotation.x = 0.42 + Math.sin(t * 12) * 0.08;
        }
        if (this.species === 'rabbit' && this.rabbitHeadPivot) {
          this.rabbitHeadPivot.rotation.x = 0.36 + Math.sin(t * 14) * 0.08;
        }
      }
      // 2. Normal Happy Walking / Hopping around the center of the rug
      else if (this.animState === 'Walk_Normal' && this.environmentMode === 'home') {
        this.wanderAngle += delta * 0.85;
        const r = 0.22;
        rig.position.x = homeCenterX + Math.sin(this.wanderAngle) * r;
        rig.position.z = homeCenterZ + Math.cos(this.wanderAngle) * r;
        rig.rotation.y = this.wanderAngle + Math.PI / 2;
        if (this.species === 'cat' && this.catLegs) {
          const swing = Math.sin(t * 9.5) * 0.38;
          this.catLegs[0].rotation.x = swing;
          this.catLegs[3].rotation.x = swing;
          this.catLegs[1].rotation.x = -swing;
          this.catLegs[2].rotation.x = -swing;
        }
        if (this.species === 'rabbit' && this.rabbitLegs) {
          const hop = Math.abs(Math.sin(t * 6.5));
          rig.position.y = baseY + hop * 0.085;
          rig.rotation.x = Math.cos(t * 6.5) * 0.12;
          this.rabbitLegs[2].rotation.x = -hop * 0.5;
          this.rabbitLegs[3].rotation.x = -hop * 0.5;
        }
      }
      // 3. Hindlimb Limping (Hip Dysplasia / Joint Pain)
      else if (this.animState === 'Walk_Limping') {
        if (this.environmentMode === 'home') {
          this.wanderAngle += delta * 0.52;
          const r = 0.18;
          rig.position.x = homeCenterX + Math.sin(this.wanderAngle) * r;
          rig.position.z = homeCenterZ + Math.cos(this.wanderAngle) * r;
          rig.rotation.y = this.wanderAngle + Math.PI / 2;
        }
        const limpCycle = Math.sin(t * 5.0);
        rig.position.y += Math.max(0, limpCycle) * 0.06;
        rig.rotation.z = limpCycle * 0.1;
        rig.rotation.x = limpCycle * 0.06;
        if (this.species === 'cat' && this.catLegs) {
          const swing = Math.sin(t * 5.0) * 0.28;
          this.catLegs[0].rotation.x = swing;
          this.catLegs[1].rotation.x = -swing;
          this.catLegs[2].rotation.x = -swing * 0.5;
          this.catLegs[3].rotation.x = -0.45;
        }
      }
      // 4. Ear Scratching / Head Shaking (Otitis Externa / Ear Mites)
      else if (this.animState === 'Scratch_Ear') {
        rig.rotation.z = -0.18 + Math.sin(t * 18) * 0.08;
        rig.rotation.x = 0.08 + Math.cos(t * 9) * 0.04;
        if (this.species === 'cat' && this.catHeadPivot && this.catLegs) {
          this.catHeadPivot.rotation.z = -0.32 + Math.sin(t * 20) * 0.12;
          this.catLegs[3].rotation.x = 1.05 + Math.sin(t * 20) * 0.25;
        }
        if (this.species === 'rabbit' && this.rabbitHeadPivot && this.rabbitEars) {
          this.rabbitHeadPivot.rotation.z = -0.35 + Math.sin(t * 20) * 0.14;
          this.rabbitEars[1].rotation.z = -0.75 + Math.sin(t * 20) * 0.18;
        }
      }
      // 5. Anal Scooting / Litter Straining
      else if (this.animState === 'Scooting') {
        rig.rotation.x = -0.32;
        rig.position.z = homeCenterZ + Math.sin(t * 4.2) * 0.14;
        rig.position.y = baseY - 0.025;
      }
      // 6. Redesigned Lethargic Posture (ท่าหมอบซึม/กกไข่บนเบาะนอน หายใจช้าๆ ตัวสั่นเบาๆ โดยหัวไม่บิดหมุนผิดธรรมชาติ)
      else if (this.animState === 'Idle_Lethargic') {
        const breathWave = Math.sin(t * 2.2);
        const shiver = Math.sin(t * 20) * 0.0035;

        if (this.environmentMode === 'home') {
          rig.position.set(-0.82 + shiver, baseY + 0.035, -0.46);
          rig.rotation.set(0.11 + breathWave * 0.025, 0.58, 0);
        } else {
          rig.position.set(shiver, baseY - 0.01, 0);
          rig.rotation.set(0.11 + breathWave * 0.025, 0.2, 0);
        }

        if (this.species === 'cat' && this.catHeadPivot && this.catTailPivot && this.catLegs) {
          // Cat Loaf / Crouched Sternal posture: head droops gently forward, tail tucked low
          this.catHeadPivot.rotation.set(0.24 + breathWave * 0.03, 0, 0);
          this.catTailPivot.rotation.set(-0.65, 0, 0.2);
          this.catLegs.forEach((leg) => {
            leg.rotation.x = 1.15;
          });
        }

        if (this.species === 'rabbit' && this.rabbitHeadPivot && this.rabbitEars) {
          // Bunny Loaf with ears flattened back gently
          this.rabbitHeadPivot.rotation.set(0.2 + breathWave * 0.03, 0, 0);
          this.rabbitEars[0].rotation.set(-0.85, 0, 0.22);
          this.rabbitEars[1].rotation.set(-0.85, 0, -0.22);
        }

        // Smooth crouched sternal posture (legs tucked lower, chest expanding slowly with each breath)
        rig.scale.set(
          this.lifeScale * bcsWidthMod * (1.04 + breathWave * 0.025),
          this.lifeScale * (0.72 + breathWave * 0.025),
          this.lifeScale * 1.02
        );
      }
    }

    if (this.controls) this.controls.update();
    this.updateScreenLabels();
    this.renderer.render(this.scene, this.camera);
  }
}

window.Dog3DScene = Dog3DScene;
