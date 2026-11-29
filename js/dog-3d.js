// Three.js Real Blender .GLB Animated Dog Loader & Autonomous Behavioral Rig Controller
// Renders autonomous canine body language (Lethargy, Ear Scratching, Anal Scooting,
// Hindlimb Limping, Pot-Belly Bloat, BCS 1-9, and Normal Exploration) for student observation.

class Dog3DScene {
  constructor(canvasId, onPetCallback, onBowlClickCallback, onNeighborClickCallback, onPoopScoopCallback) {
    this.canvas = document.getElementById(canvasId);
    this.onPetCallback = onPetCallback;
    this.onBowlClickCallback = onBowlClickCallback;
    this.onNeighborClickCallback = onNeighborClickCallback;
    this.onPoopScoopCallback = onPoopScoopCallback;
    this.onNpcDoctorCallback = null;
    this.onStationNpcCallback = null;
    this.onRankingStageCallback = null;
    this.parkNpcStationsGroup = null;
    this.rankingStageGroup = null;
    this.onPlaygroundCallback = null;
    this.parkPlaygroundsGroup = null;
    this.parkWalkTarget = null;
    this.parkPetPos = new THREE.Vector3(0, 0, 0);
    this.parkPetRotY = 0.25;
    this.parkNeighborMap = {};
    this.species = 'dog';
    this.dogBreed = 'golden';
    this.loadedBreedGlb = null;
    this.dogAgeStage = 'puppy'; // 'puppy' | 'adult' | 'senior'
    this.ageSpeedMult = 1.15;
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
    this.buildArticulatedTurtle();
    this.buildArticulatedBird();
    this.buildArticulatedFish();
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

    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth <= 768;
    this.isMobile = isMobile;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !isMobile,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = isMobile ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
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
    const shadowSize = this.isMobile ? 1024 : 2048;
    this.mainLight.shadow.mapSize.width = shadowSize;
    this.mainLight.shadow.mapSize.height = shadowSize;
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
    this.wallMat = new THREE.MeshLambertMaterial({ color: 0xe6d7c3 });
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.4, 0.12),
      this.wallMat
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
    this.rugOuterMat = new THREE.MeshLambertMaterial({ color: 0xb5633f });
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.46, 0.024, 48),
      this.rugOuterMat
    );
    rugOuter.position.set(-0.18, 0.012, 0.02);
    rugOuter.receiveShadow = true;
    this.homeProps.add(rugOuter);

    this.rugInnerMat = new THREE.MeshLambertMaterial({ color: 0xe8d8c3 });
    const innerRug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.26, 1.28, 0.028, 48),
      this.rugInnerMat
    );
    innerRug.position.set(-0.18, 0.015, 0.02);
    innerRug.receiveShadow = true;
    this.homeProps.add(innerRug);

    // 3. Soft Cozy Pet Bed Cushion on the back-left
    this.bedBaseMat = new THREE.MeshLambertMaterial({ color: 0x5c8263 });
    const bedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.5, 0.09, 32),
      this.bedBaseMat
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

    // 3.5. CUSTOMIZABLE 3D HOME DECOR PROPS (Window, Potted Plant, Floor Lamp, Wall Frame)
    this.decorProps = {};

    // (a) Sunny Wooden Window on Back Wall
    const winGroup = new THREE.Group();
    winGroup.position.set(-0.1, 1.38, -1.77);
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.92, 0.06),
      new THREE.MeshLambertMaterial({ color: 0x8b5a2b })
    );
    winGroup.add(winFrame);
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.76, 0.07),
      new THREE.MeshBasicMaterial({ color: 0xbfe7ff })
    );
    winGroup.add(winGlass);
    const winBarV = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.78, 0.08),
      new THREE.MeshLambertMaterial({ color: 0xfff8eb })
    );
    winGroup.add(winBarV);
    const winBarH = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.05, 0.08),
      new THREE.MeshLambertMaterial({ color: 0xfff8eb })
    );
    winGroup.add(winBarH);
    this.decorProps.window = winGroup;
    this.homeProps.add(winGroup);

    // (b) Potted Plant (Back-Left Corner)
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-1.62, 0, -1.25);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.34, 20),
      new THREE.MeshLambertMaterial({ color: 0xc96b41 })
    );
    pot.position.y = 0.17;
    pot.castShadow = true;
    plantGroup.add(pot);
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x4b9c47 });
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), leafMat);
    leaf1.position.set(0, 0.48, 0);
    leaf1.scale.set(1.0, 1.25, 1.0);
    leaf1.castShadow = true;
    plantGroup.add(leaf1);
    const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), new THREE.MeshLambertMaterial({ color: 0x62b856 }));
    leaf2.position.set(0.16, 0.42, 0.08);
    plantGroup.add(leaf2);
    const leaf3 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshLambertMaterial({ color: 0x3b8538 }));
    leaf3.position.set(-0.15, 0.44, -0.05);
    plantGroup.add(leaf3);
    this.decorProps.plant = plantGroup;
    this.homeProps.add(plantGroup);

    // (c) Warm Floor Lamp (Back-Right Corner)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(1.55, 0, -1.22);
    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.05, 20),
      new THREE.MeshLambertMaterial({ color: 0x7a4e2a })
    );
    lampBase.position.y = 0.025;
    lampGroup.add(lampBase);
    const lampPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 1.18, 12),
      new THREE.MeshLambertMaterial({ color: 0x8f5d34 })
    );
    lampPole.position.y = 0.62;
    lampPole.castShadow = true;
    lampGroup.add(lampPole);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.26, 0.30, 20),
      new THREE.MeshLambertMaterial({ color: 0xffe6a3, emissive: 0x4a3308 })
    );
    lampShade.position.y = 1.22;
    lampShade.castShadow = true;
    lampGroup.add(lampShade);
    this.decorProps.lamp = lampGroup;
    this.homeProps.add(lampGroup);

    // (d) Cute Wall Picture Frame (Right of Window)
    const frameGroup = new THREE.Group();
    frameGroup.position.set(1.18, 1.42, -1.77);
    const frameBorder = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.46, 0.05),
      new THREE.MeshLambertMaterial({ color: 0xa3642e })
    );
    frameGroup.add(frameBorder);
    const frameCanvas = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.36, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xfff5dc })
    );
    frameGroup.add(frameCanvas);
    const pawDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.08, 16),
      new THREE.MeshBasicMaterial({ color: 0xd97343 })
    );
    pawDot.position.set(0, -0.03, 0.035);
    frameGroup.add(pawDot);
    this.decorProps.frame = frameGroup;
    this.homeProps.add(frameGroup);

    // =========================================================
    // 3.8. LARGE 3D PUBLIC PARK MAP (For ~100 Students / 24 Visible Neighbors)
    // =========================================================
    this.parkProps = new THREE.Group();
    this.parkProps.visible = false;

    const grassLawn = new THREE.Mesh(
      new THREE.CircleGeometry(34.0, 64),
      new THREE.MeshLambertMaterial({ color: 0x7bc950 })
    );
    grassLawn.rotation.x = -Math.PI / 2;
    grassLawn.position.y = 0.005;
    grassLawn.receiveShadow = true;
    this.parkProps.add(grassLawn);

    // Outer & Inner Stone Walking Paths
    const parkPathInner = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.7, 56),
      new THREE.MeshLambertMaterial({ color: 0xe6d3b3 })
    );
    parkPathInner.rotation.x = -Math.PI / 2;
    parkPathInner.position.y = 0.012;
    parkPathInner.receiveShadow = true;
    this.parkProps.add(parkPathInner);

    const parkPathOuter = new THREE.Mesh(
      new THREE.RingGeometry(9.2, 10.6, 64),
      new THREE.MeshLambertMaterial({ color: 0xdec8a4 })
    );
    parkPathOuter.rotation.x = -Math.PI / 2;
    parkPathOuter.position.y = 0.011;
    parkPathOuter.receiveShadow = true;
    this.parkProps.add(parkPathOuter);

    // Decorative Park Pond (Right-Back)
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(2.35, 32),
      new THREE.MeshLambertMaterial({ color: 0x5cc3f2 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(6.8, 0.016, -6.5);
    this.parkProps.add(pond);

    // 12 Park Trees around the large map
    const treePositions = [
      [-4.2, -3.8, 1.15], [0.5, -5.2, 1.05], [6.4, -2.5, 1.1],
      [-6.5, -1.2, 1.0],  [-5.8, 3.2, 1.15], [5.8, 2.8, 1.05],
      [-2.8, 5.6, 1.0],   [2.6, 5.8, 1.1],   [-7.5, -5.0, 1.25],
      [7.2, -5.5, 1.2],   [-7.8, 5.2, 1.2],  [7.6, 5.4, 1.15]
    ];
    treePositions.forEach(([tx, tz, sc]) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(tx, 0, tz);
      tGroup.scale.setScalar(sc);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.19, 0.95, 10),
        new THREE.MeshLambertMaterial({ color: 0x8b5a2b })
      );
      trunk.position.y = 0.48;
      trunk.castShadow = true;
      tGroup.add(trunk);
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 14, 10),
        new THREE.MeshLambertMaterial({ color: 0x4ca647 })
      );
      crown.position.y = 1.25;
      crown.castShadow = true;
      tGroup.add(crown);
      this.parkProps.add(tGroup);
    });

    // 3 Wooden Park Benches
    [
      [0, -3.6, 0],
      [-3.8, 1.4, Math.PI * 0.35],
      [3.8, 1.6, -Math.PI * 0.35]
    ].forEach(([bx, bz, brot]) => {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz);
      bench.rotation.y = brot;
      const benchSeat = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.08, 0.42),
        new THREE.MeshLambertMaterial({ color: 0xa66a38 })
      );
      benchSeat.position.y = 0.36;
      benchSeat.castShadow = true;
      bench.add(benchSeat);
      const benchBack = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.34, 0.06),
        new THREE.MeshLambertMaterial({ color: 0x8f582b })
      );
      benchBack.position.set(0, 0.56, -0.18);
      bench.add(benchBack);
      this.parkProps.add(bench);
    });

    // Essential Pet Park Props:
    // 1. Pet Water Fountain Station (Left-Front of inner path)
    const waterStation = new THREE.Group();
    waterStation.position.set(-2.3, 0, -1.6);
    const wsPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.62, 12),
      new THREE.MeshLambertMaterial({ color: 0xd9cfc1 })
    );
    wsPost.position.y = 0.31;
    wsPost.castShadow = true;
    waterStation.add(wsPost);
    const wsBasin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.14, 16),
      new THREE.MeshLambertMaterial({ color: 0x5cc3f2 })
    );
    wsBasin.position.y = 0.64;
    waterStation.add(wsBasin);
    this.parkProps.add(waterStation);

    // 2. Poop Bag & Disposal Bin Station (Right-Front of inner path)
    const poopBin = new THREE.Group();
    poopBin.position.set(2.35, 0, -1.55);
    const binBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.15, 0.52, 12),
      new THREE.MeshLambertMaterial({ color: 0x3b8c52 })
    );
    binBody.position.y = 0.26;
    binBody.castShadow = true;
    poopBin.add(binBody);
    const binLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, 0.06, 12),
      new THREE.MeshLambertMaterial({ color: 0x2b693c })
    );
    binLid.position.y = 0.54;
    poopBin.add(binLid);
    this.parkProps.add(poopBin);

    // 3. Cozy Wooden Perimeter Fence (Radius 15.5 — spacious for 30-40 pets!)
    const fenceMat = new THREE.MeshLambertMaterial({ color: 0xb37a46 });
    const fenceR = 15.5;
    const postCount = 36;
    for (let i = 0; i < postCount; i++) {
      const ang = (i / postCount) * Math.PI * 2;
      const fx = Math.cos(ang) * fenceR;
      const fz = Math.sin(ang) * fenceR;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.16), fenceMat);
      post.position.set(fx, 0.39, fz);
      post.castShadow = true;
      this.parkProps.add(post);

      const nextAng = ((i + 1) / postCount) * Math.PI * 2;
      const mx = (fx + Math.cos(nextAng) * fenceR) * 0.5;
      const mz = (fz + Math.sin(nextAng) * fenceR) * 0.5;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.09, 0.06), fenceMat);
      rail.position.set(mx, 0.56, mz);
      rail.rotation.y = -((ang + nextAng) * 0.5) + Math.PI / 2;
      this.parkProps.add(rail);
    }

    // 4. Flower Patches around the park
    const flowerColors = [0xff7aa2, 0xffd15c, 0xffffff, 0xff944d];
    [[-3.2, -2.8], [3.1, -2.5], [-4.5, 0.2], [4.6, 0.4], [-1.8, 3.8], [2.2, 3.6]].forEach(([fx, fz], idx) => {
      const bush = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 8),
        new THREE.MeshLambertMaterial({ color: 0x4ca647 })
      );
      bush.scale.set(1.2, 0.65, 1.2);
      bush.position.set(fx, 0.14, fz);
      this.parkProps.add(bush);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 6),
        new THREE.MeshLambertMaterial({ color: flowerColors[idx % flowerColors.length] })
      );
      bloom.position.set(fx, 0.30, fz);
      this.parkProps.add(bloom);
    });

    // 4.5. INTERACTIVE ALL-SPECIES PLAYGROUND ZONES IN THE GRAND PARK
    this.parkPlaygroundsGroup = new THREE.Group();
    this.parkProps.add(this.parkPlaygroundsGroup);

    // (a) Dog Agility Tunnel + Jump Hurdle (Left-Mid)
    const agilityGroup = new THREE.Group();
    agilityGroup.position.set(-10.2, 0, -3.5);
    agilityGroup.userData.playground = { id: 'agility', name: 'อุโมงค์ฝึกความคล่องตัว', x: -9.4, z: -3.0 };
    agilityGroup.rotation.y = 0.4;
    const tunnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.2, 16, 1, true),
      new THREE.MeshLambertMaterial({ color: 0x3b9ae1, side: THREE.DoubleSide })
    );
    tunnel.rotation.z = Math.PI / 2;
    tunnel.position.y = 0.55;
    tunnel.castShadow = true;
    agilityGroup.add(tunnel);
    const hurdleBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8),
      new THREE.MeshLambertMaterial({ color: 0xff8c24 })
    );
    hurdleBar.rotation.z = Math.PI / 2;
    hurdleBar.position.set(2.2, 0.48, 0);
    agilityGroup.add(hurdleBar);
    [-0.7, 0.7].forEach((hx) => {
      const hPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.72, 8),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      hPost.position.set(2.2 + hx, 0.36, 0);
      agilityGroup.add(hPost);
    });
    this.parkPlaygroundsGroup.add(agilityGroup);

    // (b) Outdoor Cat Climbing Tower (Right-Mid)
    const catTower = new THREE.Group();
    catTower.position.set(10.4, 0, 2.2);
    catTower.userData.playground = { id: 'cat_tower', name: 'คอนโดปีนป่ายกลางแจ้ง', x: 9.5, z: 2.2 };
    const towerBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.12, 1.1),
      new THREE.MeshLambertMaterial({ color: 0xd9a76a })
    );
    towerBase.position.y = 0.06;
    catTower.add(towerBase);
    const towerPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 1.45, 12),
      new THREE.MeshLambertMaterial({ color: 0xc4955a })
    );
    towerPost.position.y = 0.78;
    towerPost.castShadow = true;
    catTower.add(towerPost);
    const perchMid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16),
      new THREE.MeshLambertMaterial({ color: 0xf7e3c6 })
    );
    perchMid.position.set(0.32, 0.88, 0);
    catTower.add(perchMid);
    const perchTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.1, 16),
      new THREE.MeshLambertMaterial({ color: 0xf28b82 })
    );
    perchTop.position.set(0, 1.52, 0);
    catTower.add(perchTop);
    this.parkPlaygroundsGroup.add(catTower);

    // (c) Bunny & Guinea Pig Wooden Hideout Bridge (Front-Left)
    const hideoutGroup = new THREE.Group();
    hideoutGroup.position.set(-8.5, 0, 8.2);
    hideoutGroup.userData.playground = { id: 'hideout', name: 'สะพานอุโมงค์ไม้ซ่อนหา', x: -7.8, z: 7.6 };
    hideoutGroup.rotation.y = -0.5;
    const archBridge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 1.3, 14, 1, true, 0, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xb57a42, side: THREE.DoubleSide })
    );
    archBridge.rotation.z = Math.PI / 2;
    archBridge.position.y = 0.02;
    archBridge.castShadow = true;
    hideoutGroup.add(archBridge);
    this.parkPlaygroundsGroup.add(hideoutGroup);

    // (d) Bird Perch T-Stand & Turtle Basking Rock by the Pond (Right-Back)
    const birdPerch = new THREE.Group();
    birdPerch.position.set(9.2, 0, -8.4);
    birdPerch.userData.playground = { id: 'bird_perch', name: 'คอนไม้ฝึกบินกลางแจ้ง', x: 8.5, z: -7.8 };
    const bpPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 1.65, 10),
      new THREE.MeshLambertMaterial({ color: 0x8f582b })
    );
    bpPost.position.y = 0.82;
    bpPost.castShadow = true;
    birdPerch.add(bpPost);
    const bpBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.25, 10),
      new THREE.MeshLambertMaterial({ color: 0xa66c38 })
    );
    bpBar.rotation.z = Math.PI / 2;
    bpBar.position.y = 1.62;
    birdPerch.add(bpBar);
    this.parkPlaygroundsGroup.add(birdPerch);

    const baskingRock = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 14, 10),
      new THREE.MeshLambertMaterial({ color: 0x9fa6ad })
    );
    baskingRock.scale.set(1.2, 0.35, 0.95);
    baskingRock.position.set(5.2, 0.14, -7.6);
    baskingRock.receiveShadow = true;
    baskingRock.userData.playground = { id: 'basking_rock', name: 'แท่นหินอาบแดดริมบ่อน้ำ', x: 5.2, z: -6.8 };
    this.parkPlaygroundsGroup.add(baskingRock);

    this.parkNeighborsGroup = new THREE.Group();
    this.parkHasStaticFallback = false;
    this.parkProps.add(this.parkNeighborsGroup);
    this.parkPoopsGroup = new THREE.Group();
    this.parkProps.add(this.parkPoopsGroup);

    // 5. Cute Chibi Female Veterinarian NPC ("อ.จจ") — Animal Crossing / Hay Day style
    this.npcDoctorGroup = new THREE.Group();
    this.npcDoctorGroup.userData.isNpcDoctor = true;
    const coatMat = new THREE.MeshLambertMaterial({ color: 0xfffdf9 });
    const scrubMat = new THREE.MeshLambertMaterial({ color: 0x4fc3d9 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xffdfc4 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x4a2c1a });
    const blushMat = new THREE.MeshLambertMaterial({ color: 0xff9eb5 });
    const shoeMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
    const bowMat = new THREE.MeshLambertMaterial({ color: 0xf4728a });
    const eyeDarkMat = new THREE.MeshBasicMaterial({ color: 0x221814 });
    const eyeSparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const stethMat = new THREE.MeshLambertMaterial({ color: 0x34495e });

    // Cute Chibi Legs & Shoes (pivoted for walking swing)
    this.npcDoctorLegs = [];
    [-0.085, 0.085].forEach((lx) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, 0.30, 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.24, 12), scrubMat);
      leg.position.y = -0.12;
      leg.castShadow = true;
      legPivot.add(leg);
      const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), shoeMat);
      shoe.scale.set(0.95, 0.65, 1.35);
      shoe.position.set(0, -0.25, 0.025);
      legPivot.add(shoe);
      this.npcDoctorGroup.add(legPivot);
      this.npcDoctorLegs.push(legPivot);
    });

    // Flared A-line Vet Coat + Teal Scrub Collar
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.44, 18), coatMat);
    coat.position.y = 0.48;
    coat.castShadow = true;
    this.npcDoctorGroup.add(coat);
    const scrubTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.10, 14), scrubMat);
    scrubTop.position.y = 0.70;
    this.npcDoctorGroup.add(scrubTop);

    // Stethoscope around neck
    const steth = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 18), stethMat);
    steth.position.set(0, 0.71, 0.03);
    steth.rotation.x = Math.PI * 0.42;
    this.npcDoctorGroup.add(steth);

    // Cute Swinging Chibi Arms + Round Hands (neatly tucked to torso)
    this.npcDoctorArms = [];
    [-0.175, 0.175].forEach((ax) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(ax, 0.64, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.22, 12), coatMat);
      sleeve.position.y = -0.10;
      sleeve.rotation.z = ax < 0 ? -0.10 : 0.10;
      armPivot.add(sleeve);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
      hand.position.set(ax < 0 ? -0.015 : 0.015, -0.22, 0.01);
      armPivot.add(hand);
      this.npcDoctorGroup.add(armPivot);
      this.npcDoctorArms.push(armPivot);
    });

    // Big Cute Chibi Head + Rosy Cheeks + Sparkly Eyes + Hair Bun & Pink Bow
    const docHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 22, 18), skinMat);
    docHead.scale.set(1.04, 0.96, 1.0);
    docHead.position.y = 0.92;
    docHead.castShadow = true;
    this.npcDoctorGroup.add(docHead);

    [-0.078, 0.078].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), eyeDarkMat);
      eye.position.set(ex, 0.93, 0.188);
      this.npcDoctorGroup.add(eye);
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), eyeSparkMat);
      spark.position.set(ex + 0.008, 0.942, 0.208);
      this.npcDoctorGroup.add(spark);
      const blush = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), blushMat);
      blush.scale.set(1.2, 0.65, 0.5);
      blush.position.set(ex * 1.45, 0.88, 0.168);
      this.npcDoctorGroup.add(blush);
    });

    // Soft Hair Cap + Side Locks + High Bun + Pink Ribbon Bow
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.222, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hairCap.position.set(0, 0.94, -0.015);
    this.npcDoctorGroup.add(hairCap);
    [-0.17, 0.17].forEach((hx) => {
      const sideLock = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), hairMat);
      sideLock.scale.set(0.65, 1.35, 0.85);
      sideLock.position.set(hx, 0.88, 0.03);
      this.npcDoctorGroup.add(sideLock);
    });
    const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), hairMat);
    hairBun.position.set(0, 1.06, -0.17);
    this.npcDoctorGroup.add(hairBun);
    [-0.06, 0.06].forEach((bx) => {
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 8), bowMat);
      bow.rotation.z = bx < 0 ? -Math.PI / 2 : Math.PI / 2;
      bow.position.set(bx, 1.13, -0.12);
      this.npcDoctorGroup.add(bow);
    });

    this.npcDoctorAngle = 0.8;
    this.npcDoctorGroup.position.set(Math.cos(0.8) * 2.25, 0, Math.sin(0.8) * 2.25);
    this.parkProps.add(this.npcDoctorGroup);

    // 6. Three Spread-Out Chibi NPCs with Their Own Themed Stations
    this.parkNpcStationsGroup = new THREE.Group();
    this.parkProps.add(this.parkNpcStationsGroup);

    const buildStationNpc = (id, x, z, rotY, roofHex, outfitHex, hairHex) => {
      const st = new THREE.Group();
      st.position.set(x, 0, z);
      st.rotation.y = rotY;
      st.userData.stationNpcId = id;

      // Wooden Booth Counter + 2 Pillars + Striped Roof Canopy
      const counter = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.72, 0.7),
        new THREE.MeshLambertMaterial({ color: 0xb57a42 })
      );
      counter.position.set(0, 0.36, 0.35);
      counter.castShadow = true;
      st.add(counter);

      [-0.68, 0.68].forEach((px) => {
        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.055, 1.75, 8),
          new THREE.MeshLambertMaterial({ color: 0x8f582b })
        );
        pillar.position.set(px, 0.88, 0.35);
        st.add(pillar);
      });

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.16, 1.15),
        new THREE.MeshLambertMaterial({ color: roofHex })
      );
      canopy.position.set(0, 1.82, 0.18);
      canopy.rotation.x = 0.14;
      canopy.castShadow = true;
      st.add(canopy);

      // Cute Chibi NPC standing behind the counter
      const npc = new THREE.Group();
      npc.position.set(0, 0, -0.15);
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 0.56, 14),
        new THREE.MeshLambertMaterial({ color: outfitHex })
      );
      body.position.y = 0.56;
      body.castShadow = true;
      npc.add(body);
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.20, 16, 14),
        new THREE.MeshLambertMaterial({ color: 0xffdfc4 })
      );
      head.position.y = 0.98;
      head.castShadow = true;
      npc.add(head);
      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
        new THREE.MeshLambertMaterial({ color: hairHex })
      );
      hair.position.set(0, 1.0, -0.01);
      npc.add(hair);
      [-0.075, 0.075].forEach((ex) => {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0x221814 })
        );
        eye.position.set(ex, 0.99, 0.18);
        npc.add(eye);
      });
      st.add(npc);

      this.parkNpcStationsGroup.add(st);
    };

    // Spread cleanly around the 15.5-radius park (North, West, East)
    buildStationNpc('quiz', 0, -11.2, 0, 0x3498db, 0x2c6eb5, 0x2d1e14);           // North: Vet Quiz Master
    buildStationNpc('nutrition', -11.4, 3.2, Math.PI * 0.42, 0xf39c12, 0xfffdf5, 0x5c361c); // West: Pet Nutritionist
    buildStationNpc('groomer', 11.4, -3.5, -Math.PI * 0.42, 0xf4728a, 0xf8a5c2, 0x4a2c1a);  // East: Pet Groomer

    // 7. Gorgeous Festival Grand Ranking Stage (South Plaza)
    this.rankingStageGroup = new THREE.Group();
    this.rankingStageGroup.position.set(0, 0, 11.2);
    this.rankingStageGroup.rotation.y = Math.PI;
    this.rankingStageGroup.userData.isRankingStage = true;

    // Red Carpet Runner leading to stage
    const redCarpet = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.025, 2.2),
      new THREE.MeshLambertMaterial({ color: 0xd93848 })
    );
    redCarpet.position.set(0, 0.015, 2.6);
    this.rankingStageGroup.add(redCarpet);

    // Multi-layered Wooden Stage Deck + Golden Rim
    const stageDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(2.45, 2.68, 0.30, 32),
      new THREE.MeshLambertMaterial({ color: 0x9c622c })
    );
    stageDeck.position.y = 0.15;
    stageDeck.castShadow = true;
    stageDeck.receiveShadow = true;
    this.rankingStageGroup.add(stageDeck);

    const stageRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.45, 0.06, 10, 32),
      new THREE.MeshLambertMaterial({ color: 0xf5c23b })
    );
    stageRim.rotation.x = Math.PI / 2;
    stageRim.position.y = 0.31;
    this.rankingStageGroup.add(stageRim);

    // Festive Arch Backdrop + Fairy Lights
    const archMat = new THREE.MeshLambertMaterial({ color: 0x8f5222 });
    [-1.75, 1.75].forEach((ax) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 12), archMat);
      col.position.set(ax, 1.45, -1.05);
      col.castShadow = true;
      this.rankingStageGroup.add(col);
    });
    const archTop = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.11, 10, 24, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xe64958 })
    );
    archTop.position.set(0, 2.55, -1.05);
    this.rankingStageGroup.add(archTop);

    // 5 Glowing Fairy Bulbs on the Arch
    for (let i = 0; i < 5; i++) {
      const a = 0.35 + (i / 4) * (Math.PI - 0.7);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 10, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe670 : 0xffffff })
      );
      bulb.position.set(Math.cos(a) * 1.75, 2.55 + Math.sin(a) * 1.75, -0.94);
      this.rankingStageGroup.add(bulb);
    }

    // 3-Tier Gold / Silver / Bronze Podiums with Cream Top Caps
    const podiums = [
      { x: 0,     h: 0.78, col: 0xffc83d }, // #1 Gold
      { x: -0.98, h: 0.54, col: 0xd8e0e8 }, // #2 Silver
      { x: 0.98,  h: 0.38, col: 0xd98e54 }  // #3 Bronze
    ];
    podiums.forEach((p) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.86, p.h, 0.78),
        new THREE.MeshLambertMaterial({ color: p.col })
      );
      box.position.set(p.x, 0.30 + p.h * 0.5, 0.1);
      box.castShadow = true;
      this.rankingStageGroup.add(box);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.06, 0.84),
        new THREE.MeshLambertMaterial({ color: 0xfffaf0 })
      );
      cap.position.set(p.x, 0.30 + p.h + 0.03, 0.1);
      this.rankingStageGroup.add(cap);
    });

    // Detailed Golden Trophy + Star on #1 Podium
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xffd700, emissive: 0x4a3500 });
    const trophyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.10, 12), new THREE.MeshLambertMaterial({ color: 0x5c361c }));
    trophyBase.position.set(0, 1.19, 0.1);
    this.rankingStageGroup.add(trophyBase);
    const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.10, 0.34, 14), goldMat);
    trophyCup.position.set(0, 1.40, 0.1);
    this.rankingStageGroup.add(trophyCup);
    const trophyStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: 0xfff3a3 }));
    trophyStar.position.set(0, 1.72, 0.1);
    this.rankingStageGroup.add(trophyStar);

    this.parkProps.add(this.rankingStageGroup);
    this.envGroup.add(this.parkProps);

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

    // Save material refs for 4 Cat Breeds customization
    this.catMainMat = gingerMat;
    this.catLightMat = creamMat;
    this.catEyeMat = eyeGreenMat;
    this.catBreed = 'scottish_fold';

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
    this.rabbitMainMat = snowMat;
    this.rabbitPatchMat = caramelMat;
    this.rabbitBreed = 'holland_lop';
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

  buildArticulatedTurtle() {
    this.turtleRoot = new THREE.Group();
    this.turtleRoot.visible = false;

    const shellMat = new THREE.MeshLambertMaterial({ color: 0xcfa15a });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0x7b9453 });
    const bellyMat = new THREE.MeshLambertMaterial({ color: 0xe6d3a7 });
    const darkEyeMat = new THREE.MeshLambertMaterial({ color: 0x1e1a18 });
    const cheekMat = new THREE.MeshLambertMaterial({ color: 0xe34c4c });

    this.turtleShellMat = shellMat;
    this.turtleSkinMat = skinMat;
    this.turtleCheekMat = cheekMat;
    this.turtleBreed = 'sulcata';

    // Domed Shell
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), shellMat);
    shell.scale.set(0.92, 0.78, 1.18);
    shell.position.set(0, 0.14, 0);
    shell.castShadow = true;
    this.turtleRoot.add(shell);

    // Plastron (Bottom shell)
    const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 20), bellyMat);
    plastron.scale.set(0.92, 1, 1.16);
    plastron.position.set(0, 0.12, 0);
    this.turtleRoot.add(plastron);

    // Head Pivot
    this.turtleHeadPivot = new THREE.Group();
    this.turtleHeadPivot.position.set(0, 0.18, 0.30);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.14, 10), skinMat);
    neck.rotation.x = Math.PI * 0.42;
    neck.position.set(0, 0, 0.04);
    this.turtleHeadPivot.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), skinMat);
    head.scale.set(0.95, 0.85, 1.15);
    head.position.set(0, 0.03, 0.12);
    head.castShadow = true;
    this.turtleHeadPivot.add(head);

    [-0.065, 0.065].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), darkEyeMat);
      eye.position.set(ex, 0.055, 0.175);
      this.turtleHeadPivot.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), cheekMat);
      cheek.position.set(ex * 1.15, 0.03, 0.11);
      cheek.scale.set(0.5, 0.7, 1.4);
      this.turtleHeadPivot.add(cheek);
    });
    this.turtleRoot.add(this.turtleHeadPivot);

    // 4 Sturdy Turtle Legs
    this.turtleLegs = [];
    const legGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.14, 10);
    [[-0.20, 0.18], [0.20, 0.18], [-0.20, -0.18], [0.20, -0.18]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, skinMat);
      leg.position.set(lx, 0.07, lz);
      leg.castShadow = true;
      this.turtleRoot.add(leg);
      this.turtleLegs.push(leg);
    });

    // Cute Short Tail
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 8), skinMat);
    tail.rotation.x = -Math.PI * 0.45;
    tail.position.set(0, 0.12, -0.34);
    this.turtleRoot.add(tail);

    this.scene.add(this.turtleRoot);
  }

  getTurtleBreedVisualConfig(breedId = 'sulcata') {
    const map = {
      sulcata:          { shell: 0xcfa15a, skin: 0xb89662, cheek: 0xb89662, baseSize: 1.18, widthMod: 1.05, heightMod: 1.08, lengthMod: 1.06 },
      red_eared_slider: { shell: 0x456e3c, skin: 0x5c8a47, cheek: 0xe33b3b, baseSize: 0.90, widthMod: 1.02, heightMod: 0.85, lengthMod: 1.05 },
      leopard:          { shell: 0xd9c28c, skin: 0x9c8b68, cheek: 0x9c8b68, baseSize: 1.02, widthMod: 1.04, heightMod: 1.15, lengthMod: 1.02 }
    };
    return map[breedId] || map.sulcata;
  }

  applyTurtleBreedVisuals(breedId) {
    this.turtleBreed = breedId || 'sulcata';
    const cfg = this.getTurtleBreedVisualConfig(this.turtleBreed);
    if (this.turtleShellMat) this.turtleShellMat.color.setHex(cfg.shell);
    if (this.turtleSkinMat) this.turtleSkinMat.color.setHex(cfg.skin);
    if (this.turtleCheekMat) this.turtleCheekMat.color.setHex(cfg.cheek);
    return cfg;
  }

  buildArticulatedBird() {
    this.birdRoot = new THREE.Group();
    this.birdRoot.visible = false;

    const bodyMat = new THREE.MeshLambertMaterial({ color: 0xf5e076 });
    const wingMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad });
    const cheekMat = new THREE.MeshLambertMaterial({ color: 0xf26422 });
    const beakMat = new THREE.MeshLambertMaterial({ color: 0x4a423d });
    const eyeMat = new THREE.MeshLambertMaterial({ color: 0x181412 });

    this.birdBodyMat = bodyMat;
    this.birdWingMat = wingMat;
    this.birdCheekMat = cheekMat;
    this.birdBreed = 'cockatiel';

    // Plump Parrot Body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), bodyMat);
    body.scale.set(0.85, 1.15, 0.95);
    body.position.set(0, 0.25, 0);
    body.rotation.x = 0.28;
    body.castShadow = true;
    this.birdRoot.add(body);

    // Head + Crest + Beak + Cheeks + Eyes
    this.birdHeadPivot = new THREE.Group();
    this.birdHeadPivot.position.set(0, 0.43, 0.08);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), bodyMat);
    head.castShadow = true;
    this.birdHeadPivot.add(head);

    // Cute Crest (Cockatiel style)
    this.birdCrest = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 8), bodyMat);
    this.birdCrest.position.set(0, 0.14, -0.02);
    this.birdCrest.rotation.x = -0.35;
    this.birdHeadPivot.add(this.birdCrest);

    // Curved Parrot Beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.095, 8), beakMat);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, -0.015, 0.125);
    this.birdHeadPivot.add(beak);

    [-0.082, 0.082].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
      eye.position.set(ex, 0.025, 0.075);
      this.birdHeadPivot.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), cheekMat);
      cheek.scale.set(0.5, 0.9, 0.9);
      cheek.position.set(ex * 1.12, -0.015, 0.055);
      this.birdHeadPivot.add(cheek);
    });
    this.birdRoot.add(this.birdHeadPivot);

    // 2 Wings
    this.birdWings = [];
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), wingMat);
      wing.scale.set(0.32, 1.25, 0.72);
      wing.position.set(side * 0.145, 0.25, -0.01);
      wing.rotation.z = side * 0.12;
      wing.castShadow = true;
      this.birdRoot.add(wing);
      this.birdWings.push(wing);
    });

    // Long Tail Feathers
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.32, 8), wingMat);
    tail.rotation.x = -Math.PI * 0.72;
    tail.position.set(0, 0.12, -0.18);
    this.birdRoot.add(tail);

    // 2 Little Legs
    [-0.055, 0.055].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), beakMat);
      leg.position.set(lx, 0.06, 0.02);
      this.birdRoot.add(leg);
    });

    this.scene.add(this.birdRoot);
  }

  getBirdBreedVisualConfig(breedId = 'cockatiel') {
    const map = {
      cockatiel:  { body: 0xf5e076, wing: 0x9aa3ad, cheek: 0xf26422, baseSize: 1.0,  hasCrest: true },
      sun_conure: { body: 0xffa61a, wing: 0x3ba64c, cheek: 0xe8481c, baseSize: 1.06, hasCrest: false },
      budgie:     { body: 0x42b8f5, wing: 0xf5f9ff, cheek: 0x2a66c9, baseSize: 0.78, hasCrest: false }
    };
    return map[breedId] || map.cockatiel;
  }

  applyBirdBreedVisuals(breedId) {
    this.birdBreed = breedId || 'cockatiel';
    const cfg = this.getBirdBreedVisualConfig(this.birdBreed);
    if (this.birdBodyMat) this.birdBodyMat.color.setHex(cfg.body);
    if (this.birdWingMat) this.birdWingMat.color.setHex(cfg.wing);
    if (this.birdCheekMat) this.birdCheekMat.color.setHex(cfg.cheek);
    if (this.birdCrest) this.birdCrest.visible = !!cfg.hasCrest;
    return cfg;
  }

  buildArticulatedFish() {
    // Articulated Cute 3D Guinea Pig (stored in fishRoot slot for seamless compatibility)
    this.fishRoot = new THREE.Group();
    this.fishRoot.visible = false;

    const mainMat = new THREE.MeshLambertMaterial({ color: 0xd98a43 });
    const patchMat = new THREE.MeshLambertMaterial({ color: 0xfff6e8 });
    const pinkMat = new THREE.MeshLambertMaterial({ color: 0xf498a6 });
    const eyeMat = new THREE.MeshLambertMaterial({ color: 0x1e1a18 });

    this.fishBodyMat = mainMat;
    this.fishFinMat = patchMat;
    this.fishBreed = 'american';

    // Chubby Potato-shaped Guinea Pig Body
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), mainMat);
    body.scale.set(0.95, 0.85, 1.38);
    body.position.set(0, 0.19, 0);
    body.castShadow = true;
    this.fishRoot.add(body);

    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), patchMat);
    patch.scale.set(0.98, 0.82, 0.72);
    patch.position.set(0, 0.19, 0.08);
    this.fishRoot.add(patch);

    // Cute Rounded Head, Pink Nose, Tiny Floppy Ears, Shiny Eyes
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 18, 14), mainMat);
    head.scale.set(1.02, 0.92, 1.05);
    head.position.set(0, 0.24, 0.24);
    head.castShadow = true;
    this.fishRoot.add(head);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), pinkMat);
    nose.position.set(0, 0.23, 0.375);
    this.fishRoot.add(nose);

    [-0.082, 0.082].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
      eye.position.set(ex, 0.275, 0.33);
      this.fishRoot.add(eye);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), pinkMat);
      ear.scale.set(0.55, 0.9, 1.1);
      ear.position.set(ex * 1.45, 0.31, 0.21);
      ear.rotation.z = ex < 0 ? 0.5 : -0.5;
      this.fishRoot.add(ear);
    });

    // 4 Tiny Pink Paws
    [[-0.10, 0.14], [0.10, 0.14], [-0.10, -0.14], [0.10, -0.14]].forEach(([lx, lz]) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), pinkMat);
      paw.scale.set(0.9, 0.6, 1.3);
      paw.position.set(lx, 0.03, lz);
      this.fishRoot.add(paw);
    });

    this.scene.add(this.fishRoot);
  }

  getFishBreedVisualConfig(breedId = 'american') {
    const map = {
      american:   { body: 0xd98a43, fin: 0xfff6e8, baseSize: 0.96, widthMod: 1.0,  heightMod: 1.0,  lengthMod: 1.0 },
      abyssinian: { body: 0x6b4423, fin: 0xf7e3c6, baseSize: 1.0,  widthMod: 1.12, heightMod: 1.04, lengthMod: 1.02 },
      peruvian:   { body: 0xf7f2e8, fin: 0xe8c48e, baseSize: 1.05, widthMod: 1.10, heightMod: 0.98, lengthMod: 1.14 }
    };
    return map[breedId] || map.american;
  }

  applyFishBreedVisuals(breedId) {
    this.fishBreed = breedId || 'american';
    const cfg = this.getFishBreedVisualConfig(this.fishBreed);
    if (this.fishBodyMat) this.fishBodyMat.color.setHex(cfg.body);
    if (this.fishFinMat) this.fishFinMat.color.setHex(cfg.fin);
    return cfg;
  }

  setSpecies(species) {
    if (species === 'cat' || species === 'rabbit' || species === 'turtle' || species === 'bird' || species === 'fish') {
      this.species = species;
    } else {
      this.species = 'dog';
    }
    if (this.turtleRoot) {
      this.turtleRoot.visible = this.species === 'turtle';
    }
    if (this.birdRoot) {
      this.birdRoot.visible = this.species === 'bird';
    }
    if (this.fishRoot) {
      this.fishRoot.visible = this.species === 'fish';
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
      action.timeScale = 0.25 * (this.ageSpeedMult || 1.0);
    } else if (stateName === 'Walk_Limping') {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 0.58 * (this.ageSpeedMult || 1.0);
    } else if (stateName === 'Scratch_Ear') {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 1.25 * (this.ageSpeedMult || 1.0);
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
      action.timeScale = 1.0 * (this.ageSpeedMult || 1.0);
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

      // Check if student clicked on the Grand Ranking Stage (South Plaza)
      if (this.environmentMode === 'park' && this.rankingStageGroup && this.parkProps?.visible) {
        const rHits = this.raycaster.intersectObjects(this.rankingStageGroup.children, true);
        if (rHits.length > 0 && this.onRankingStageCallback) {
          this.onRankingStageCallback();
          return;
        }
      }

      // Check if student clicked on one of the 3 Station NPCs (Quiz / Nutrition / Groomer)
      if (this.environmentMode === 'park' && this.parkNpcStationsGroup && this.parkProps?.visible) {
        const sHits = this.raycaster.intersectObjects(this.parkNpcStationsGroup.children, true);
        if (sHits.length > 0) {
          let cur = sHits[0].object;
          while (cur && !cur.userData?.stationNpcId) cur = cur.parent;
          if (cur && cur.userData?.stationNpcId && this.onStationNpcCallback) {
            this.onStationNpcCallback(cur.userData.stationNpcId);
            return;
          }
        }
      }

      // Check if student clicked on Female Vet NPC ("อ.จจ") in the Public Park
      if (this.environmentMode === 'park' && this.npcDoctorGroup && this.parkProps?.visible) {
        const dHits = this.raycaster.intersectObjects(this.npcDoctorGroup.children, true);
        if (dHits.length > 0 && this.onNpcDoctorCallback) {
          this.onNpcDoctorCallback();
          return;
        }
      }

      // Check if student clicked on a poop pile in the Public Park
      if (this.environmentMode === 'park' && this.parkPoopsGroup && this.parkProps?.visible) {
        const pHits = this.raycaster.intersectObjects(this.parkPoopsGroup.children, true);
        if (pHits.length > 0) {
          let cur = pHits[0].object;
          while (cur && !cur.userData?.isParkPoop) cur = cur.parent;
          if (cur && cur.userData?.isParkPoop) {
            this.parkPoopsGroup.remove(cur);
            if (this.onPoopScoopCallback) this.onPoopScoopCallback();
            return;
          }
        }
      }

      // Check if student clicked on a Playground Toy in the Public Park
      if (this.environmentMode === 'park' && this.parkPlaygroundsGroup && this.parkProps?.visible) {
        const pgHits = this.raycaster.intersectObjects(this.parkPlaygroundsGroup.children, true);
        if (pgHits.length > 0) {
          let cur = pgHits[0].object;
          while (cur && !cur.userData?.playground) cur = cur.parent;
          if (cur && cur.userData?.playground) {
            const pg = cur.userData.playground;
            this.walkToParkPoint(pg.x, pg.z);
            this.triggerHappyJump();
            if (this.onPlaygroundCallback) this.onPlaygroundCallback(pg);
            return;
          }
        }
      }

      // Check if student clicked on a neighbor pet in the Public Park
      if (this.environmentMode === 'park' && this.parkNeighborsGroup && this.parkProps?.visible) {
        const nHits = this.raycaster.intersectObjects(this.parkNeighborsGroup.children, true);
        if (nHits.length > 0) {
          let cur = nHits[0].object;
          while (cur && !cur.userData?.neighborInfo) {
            cur = cur.parent;
          }
          if (cur && cur.userData?.neighborInfo && this.onNeighborClickCallback) {
            this.onNeighborClickCallback(cur.userData.neighborInfo);
            return;
          }
        }
      }

      // Tap-to-Walk on the Park Ground
      if (this.environmentMode === 'park' && this.parkProps?.visible) {
        const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hitPt = new THREE.Vector3();
        if (this.raycaster.ray.intersectPlane(groundPlane, hitPt)) {
          const dist = Math.hypot(hitPt.x, hitPt.z);
          if (dist > 0.25 && dist < 14.5) {
            this.walkToParkPoint(hitPt.x, hitPt.z);
            return;
          }
        }
      }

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

  spawnParkNeighbors(visitors = []) {
    if (!this.parkNeighborsGroup) return;
    while (this.parkNeighborsGroup.children.length > 0) {
      this.parkNeighborsGroup.remove(this.parkNeighborsGroup.children[0]);
    }
    this.parkNeighborMixers = [];
    this.parkNeighborMap = {};
    this.parkHasStaticFallback = visitors.length > 0;

    // Spawn 3 collectible poop piles in the park for Responsible Owner mini-game
    if (this.parkPoopsGroup) {
      while (this.parkPoopsGroup.children.length > 0) {
        this.parkPoopsGroup.remove(this.parkPoopsGroup.children[0]);
      }
      const poopSpots = [[-1.8, 1.4], [2.1, 1.2], [0.4, -2.2]];
      const poopMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
      poopSpots.forEach(([px, pz]) => {
        const pg = new THREE.Group();
        pg.position.set(px, 0.02, pz);
        pg.userData.isParkPoop = true;
        const base = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 10), poopMat);
        base.position.y = 0.07;
        base.castShadow = true;
        pg.add(base);
        const top = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), poopMat);
        top.position.y = 0.13;
        pg.add(top);
        this.parkPoopsGroup.add(pg);
      });
    }

    const maxShow = Math.min(visitors.length, 40);
    const loader = window.THREE && THREE.GLTFLoader ? new THREE.GLTFLoader() : null;
    const isHttp = window.location.protocol.startsWith('http');
    const dogGlbUrl = isHttp
      ? this.presetModels.golden_animated.phpUrl
      : this.presetModels.golden_animated.rawUrl;

    visitors.slice(0, maxShow).forEach((v, idx) => {
      const ring = idx < 10 ? 3.8 : idx < 24 ? 7.2 : 11.0;
      const countInRing = idx < 10 ? Math.min(10, maxShow) : idx < 24 ? Math.min(14, Math.max(1, maxShow - 10)) : Math.max(1, maxShow - 24);
      const slot = idx < 10 ? idx : idx < 24 ? idx - 10 : idx - 24;
      const angle = (slot / countInRing) * Math.PI * 2 + (idx >= 10 ? 0.35 : 0);
      const px = Math.cos(angle) * ring;
      const pz = Math.sin(angle) * ring;
      const rotY = Math.atan2(-px, -pz);

      const holder = new THREE.Group();
      holder.position.set(px, 0.02, pz);
      holder.rotation.y = rotY;
      holder.userData.neighborInfo = { ...v, parkX: px, parkZ: pz };
      this.parkNeighborsGroup.add(holder);

      const ageWeeks = v.ageWeeks || 0;
      const lifeScale = ageWeeks < 8 ? 0.56 : ageWeeks < 25 ? 0.72 : ageWeeks < 52 ? 0.88 : 1.0;

      if (v.species === 'cat' && this.catRoot) {
        const catClone = this.catRoot.clone(true);
        catClone.visible = true;
        catClone.position.set(0, 0, 0);
        catClone.rotation.set(0, 0, 0);
        catClone.scale.setScalar(lifeScale);
        holder.add(catClone);
        return;
      }

      if (v.species === 'rabbit' && this.rabbitRoot) {
        const rabClone = this.rabbitRoot.clone(true);
        rabClone.visible = true;
        rabClone.position.set(0, 0, 0);
        rabClone.rotation.set(0, 0, 0);
        rabClone.scale.setScalar(lifeScale);
        holder.add(rabClone);
        return;
      }

      // Real animated GLB Dog with neighbor's actual randomized breed & age stage!
      if (loader) {
        loader.load(dogGlbUrl, (gltf) => {
          const model = gltf.scene;
          const breedCfg = this.getBreedVisualConfig(v.breedId || 'golden');
          const stage = this.getDogAgeStage(ageWeeks);
          const isSenior = stage === 'senior';
          const isPuppy = stage === 'puppy';

          model.traverse((child) => {
            if (child.isBone && /^head$/i.test(child.name || '') && isPuppy) {
              child.scale.setScalar(1.2);
            }
            if (child.isMesh && child.material) {
              child.castShadow = true;
              child.receiveShadow = true;
              const mats = Array.isArray(child.material) ? child.material : [child.material];
              const cloned = mats.map((m) => {
                const mc = m.clone();
                const mName = (mc.name || '').toLowerCase();
                if (mName.includes('light') || mName.includes('belly') || mName.includes('white')) {
                  const col = new THREE.Color(breedCfg.light);
                  if (isSenior) col.lerp(new THREE.Color(0xffffff), 0.7);
                  mc.color.copy(col);
                } else if (mName.includes('main') || mName.includes('body') || mName.includes('coat')) {
                  const col = new THREE.Color(breedCfg.main);
                  if (isSenior) col.lerp(new THREE.Color(0xc8c4ba), 0.48);
                  mc.color.copy(col);
                } else if (mName.includes('eyes_black')) {
                  mc.color.setHex(breedCfg.eye);
                }
                return mc;
              });
              child.material = Array.isArray(child.material) ? cloned : cloned[0];
            }
          });

          model.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const norm = 1.35 / maxDim;

          model.scale.setScalar(norm);
          model.position.set(-center.x * norm, -box.min.y * norm, -center.z * norm);

          const base = lifeScale * (breedCfg.baseSize || 1.0);
          holder.scale.set(
            base,
            base * (breedCfg.heightMod || 1.0),
            base * (breedCfg.lengthMod || 1.0)
          );
          holder.add(model);

          if (gltf.animations && gltf.animations.length > 0) {
            const mixer = new THREE.AnimationMixer(model);
            const idleClip =
              gltf.animations.find((c) => /idle/i.test(c.name)) || gltf.animations[0];
            const act = mixer.clipAction(idleClip);
            act.timeScale = isSenior ? 0.7 : isPuppy ? 1.15 : 1.0;
            act.play();
            this.parkNeighborMixers.push(mixer);
          }
        });
      }
    });
  }

  walkToParkPoint(x, z) {
    if (this.environmentMode !== 'park') return;
    this.parkWalkTarget = new THREE.Vector3(x, 0, z);
    this.setAnimationState('Walk_Normal');
    if (window.firebaseService?.updateParkPosition) {
      window.firebaseService.updateParkPosition(x, z);
    }
  }

  syncRealtimeParkNeighbors(players = []) {
    if (!this.parkNeighborsGroup) return;
    if (!this.parkNeighborMap) this.parkNeighborMap = {};

    // Clear static Firestore fallback pets as soon as live RTDB players arrive
    if (this.parkHasStaticFallback && players.length > 0) {
      while (this.parkNeighborsGroup.children.length > 0) {
        this.parkNeighborsGroup.remove(this.parkNeighborsGroup.children[0]);
      }
      this.parkNeighborMap = {};
      this.parkNeighborMixers = [];
      this.parkHasStaticFallback = false;
    }

    const incomingUids = new Set(players.map((p) => p.uid));

    // Remove players who left the park
    Object.keys(this.parkNeighborMap).forEach((uid) => {
      if (!incomingUids.has(uid)) {
        const entry = this.parkNeighborMap[uid];
        if (entry?.holder) this.parkNeighborsGroup.remove(entry.holder);
        delete this.parkNeighborMap[uid];
      }
    });

    // Update existing players' target positions or spawn new ones
    const newPlayers = [];
    players.forEach((p) => {
      const existing = this.parkNeighborMap[p.uid];
      if (existing && existing.species === p.species && existing.breedId === p.breedId) {
        existing.targetX = typeof p.x === 'number' ? p.x : existing.targetX;
        existing.targetZ = typeof p.z === 'number' ? p.z : existing.targetZ;
        existing.holder.userData.neighborInfo = {
          ...p,
          parkX: existing.targetX,
          parkZ: existing.targetZ
        };
      } else {
        if (existing?.holder) {
          this.parkNeighborsGroup.remove(existing.holder);
          delete this.parkNeighborMap[p.uid];
        }
        newPlayers.push(p);
      }
    });

    if (newPlayers.length > 0) {
      const loader = window.THREE && THREE.GLTFLoader ? new THREE.GLTFLoader() : null;
      const isHttp = window.location.protocol.startsWith('http');
      const dogGlbUrl = isHttp
        ? this.presetModels.golden_animated.phpUrl
        : this.presetModels.golden_animated.rawUrl;

      newPlayers.forEach((v) => {
        const px = typeof v.x === 'number' ? v.x : (Math.random() - 0.5) * 4;
        const pz = typeof v.z === 'number' ? v.z : (Math.random() - 0.5) * 4;
        const holder = new THREE.Group();
        holder.position.set(px, 0.02, pz);
        holder.userData.neighborInfo = { ...v, parkX: px, parkZ: pz };
        this.parkNeighborsGroup.add(holder);

        const entry = { holder, species: v.species, breedId: v.breedId, targetX: px, targetZ: pz, mixer: null, walkAct: null, idleAct: null, isWalking: false };
        this.parkNeighborMap[v.uid] = entry;

        const ageWeeks = v.ageWeeks || 0;
        const lifeScale = ageWeeks < 8 ? 0.56 : ageWeeks < 25 ? 0.72 : ageWeeks < 52 ? 0.88 : 1.0;

        const cloneSimple = (rootObj, speciesMult, yLift = 0) => {
          const clone = rootObj.clone(true);
          clone.visible = true;
          clone.position.set(0, yLift, 0);
          clone.rotation.set(0, 0, 0);
          clone.scale.setScalar(lifeScale * speciesMult);
          holder.add(clone);
        };

        if (v.species === 'cat' && this.catRoot) { cloneSimple(this.catRoot, 0.68); return; }
        if (v.species === 'rabbit' && this.rabbitRoot) { cloneSimple(this.rabbitRoot, 0.55); return; }
        if (v.species === 'turtle' && this.turtleRoot) { cloneSimple(this.turtleRoot, 0.58); return; }
        if (v.species === 'bird' && this.birdRoot) { cloneSimple(this.birdRoot, 0.48, 0.28); return; }
        if (v.species === 'fish' && this.fishRoot) { cloneSimple(this.fishRoot, 0.42); return; }
        if (loader) {
          loader.load(dogGlbUrl, (gltf) => {
            const model = gltf.scene;
            const breedCfg = this.getBreedVisualConfig(v.breedId || 'golden');
            const stage = this.getDogAgeStage(ageWeeks);
            const isSenior = stage === 'senior';
            const isPuppy = stage === 'puppy';
            model.traverse((child) => {
              if (child.isBone && /^head$/i.test(child.name || '') && isPuppy) child.scale.setScalar(1.2);
              if (child.isMesh && child.material) {
                child.castShadow = !this.isMobile;
                child.receiveShadow = !this.isMobile;
                const mats = Array.isArray(child.material) ? child.material : [child.material];
                const cloned = mats.map((m) => {
                  const mc = m.clone();
                  const mName = (mc.name || '').toLowerCase();
                  if (mName.includes('light') || mName.includes('belly') || mName.includes('white')) {
                    const col = new THREE.Color(breedCfg.light);
                    if (isSenior) col.lerp(new THREE.Color(0xffffff), 0.7);
                    mc.color.copy(col);
                  } else if (mName.includes('main') || mName.includes('body') || mName.includes('coat')) {
                    const col = new THREE.Color(breedCfg.main);
                    if (isSenior) col.lerp(new THREE.Color(0xc8c4ba), 0.48);
                    mc.color.copy(col);
                  } else if (mName.includes('eyes_black')) {
                    mc.color.setHex(breedCfg.eye);
                  }
                  return mc;
                });
                child.material = Array.isArray(child.material) ? cloned : cloned[0];
              }
            });
            model.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            const norm = 1.35 / (Math.max(size.x, size.y, size.z) || 1);
            model.scale.setScalar(norm);
            model.position.set(-center.x * norm, -box.min.y * norm, -center.z * norm);
            const base = lifeScale * (breedCfg.baseSize || 1.0);
            holder.scale.set(base, base * (breedCfg.heightMod || 1.0), base * (breedCfg.lengthMod || 1.0));
            holder.add(model);

            if (gltf.animations && gltf.animations.length > 0) {
              const mixer = new THREE.AnimationMixer(model);
              const idleClip = gltf.animations.find((c) => /idle/i.test(c.name)) || gltf.animations[0];
              const walkClip = gltf.animations.find((c) => /walk/i.test(c.name)) || idleClip;
              entry.mixer = mixer;
              entry.idleAct = mixer.clipAction(idleClip);
              entry.walkAct = mixer.clipAction(walkClip);
              entry.idleAct.play();
              this.parkNeighborMixers.push(mixer);
            }
          });
        }
      });
    }
  }

  walkToNeighbor(neighbor) {
    if (!neighbor || neighbor.parkX === undefined || neighbor.parkZ === undefined) return;
    // Stop ~0.75 units in front of the neighbor pet
    const len = Math.hypot(neighbor.parkX, neighbor.parkZ) || 1;
    const tx = neighbor.parkX - (neighbor.parkX / len) * 0.75;
    const tz = neighbor.parkZ - (neighbor.parkZ / len) * 0.75;
    this.walkToParkPoint(tx, tz);
  }

  setEnvironmentMode(mode, showIv = false) {
    this.environmentMode = mode;
    this.showIvPole = showIv;
    const isClinic = mode === 'clinic';
    const isPark = mode === 'park';

    this.homeProps.visible = !isClinic && !isPark;
    this.clinicProps.visible = isClinic;
    if (this.parkProps) this.parkProps.visible = isPark;
    this.ivPoleGroup.visible = isClinic && showIv;
    if (this.catScratchPost) {
      this.catScratchPost.visible = this.species === 'cat' && !isClinic && !isPark;
    }
    if (this.rabbitHayBasket) {
      this.rabbitHayBasket.visible = this.species === 'rabbit' && !isClinic && !isPark;
    }

    if (isClinic) {
      this.scene.background.setHex(0xdce7ec);
      if (this.scene.fog) this.scene.fog.color.setHex(0xdce7ec);
      this.floorMat.color.setHex(0xb8cad4);
      if (this.controls) this.controls.maxDistance = 5.5;
    } else if (isPark) {
      this.scene.background.setHex(0xbfe6ff);
      if (this.scene.fog) this.scene.fog.color.setHex(0xbfe6ff);
      this.floorMat.color.setHex(0x7bc950);
      if (this.controls) {
        this.controls.maxDistance = 20.0;
        this.controls.enablePan = true;
      }
    } else {
      this.scene.background.setHex(0xeaddcf);
      if (this.scene.fog) this.scene.fog.color.setHex(0xeaddcf);
      this.floorMat.color.setHex(0xc49a6c);
      if (this.controls) {
        this.controls.maxDistance = 5.5;
        this.controls.target.set(0.08, 0.34, 0.08);
      }
    }
  }

  applyRoomDecor(decor = {}) {
    const themes = {
      cozy_wood:   { bg: 0xeaddcf, wall: 0xe6d7c3, floor: 0xc49a6c, rugOut: 0xb5633f, rugIn: 0xe8d8c3, bed: 0x5c8263 },
      pastel_sky:  { bg: 0xdbeeff, wall: 0xd6eaff, floor: 0xd6b892, rugOut: 0x4b93c9, rugIn: 0xedf6ff, bed: 0xf0c75e },
      sakura_pink: { bg: 0xfce6ee, wall: 0xfbe0ea, floor: 0xd4a982, rugOut: 0xd96c8e, rugIn: 0xfff2f6, bed: 0xe88ca5 },
      forest_mint: { bg: 0xddf2e4, wall: 0xd8f0df, floor: 0xa67c52, rugOut: 0x4c945c, rugIn: 0xedf7ef, bed: 0xc47e43 }
    };
    const t = themes[decor.theme] || themes.cozy_wood;

    if (this.environmentMode === 'home') {
      if (this.scene.background) this.scene.background.setHex(t.bg);
      if (this.scene.fog) this.scene.fog.color.setHex(t.bg);
      if (this.floorMat) this.floorMat.color.setHex(t.floor);
    }
    if (this.wallMat) this.wallMat.color.setHex(t.wall);
    if (this.rugOuterMat) this.rugOuterMat.color.setHex(t.rugOut);
    if (this.rugInnerMat) this.rugInnerMat.color.setHex(t.rugIn);
    if (this.bedBaseMat) this.bedBaseMat.color.setHex(t.bed);

    if (this.decorProps) {
      if (this.decorProps.window) this.decorProps.window.visible = decor.window !== false;
      if (this.decorProps.plant) this.decorProps.plant.visible = decor.plant !== false;
      if (this.decorProps.lamp) this.decorProps.lamp.visible = decor.lamp !== false;
      if (this.decorProps.frame) this.decorProps.frame.visible = decor.frame !== false;
    }
  }

  setAnimationState(stateName) {
    if (this.environmentMode === 'park' && this.parkWalkTarget && stateName !== 'Walk_Normal') {
      return;
    }
    if (this.animState === stateName && this.currentClipName) return;
    this.animState = stateName;
    this.playMatchedClip(stateName);
  }

  getRabbitBreedVisualConfig(breedId = 'holland_lop') {
    const map = {
      holland_lop:      { main: 0xfff5e8, patch: 0xc98b55, baseSize: 0.96, widthMod: 1.06, heightMod: 0.96, lengthMod: 0.98, lopEars: true,  earScale: 1.05 },
      netherland_dwarf: { main: 0xfaf8f5, patch: 0xefe9e1, baseSize: 0.78, widthMod: 1.04, heightMod: 0.94, lengthMod: 0.90, lopEars: false, earScale: 0.65 },
      flemish_giant:    { main: 0x8b9099, patch: 0x6c717a, baseSize: 1.30, widthMod: 1.05, heightMod: 1.06, lengthMod: 1.16, lopEars: false, earScale: 1.32 }
    };
    return map[breedId] || map.holland_lop;
  }

  applyRabbitBreedVisuals(breedId) {
    this.rabbitBreed = breedId || 'holland_lop';
    const cfg = this.getRabbitBreedVisualConfig(this.rabbitBreed);
    if (this.rabbitMainMat) this.rabbitMainMat.color.setHex(cfg.main);
    if (this.rabbitPatchMat) this.rabbitPatchMat.color.setHex(cfg.patch);
    if (this.rabbitEars && this.rabbitEars.length === 2) {
      this.rabbitEars.forEach((ear) => {
        ear.scale.setScalar(cfg.earScale || 1.0);
      });
    }
    return cfg;
  }

  getCatBreedVisualConfig(breedId = 'scottish_fold') {
    const map = {
      scottish_fold: { main: 0x8e99a8, light: 0xf2f5f9, eye: 0xe69f24, baseSize: 0.96, widthMod: 1.08, heightMod: 0.95, lengthMod: 0.98, foldEars: true,  earScale: 0.9 },
      persian:       { main: 0xf7f2e8, light: 0xffffff, eye: 0x4cb8ff, baseSize: 0.98, widthMod: 1.18, heightMod: 0.90, lengthMod: 0.96, foldEars: false, earScale: 0.82 },
      siamese:       { main: 0xeddcc0, light: 0x4a3426, eye: 0x33c6ff, baseSize: 0.94, widthMod: 0.86, heightMod: 1.08, lengthMod: 1.08, foldEars: false, earScale: 1.15 },
      maine_coon:    { main: 0xc86e2e, light: 0xfce6c2, eye: 0x52c44b, baseSize: 1.24, widthMod: 1.06, heightMod: 1.08, lengthMod: 1.15, foldEars: false, earScale: 1.28 }
    };
    return map[breedId] || map.scottish_fold;
  }

  applyCatBreedVisuals(breedId) {
    this.catBreed = breedId || 'scottish_fold';
    const cfg = this.getCatBreedVisualConfig(this.catBreed);
    if (this.catMainMat) this.catMainMat.color.setHex(cfg.main);
    if (this.catLightMat) this.catLightMat.color.setHex(cfg.light);
    if (this.catEyeMat) this.catEyeMat.color.setHex(cfg.eye);
    if (this.catEars && this.catEars.length === 2) {
      this.catEars.forEach((ear, idx) => {
        const side = idx === 0 ? -1 : 1;
        ear.scale.setScalar(cfg.earScale || 1.0);
        if (cfg.foldEars) {
          ear.rotation.x = 1.22;
          ear.rotation.z = -side * 0.42;
        } else {
          ear.rotation.x = 0.12;
          ear.rotation.z = -side * 0.24;
        }
      });
    }
    return cfg;
  }

  getBreedVisualConfig(breedId = 'golden') {
    const map = {
      golden: { main: 0xf2b24c, light: 0xfff0cc, eye: 0x181412, baseSize: 1.15, lengthMod: 1.05, heightMod: 1.08 },
      shiba:  { main: 0xe85d1a, light: 0xffffff, eye: 0x181412, baseSize: 0.88, lengthMod: 0.92, heightMod: 0.92 },
      husky:  { main: 0x2b323d, light: 0xffffff, eye: 0x33d6ff, baseSize: 1.22, lengthMod: 1.08, heightMod: 1.15 },
      corgi:  { main: 0xd97b29, light: 0xffffff, eye: 0x181412, baseSize: 0.85, lengthMod: 1.38, heightMod: 0.62 },
      beagle: { main: 0x5c2e14, light: 0xfff6e5, eye: 0x181412, baseSize: 0.78, lengthMod: 1.02, heightMod: 0.84 }
    };
    return map[breedId] || map.golden;
  }

  getDogAgeStage(ageWeeks = 0) {
    if (ageWeeks >= 364) return 'senior';
    if (ageWeeks >= 52) return 'adult';
    return 'puppy';
  }

  applyDogAgeStageVisuals(stage) {
    const prevStage = this.dogAgeStage;
    this.dogAgeStage = stage;

    const stageConfig = {
      puppy:  { headScale: 1.20, speedMult: 1.18, heightMod: 0.94, seniorFrost: false },
      adult:  { headScale: 1.0,  speedMult: 1.0,  heightMod: 1.0,  seniorFrost: false },
      senior: { headScale: 0.98, speedMult: 0.72, heightMod: 0.96, seniorFrost: true }
    };
    const cfg = stageConfig[stage] || stageConfig.adult;
    const breedCfg = this.getBreedVisualConfig(this.dogBreed);
    this.ageSpeedMult = cfg.speedMult;

    if (this.activeModelRoot) {
      this.activeModelRoot.traverse((child) => {
        if (child.isBone && /^head$/i.test(child.name || '')) {
          child.scale.setScalar(cfg.headScale);
        }
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (!m || !m.color) return;
            const mName = (m.name || '').toLowerCase();
            if (mName.includes('light') || mName.includes('belly') || mName.includes('white')) {
              const col = new THREE.Color(breedCfg.light);
              if (cfg.seniorFrost) col.lerp(new THREE.Color(0xffffff), 0.7);
              m.color.copy(col);
            } else if (mName.includes('main') || mName.includes('body') || mName.includes('coat')) {
              const col = new THREE.Color(breedCfg.main);
              if (cfg.seniorFrost) col.lerp(new THREE.Color(0xc8c4ba), 0.48);
              m.color.copy(col);
            } else if (mName.includes('eyes_black')) {
              m.color.setHex(breedCfg.eye);
            }
          });
        }
      });
    }

    if (prevStage !== stage && this.currentClipName) {
      this.playMatchedClip(this.animState);
    }

    return {
      baseSize: breedCfg.baseSize || 1.0,
      heightMod: cfg.heightMod * breedCfg.heightMod,
      lengthMod: breedCfg.lengthMod
    };
  }

  updateDogMorphology({ scale, headProp, bcs, bloat, gumColor, earInflamed, ageWeeks, breedId }) {
    if (scale !== undefined) this.lifeScale = Math.max(0.55, scale);
    if (headProp !== undefined) this.headProportion = headProp;
    if (bcs !== undefined) this.bcs = bcs;
    if (bloat !== undefined) this.bloatFactor = bloat;
    if (gumColor !== undefined) this.gumColorHex = gumColor;
    if (earInflamed !== undefined) this.earInflamed = earInflamed;
    if (breedId) {
      if (this.species === 'cat') {
        this.applyCatBreedVisuals(breedId);
      } else if (this.species === 'rabbit') {
        this.applyRabbitBreedVisuals(breedId);
      } else if (this.species === 'turtle') {
        this.applyTurtleBreedVisuals(breedId);
      } else if (this.species === 'bird') {
        this.applyBirdBreedVisuals(breedId);
      } else if (this.species === 'fish') {
        this.applyFishBreedVisuals(breedId);
      } else {
        this.dogBreed = breedId;
      }
    }

    const stage = ageWeeks !== undefined ? this.getDogAgeStage(ageWeeks) : this.dogAgeStage;
    const stageCfg = this.applyDogAgeStageVisuals(stage);

    if (!this.activeModelRoot) return;

    const yOffset = this.environmentMode === 'clinic' ? 0.09 : 0.03;
    const bcsWidthMod = 1.0 + (this.bcs - 5) * 0.075 + this.bloatFactor * 0.25;
    const base = this.lifeScale * (stageCfg?.baseSize || 1.0);

    this.activeModelRoot.scale.set(
      base * bcsWidthMod,
      base * (stageCfg?.heightMod || 1.0),
      base * (stageCfg?.lengthMod || 1.0)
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
    if (this.parkNeighborMixers && this.parkNeighborMixers.length > 0 && this.environmentMode === 'park') {
      this.parkNeighborMixers.forEach((m) => m.update(delta));
    }

    // Gentle stroll animation for Cute Chibi Female Vet NPC ("อ.จจ")
    if (this.environmentMode === 'park' && this.npcDoctorGroup) {
      this.npcDoctorAngle = (this.npcDoctorAngle || 0) + delta * 0.22;
      const r = 2.25;
      const nx = Math.cos(this.npcDoctorAngle) * r;
      const nz = Math.sin(this.npcDoctorAngle) * r;
      const walkSwing = Math.sin(t * 6.0);
      this.npcDoctorGroup.position.set(nx, Math.abs(walkSwing) * 0.04, nz);
      this.npcDoctorGroup.rotation.y = -this.npcDoctorAngle;
      if (this.npcDoctorLegs && this.npcDoctorLegs.length === 2) {
        this.npcDoctorLegs[0].rotation.x = walkSwing * 0.42;
        this.npcDoctorLegs[1].rotation.x = -walkSwing * 0.42;
      }
      if (this.npcDoctorArms && this.npcDoctorArms.length === 2) {
        this.npcDoctorArms[0].rotation.x = -walkSwing * 0.35;
        this.npcDoctorArms[1].rotation.x = walkSwing * 0.35;
      }
    }

    // Smoothly walk realtime neighbor pets toward their RTDB target (x, z)
    if (this.environmentMode === 'park' && this.parkNeighborMap) {
      Object.values(this.parkNeighborMap).forEach((entry) => {
        if (!entry?.holder) return;
        const dx = entry.targetX - entry.holder.position.x;
        const dz = entry.targetZ - entry.holder.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.08) {
          const step = Math.min(dist, delta * 2.4);
          entry.holder.position.x += (dx / dist) * step;
          entry.holder.position.z += (dz / dist) * step;
          entry.holder.rotation.y = Math.atan2(dx, dz);
          if (!entry.isWalking && entry.walkAct && entry.idleAct) {
            entry.idleAct.stop();
            entry.walkAct.reset().play();
            entry.isWalking = true;
          }
        } else if (entry.isWalking && entry.idleAct && entry.walkAct) {
          entry.walkAct.stop();
          entry.idleAct.reset().play();
          entry.isWalking = false;
        }
      });
    }

    // Tap-to-Walk movement in the Public Park
    if (this.environmentMode === 'park' && this.parkWalkTarget) {
      const dx = this.parkWalkTarget.x - this.parkPetPos.x;
      const dz = this.parkWalkTarget.z - this.parkPetPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08) {
        this.parkWalkTarget = null;
        this.setAnimationState('Idle_Happy');
      } else {
        const step = Math.min(dist, delta * 2.6);
        const moveX = (dx / dist) * step;
        const moveZ = (dz / dist) * step;
        this.parkPetPos.x += moveX;
        this.parkPetPos.z += moveZ;
        this.parkPetRotY = Math.atan2(dx, dz);
        if (this.controls) {
          this.controls.target.x += moveX;
          this.controls.target.z += moveZ;
          this.camera.position.x += moveX;
          this.camera.position.z += moveZ;
        }
      }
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
        : this.species === 'turtle'
        ? this.turtleRoot
        : this.species === 'bird'
        ? this.birdRoot
        : this.species === 'fish'
        ? this.fishRoot
        : this.activeModelRoot || this.dogRoot;
    if (rig) {
      const baseY = this.environmentMode === 'clinic' ? 0.09 : 0.03;
      const isParkMode = this.environmentMode === 'park';
      const homeCenterX = isParkMode ? this.parkPetPos.x : (this.environmentMode === 'clinic' ? 0 : -0.18);
      const homeCenterZ = isParkMode ? this.parkPetPos.z : (this.environmentMode === 'clinic' ? 0 : 0.02);
      const jumpArc = Math.sin(this.jumpTimer * Math.PI) * 0.26;
      const bcsWidthMod = 1.0 + (this.bcs - 5) * 0.075 + this.bloatFactor * 0.25;
      const bCfg =
        this.species === 'dog'
          ? this.getBreedVisualConfig(this.dogBreed)
          : this.species === 'cat'
          ? this.getCatBreedVisualConfig(this.catBreed)
          : this.species === 'turtle'
          ? this.getTurtleBreedVisualConfig(this.turtleBreed)
          : this.species === 'bird'
          ? this.getBirdBreedVisualConfig(this.birdBreed)
          : this.species === 'fish'
          ? this.getFishBreedVisualConfig(this.fishBreed)
          : this.getRabbitBreedVisualConfig(this.rabbitBreed);

      if (this.species === 'bird' && this.birdWings && this.birdWings.length === 2) {
        const isFlying =
          this.animState === 'Walk_Normal' ||
          Boolean(this.parkWalkTarget) ||
          this.jumpTimer > 0;
        if (isFlying) {
          const flap = Math.sin(t * 24);
          this.birdWings[0].rotation.z = -0.85 - flap * 0.65;
          this.birdWings[1].rotation.z = 0.85 + flap * 0.65;
          rig.position.y += 0.42 + Math.sin(t * 10) * 0.07;
          rig.rotation.x = 0.22;
        } else {
          const idleRustle = Math.sin(t * 3.5) * 0.06;
          this.birdWings[0].rotation.z = -0.12 - idleRustle;
          this.birdWings[1].rotation.z = 0.12 + idleRustle;
        }
        if (this.birdHeadPivot) {
          this.birdHeadPivot.rotation.z = Math.sin(t * 2.2) * 0.14;
        }
      }
      const parkSpeciesSize = isParkMode
        ? ({ dog: 1.0, cat: 0.72, rabbit: 0.62, turtle: 0.65, bird: 0.68, fish: 0.58 }[this.species] || 1.0)
        : 1.0;
      const baseScale = this.lifeScale * (bCfg.baseSize || 1.0) * parkSpeciesSize;

      // Default normal scale & upright posture
      rig.scale.set(
        baseScale * bcsWidthMod * (bCfg.widthMod || 1.0),
        baseScale * (bCfg.heightMod || 1.0),
        baseScale * (bCfg.lengthMod || 1.0)
      );
      rig.position.set(homeCenterX, baseY + jumpArc, homeCenterZ);
      rig.rotation.set(0, isParkMode ? this.parkPetRotY : 0.25, 0);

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
        const rabCfg = this.getRabbitBreedVisualConfig(this.rabbitBreed);
        if (rabCfg.lopEars) {
          this.rabbitEars[0].rotation.set(0.25, 0, 1.48 + Math.sin(t * 2.2) * 0.05);
          this.rabbitEars[1].rotation.set(0.25, 0, -1.48 - Math.cos(t * 2.2) * 0.05);
        } else {
          this.rabbitEars[0].rotation.set(-0.12 + Math.sin(t * 2.8) * 0.08, 0, 0.14);
          this.rabbitEars[1].rotation.set(-0.12 + Math.cos(t * 2.8) * 0.08, 0, -0.14);
        }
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
          rig.position.set(homeCenterX + shiver, baseY - 0.01, homeCenterZ);
          rig.rotation.set(0.11 + breathWave * 0.025, isParkMode ? this.parkPetRotY : 0.2, 0);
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
