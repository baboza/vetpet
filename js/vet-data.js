// Veterinary Individualized Patient Profiles, Financial Costs, Epidemiology & Clinical Database
window.VET_DATA = {
  // Financial & Pricing Schedule (in THB ฿)
  costs: {
    initialBudget: 4500,
    monthlyAllowance: 1800, // Added every 4 weeks
    colostrumSupplement: 180,
    weeklyDietBase: {
      colostrum_milk: 110,
      puppy_growth: 160,
      adult_maint: 200,
      senior_care: 240
    },
    hygiene: {
      brushTeeth: 40,
      cleanEars: 60,
      outdoorPark: 50,
      indoorPlay: 0
    },
    preventive: {
      deworm: 100,
      tick: 320,
      heartworm: 180
    },
    diagnostics: {
      pe: 150,
      blood: 450,
      scope: 380,
      xray: 900
    },
    procedures: {
      iv_fluid: 1500,
      tick_control: 350,
      repeat_deworm: 100,
      ear_flush: 300,
      anal_sac_express: 350,
      weight_rehab: 450,
      dental_scaling: 1200,
      cage_rest_o2: 1400
    },
    drugBaseCost: {
      maropitant_ampicillin: 650,
      doxycycline: 380,
      pyrantel: 120,
      otic_antifungal: 340,
      amoxiclav: 320,
      carprofen: 480,
      clindamycin: 360,
      melarsomine_doxy: 1850,
      paracetamol_toxic: 50
    }
  },

  dogBreeds: [
    {
      id: 'golden',
      name: 'Golden Retriever (โกลเด้น รีทริฟเวอร์)',
      shortName: 'โกลเด้น',
      emoji: '🦮',
      coatDesc: 'ขนสีทองอำพัน ปลอกคอแดง',
      breedDiseases: [
        'Canine Hip Dysplasia (ข้อสะโพกเสื่อมและข้ออักเสบ)',
        'Malassezia Otitis Externa (ช่องหูอักเสบจากใบหูพับอับชื้น)',
        'Hemangiosarcoma & Obesity (ความเสี่ยงเนื้องอกและอ้วนง่ายในวัยชรา)'
      ],
      careTip: 'คุมหุ่นไม่ให้เกิน BCS 5/9 และหมั่นเช็ดใบหูพับทุก 2–3 สัปดาห์',
      riskMults: { hipRiskMult: 2.2, otitisRiskMult: 1.6 }
    },
    {
      id: 'shiba',
      name: 'Shiba Inu (ชิบะ อินุ)',
      shortName: 'ชิบะ อินุ',
      emoji: '🦊',
      coatDesc: 'ขนสีส้มแดงแก้มขาว ปลอกคอเขียว',
      breedDiseases: [
        'Canine Atopic Dermatitis (โรคผิวหนังภูมิแพ้และคันหู)',
        'Patellar Luxation (ภาวะกระดูกสะบ้าเคลื่อนในขาหลัง)',
        'Glaucoma (ความเสี่ยงโรคต้อหินในวัยสูงอายุ)'
      ],
      careTip: 'เฝ้าระวังอาการคันหู/ผิวหนังแพ้ง่าย และหลีกเลี่ยงการกระโดดสูงเกินไป',
      riskMults: { otitisRiskMult: 2.0, analSacRiskMult: 1.4 }
    },
    {
      id: 'husky',
      name: 'Siberian Husky (ไซบีเรียน ฮัสกี้)',
      shortName: 'ฮัสกี้',
      emoji: '🐺',
      coatDesc: 'ขนสีเทา-ขาว ตาสีฟ้า ปลอกคอน้ำเงิน',
      breedDiseases: [
        'Juvenile Cataracts & Corneal Dystrophy (ต้อกระจกและกระจกตาเสื่อม)',
        'Zinc-Responsive Dermatosis (โรคผิวหนังอักเสบจากการดูดซึมสังกะสีบกพร่อง)',
        'Heat Exhaustion & Tick-Borne Risk (ไวต่ออากาศร้อนและเห็บในขนสองชั้น)'
      ],
      careTip: 'ป้องกันเห็บหมัดสม่ำเสมอเพราะขนหนาสองชั้น และดูแลโภชนาการให้ตรงช่วงวัย',
      riskMults: { ehrlichiaRiskMult: 1.6, hipRiskMult: 1.4 }
    },
    {
      id: 'corgi',
      name: 'Pembroke Welsh Corgi (คอร์กี้)',
      shortName: 'คอร์กี้',
      emoji: '🐕',
      coatDesc: 'ขนสีคาราเมล-ขาว ขาสั้นตัววยาว ปลอกคอเหลือง',
      breedDiseases: [
        'Intervertebral Disc Disease - IVDD (โรคหมอนรองกระดูกสันหลังทับเส้นประสาท)',
        'Severe Obesity & Hip Dysplasia (อ้วนง่ายมากและข้อสะโพกรับน้ำหนักสูง)',
        'Degenerative Myelopathy (ภาวะไขสันหลังเสื่อมในวัยชรา)'
      ],
      careTip: 'ห้ามปล่อยให้อ้วน (BCS > 5) เด็ดขาด! เพราะลำตัวยาวขาสั้นเสี่ยงปวดหลังและข้อสะโพกสูงมาก',
      riskMults: { hipRiskMult: 2.6, analSacRiskMult: 1.5 }
    },
    {
      id: 'beagle',
      name: 'Beagle (บีเกิ้ล)',
      shortName: 'บีเกิ้ล',
      emoji: '🐶',
      coatDesc: 'ขนสามสีน้ำตาล-ขาว ปลอกคอส้ม',
      breedDiseases: [
        'Chronic Otitis Externa (หูชั้นนอกอักเสบเรื้อรังจากใบหูยาวปิดช่องหู)',
        'Anal Sacculitis & Impaction (ต่อมข้างก้นอุดตันและอักเสบง่าย)',
        'Idiopathic Epilepsy & Hypothyroidism (โรคลมชักและภาวะไทรอยด์ต่ำ)'
      ],
      careTip: 'ต้องเช็ดทำความสะอาดหูสม่ำเสมอและคุมอาหารไม่ให้กินจุจนถ่ายนิ่มหรืออ้วน',
      riskMults: { otitisRiskMult: 2.6, analSacRiskMult: 2.2 }
    }
  ],

  intakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'แม่สุนัขจรจัด ไม่เคยทำวัคซีนและไม่เคยถ่ายพยาธิ',
        detail: 'ลูกสุนัขมีโอกาสติดตัวอ่อนพยาธิไส้เดือนผ่านรกและน้ำนมสูงมาก (Transplacental/Transmammary) และระดับภูมิคุ้มกันจากแม่ (MDA) ต่ำกว่าปกติแม้ได้กินนมน้ำเหลือง',
        initialImmunity: 25,
        colostrumMaxImmunity: 55,
        toxocaraRiskMult: 2.2,
        parvoRiskMult: 1.6
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'แม่สุนัขทำวัคซีนครบ แต่ลูกสุนัขเป็นตัวเล็กสุดของครอก (Runt of Litter)',
        detail: 'คลอดลำดับสุดท้าย น้ำหนักแรกเกิดน้อย แย่งพี่น้องดูดนมน้ำเหลือง (Colostrum) เองไม่ทัน ต้องรีบช่วยป้อนนมน้ำเหลืองภายในสัปดาห์แรกและดูแลพลังงานอย่างใกล้ชิด',
        initialImmunity: 20,
        colostrumMaxImmunity: 88,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.3
      },
      {
        id: 'maternal_high_mda_breeder',
        title: 'แม่สุนัขจากฟาร์มเพาะพันธุ์ เพิ่งฉีดกระตุ้นวัคซีนก่อนผสมพันธุ์',
        detail: 'ระดับภูมิคุ้มกันจากแม่ (MDA) สูงและอยู่นาน ต้องระวัง MDA รบกวนวัคซีนเข็มแรกๆ และห้ามลืมฉีดวัคซีนเข็มที่ 3 ที่อายุ 16 สัปดาห์โดยเด็ดขาด รวมถึงมีประวัติแม่สุนัขพบเห็บในคอก',
        initialImmunity: 45,
        colostrumMaxImmunity: 92,
        toxocaraRiskMult: 1.4,
        ehrlichiaRiskMult: 1.8
      }
    ],

    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'ประวัติสายเลือดพ่อพันธุ์พบภาวะข้อสะโพกห่าง (CHD Carrier)',
        detail: 'มีความเสี่ยงทางพันธุกรรมต่อโรคข้อสะโพกเสื่อม (Canine Hip Dysplasia) สูงมาก หากปล่อยให้อ้วน (BCS > 5) หรือได้รับพลังงานเกินในช่วงกำลังโต จะแสดงอาการขากะเผลกเร็วกว่าสุนัขทั่วไป',
        hipRiskMult: 2.8,
        otitisRiskMult: 1.0,
        analSacRiskMult: 1.0
      },
      {
        id: 'gen_atopic_ears',
        title: 'พันธุกรรมผิวหนังแพ้ง่ายและช่องหูอับชื้น (Atopic Predisposition)',
        detail: 'โครงสร้างใบหูพับหนาและต่อมไขมันในช่องหูผลิตขี้หูมากกว่าปกติ เสี่ยงต่อภาวะเจริญเกินของเชื้อยีสต์ Malassezia ในช่องหูหากไม่เช็ดทำความสะอาดหูสม่ำเสมอ',
        hipRiskMult: 1.1,
        otitisRiskMult: 2.8,
        analSacRiskMult: 1.3
      },
      {
        id: 'gen_gi_analsac',
        title: 'ลำไส้ไวต่อการเปลี่ยนอาหารและท่อต่อมข้างก้นแคบแต่กำเนิด',
        detail: 'หากให้อาหารไม่ตรงช่วงวัยจะเกิดอุจจาระเหลวนิ่ม ซึ่งทำให้ต่อมข้างก้นไม่ได้รับการบีบระบายตามธรรมชาติขณะเบ่งถ่าย เสี่ยงต่อโรคต่อมข้างก้นอุดตันและอักเสบสูง',
        hipRiskMult: 1.1,
        otitisRiskMult: 1.2,
        analSacRiskMult: 2.8
      }
    ],

    environment: [
      {
        id: 'env_tick_mosquito',
        title: 'บ้านเดี่ยวติดทุ่งหญ้าเขตร้อนชื้น (เห็บและยุงชุกชุมตลอดปี)',
        detail: 'พื้นที่ระบาดหนักของเห็บสุนัขสีน้ำตาล (Rhipicephalus sanguineus) และยุงพาหะหนอนหัวใจ หากขาดยาป้องกันเห็บหมัดหรือหนอนหัวใจเกินกำหนดเพียง 1–2 สัปดาห์ มีโอกาสติดเชื้อสูงมาก',
        ehrlichiaRiskMult: 2.5,
        heartwormRiskMult: 2.5,
        parvoRiskMult: 1.2
      },
      {
        id: 'env_high_parvo_urban',
        title: 'ทาวน์โฮมในชุมชนเมืองที่มีสุนัขจรจัดและโรคไวรัสลำไส้อักเสบระบาด',
        detail: 'พื้นที่ส่วนกลางและสวนสาธารณะมีเชื้อ Canine Parvovirus ปนเปื้อนในสิ่งแวดล้อมสูงมาก ห้ามนำลูกสุนัขออกนอกบ้านปลอดเชื้อก่อนทำวัคซีนครบโปรแกรม 16 สัปดาห์โดยเด็ดขาด',
        ehrlichiaRiskMult: 1.3,
        heartwormRiskMult: 1.3,
        parvoRiskMult: 3.0
      },
      {
        id: 'env_wet_garden_parasite',
        title: 'บ้านสวนดินร่วนชื้นและมีน้ำขังหลังฝนตก',
        detail: 'สภาพดินชื้นเอื้อต่อการคงอยู่ของไข่พยาธิไส้เดือน (Toxocara ova) และเชื้อแบคทีเรียในน้ำขัง รวมทั้งทำให้ช่องหูอับชื้นง่ายหลังออกไปวิ่งเล่น',
        toxocaraRiskMult: 2.2,
        otitisRiskMult: 1.8,
        ehrlichiaRiskMult: 1.5
      }
    ]
  },

  weeklyEvents: [
    {
      minWeek: 3,
      maxWeek: 10,
      text: '🌧️ สัปดาห์นี้อากาศชื้นและฝนตกหนัก ความชื้นสะสมในที่นอนและใบหูสูงขึ้น',
      effect: 'ear_moisture'
    },
    {
      minWeek: 6,
      maxWeek: 60,
      text: '🕷️ พบการระบาดของเห็บสุนัขสีน้ำตาลจากพุ่มไม้รอบบ้านเข้ามาในบริเวณรั้ว',
      effect: 'tick_wave'
    },
    {
      minWeek: 8,
      maxWeek: 24,
      text: '🦠 มีรายงานสุนัขข้างบ้านป่วยด้วยอาการอาเจียนและถ่ายเหลวเป็นเลือดรุนแรง',
      effect: 'parvo_outbreak'
    },
    {
      minWeek: 12,
      maxWeek: 80,
      text: '💩 สุนัขขับถ่ายอุจจาระค่อนข้างนิ่มในสัปดาห์นี้ ทำให้แรงกดต่อมข้างก้นลดลง',
      effect: 'soft_stool'
    }
  ],

  lifeStages: [
    {
      id: 'neonatal',
      name: '🍼 วัยเบบี๋แรกเกิด (0–7 สัปดาห์)',
      minWeek: 0,
      maxWeek: 7,
      scale3D: 0.52,
      proportionHead: 1.25,
      idealDiet: 'colostrum_milk',
      idealDerFactor: '3.0'
    },
    {
      id: 'juvenile',
      name: '🐣 วัยเด็กซนกำลังโต (2–6 เดือน)',
      minWeek: 8,
      maxWeek: 24,
      scale3D: 0.72,
      proportionHead: 1.15,
      idealDiet: 'puppy_growth',
      idealDerFactor: '2.5'
    },
    {
      id: 'adolescent',
      name: '⚡ วัยรุ่นพลังล้น (6–12 เดือน)',
      minWeek: 25,
      maxWeek: 51,
      scale3D: 0.88,
      proportionHead: 1.05,
      idealDiet: 'puppy_growth',
      idealDerFactor: '2.0'
    },
    {
      id: 'adult',
      name: '🌟 วัยผู้ใหญ่เต็มตัว (1–7 ปี)',
      minWeek: 52,
      maxWeek: 363,
      scale3D: 1.0,
      proportionHead: 1.0,
      idealDiet: 'adult_maint',
      idealDerFactor: '1.6'
    },
    {
      id: 'senior',
      name: '🏡 วัยเก๋าสูงวัย (7+ ปี)',
      minWeek: 364,
      maxWeek: 999,
      scale3D: 1.0,
      proportionHead: 1.0,
      idealDiet: 'senior_care',
      idealDerFactor: '1.2'
    }
  ],

  catBreeds: [
    {
      id: 'scottish_fold',
      name: 'Scottish Fold (สกอตติช โฟลด์)',
      shortName: 'สกอตติช โฟลด์',
      emoji: '🐱',
      coatDesc: 'ขนสีเทาฟ้า-ขาว หูพับกลม ตาสีอำพัน',
      breedDiseases: [
        'Osteochondrodysplasia & Feline OA (กระดูกอ่อนและข้อเสื่อมจากยีนหูพับ)',
        'Hypertrophic Cardiomyopathy - HCM (โรคกล้ามเนื้อหัวใจหนาตัว)',
        'Otitis Externa & Ear Mites (ช่องหูพับอับชื้นและไรในหู)'
      ],
      careTip: 'คุมหุ่นไม่ให้เกิน BCS 5/9 เพื่อลดแรงกดข้อต่อ และหมั่นเช็ดหูพับสม่ำเสมอ',
      riskMults: { hipRiskMult: 2.5, otitisRiskMult: 2.2 }
    },
    {
      id: 'persian',
      name: 'Persian (เปอร์เซีย)',
      shortName: 'เปอร์เซีย',
      emoji: '🐈',
      coatDesc: 'ขนฟูสีขาวครีม หน้าสั้นป้อม ตาสีฟ้า',
      breedDiseases: [
        'Polycystic Kidney Disease - PKD (โรคถุงน้ำในไตทางพันธุกรรม)',
        'Brachycephalic Airway & Epiphora (ท่อน้ำตาอุดตันและทางเดินหายใจแคบ)',
        'Severe Periodontal Disease & Hairballs (หินปูนง่ายและก้อนขนอุดตัน)'
      ],
      careTip: 'แปรงฟันและดูแลความสะอาดช่องปาก/ใบหน้าสม่ำเสมอ อย่าปล่อยให้ขาดน้ำ',
      riskMults: { analSacRiskMult: 1.6, otitisRiskMult: 1.5 }
    },
    {
      id: 'siamese',
      name: 'Siamese (วิเชียรมาศ)',
      shortName: 'วิเชียรมาศ',
      emoji: '🐈‍⬛',
      coatDesc: 'ขนสีครีมแต้มน้ำตาลเข้ม ตาสีฟ้าสดใส ตัวเพรียว',
      breedDiseases: [
        'Feline Asthma & Chronic Bronchitis (โรคหอบหืดและหลอดลมอักเสบ)',
        'Progressive Retinal Atrophy - PRA (จอประสาทตาเสื่อมทางพันธุกรรม)',
        'Periodontal Disease & Gingivitis (เหงือกอักเสบและโรคปริทันต์)'
      ],
      careTip: 'ดูแลสุขภาพช่องปากด้วยการแปรงฟันเป็นประจำ และหลีกเลี่ยงฝุ่นควัน',
      riskMults: { otitisRiskMult: 1.3, analSacRiskMult: 1.5 }
    },
    {
      id: 'maine_coon',
      name: 'Maine Coon (เมนคูน)',
      shortName: 'เมนคูน',
      emoji: '🦁',
      coatDesc: 'แมวยักษ์ขนส้มน้ำตาล ตัวใหญ่ยาว หูตั้งสูง',
      breedDiseases: [
        'Hypertrophic Cardiomyopathy - HCM (โรคกล้ามเนื้อหัวใจหนาตัว พบบ่อยในเมนคูน)',
        'Feline Hip Dysplasia (ข้อสะโพกเสื่อมจากโครงสร้างตัวใหญ่)',
        'Spinal Muscular Atrophy - SMA (กล้ามเนื้อขาหลังอ่อนแรงทางพันธุกรรม)'
      ],
      careTip: 'คุมพลังงานอาหารให้พอดีกับวัย ไม่ปล่อยให้อ้วนเพื่อป้องกันข้อสะโพกเสื่อม',
      riskMults: { hipRiskMult: 2.3, heartwormRiskMult: 1.5 }
    }
  ],

  catIntakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'แม่แมวจรจัด ไม่เคยทำวัคซีนและไม่เคยถ่ายพยาธิ',
        detail: 'ลูกแมวมีโอกาสติดตัวอ่อนพยาธิไส้เดือนแมว (Toxocara cati) ผ่านทางน้ำนมแม่สูงมาก และระดับภูมิคุ้มกันจากแม่ (MDA) ต่อเชื้อหัดแมว (FPV) ต่ำกว่าปกติ',
        initialImmunity: 25,
        colostrumMaxImmunity: 55,
        toxocaraRiskMult: 2.2,
        parvoRiskMult: 1.6
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'แม่แมวทำวัคซีนครบ แต่ลูกแมวเป็นตัวเล็กสุดของครอก (Runt Kitten)',
        detail: 'คลอดลำดับสุดท้าย น้ำหนักแรกเกิดน้อย (85 กรัม) แย่งพี่น้องดูดนมน้ำเหลือง (Colostrum) ไม่ทัน ต้องรีบป้อนนมน้ำเหลืองภายใน 16–24 ชม. แรกก่อนลำไส้ลูกแมวเกิด Gut Closure',
        initialImmunity: 20,
        colostrumMaxImmunity: 88,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.3
      },
      {
        id: 'maternal_high_mda_breeder',
        title: 'แม่แมวจากฟาร์มระบบปิด เพิ่งฉีดกระตุ้นวัคซีน FVRCP ก่อนผสมพันธุ์',
        detail: 'ระดับภูมิคุ้มกันจากแม่ (MDA) สูงและคงอยู่นาน ต้องระวัง MDA บล็อกวัคซีนเข็มแรก และต้องฉีดเข็มกระตุ้นที่อายุ 16 สัปดาห์ รวมถึงพบประวัติหมัดแมวในคอก',
        initialImmunity: 45,
        colostrumMaxImmunity: 92,
        toxocaraRiskMult: 1.4,
        ehrlichiaRiskMult: 1.8
      }
    ],
    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'พันธุกรรมสายเลือด Scottish Fold เสี่ยงโรคกระดูกและข้อเสื่อม (Osteochondrodysplasia / Feline OA)',
        detail: 'มีความผิดปกติของกระดูกอ่อนและข้อต่อ หากปล่อยให้แมวอ้วน (BCS > 5) น้ำหนักตัวจะกดทับข้อสะโพกและข้อขาหลังทำให้เดินกะเผลกและไม่ยอมกระโดด',
        hipRiskMult: 2.8,
        otitisRiskMult: 1.0,
        analSacRiskMult: 1.0
      },
      {
        id: 'gen_atopic_ears',
        title: 'โครงสร้างใบหูพับแคบและขี้หูสะสมง่าย (Predisposition to Otitis & Ear Mites)',
        detail: 'ช่องหูระบายอากาศได้น้อย เสี่ยงต่อการสะสมของขี้หู เชื้อยีสต์ Malassezia และไรในหู (Otodectes cynotis) หากไม่หมั่นตรวจเช็ดทำความสะอาดหู',
        hipRiskMult: 1.1,
        otitisRiskMult: 2.8,
        analSacRiskMult: 1.3
      },
      {
        id: 'gen_gi_analsac',
        title: 'ทางเดินอาหารไวต่อการเปลี่ยนอาหารและต่อมข้างก้นอุดตันง่าย',
        detail: 'หากได้รับอาหารที่ไม่ตรงช่วงวัยจะเกิดภาวะถ่ายเหลวและระคายเคืองรอบก้น ทำให้แมวไถก้นหรือเลียก้นบ่อยผิดปกติ',
        hipRiskMult: 1.1,
        otitisRiskMult: 1.2,
        analSacRiskMult: 2.8
      }
    ],
    environment: [
      {
        id: 'env_tick_mosquito',
        title: 'บ้านเลี้ยงระบบกึ่งเปิด มีแมวจรจัดแวะเวียนและมียุง/หมัดแมวชุกชุม',
        detail: 'เสี่ยงสูงต่อหมัดแมว (Ctenocephalides felis) พาหะเชื้อพยาธิเม็ดเลือดแมว (Mycoplasma haemofelis) และยุงพาหะพยาธิหนอนหัวใจในแมว',
        ehrlichiaRiskMult: 2.5,
        heartwormRiskMult: 2.5,
        parvoRiskMult: 1.2
      },
      {
        id: 'env_high_parvo_urban',
        title: 'หอพัก/ทาวน์โฮมในเขตที่มีการระบาดของโรคหัดแมว (Feline Panleukopenia Virus)',
        detail: 'เชื้อไวรัสหัดแมว (FPV) ทนทานในสิ่งแวดล้อมสูงมาก ห้ามปล่อยลูกแมวออกนอกห้องปลอดเชื้อก่อนทำวัคซีนครบ 16 สัปดาห์โดยเด็ดขาด',
        ehrlichiaRiskMult: 1.3,
        heartwormRiskMult: 1.3,
        parvoRiskMult: 3.0
      },
      {
        id: 'env_wet_garden_parasite',
        title: 'บ้านสวนชื้น มีกระบะทรายนอกชานและดินชื้นรอบบ้าน',
        detail: 'สภาพดินชื้นเอื้อต่อการคงอยู่ของไข่พยาธิไส้เดือนแมว (Toxocara cati) และความชื้นทำให้ช่องหูแมวอับชื้นเกิดเชื้อยีสต์ได้ง่าย',
        toxocaraRiskMult: 2.2,
        otitisRiskMult: 1.8,
        ehrlichiaRiskMult: 1.5
      }
    ]
  },

  catVaccines: [
    {
      id: 'core_1',
      name: 'FVRCP (วัคซีนรวมหัดและหวัดแมว เข็มที่ 1)',
      desc: 'ป้องกันโรคหัดแมว (FPV), หวัดแมวเฮอร์ปีส์ (FHV-1) และคาลิซิไวรัส (FCV)',
      cost: 380,
      minValidWeek: 6,
      idealMaxWeek: 10,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 25,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! ลูกแมวอายุน้อยกว่า 6–8 สัปดาห์ ภูมิคุ้มกันจากแม่ (MDA) จะบล็อกวัคซีน FVRCP (เสียค่าวัคซีน 380 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'FVRCP เข็มที่ 2 + FeLV (ลิวคีเมียแมว เข็มที่ 1)',
      desc: 'กระตุ้นวัคซีนรวมหัด/หวัดแมวเข็มที่ 2 ร่วมกับวัคซีนลิวคีเมียแมวเข็มแรก',
      cost: 460,
      minValidWeek: 10,
      idealMaxWeek: 14,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 30,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! ต้องฉีดที่อายุอย่างน้อย 10–12 สัปดาห์ และเว้นระยะห่างจากเข็มแรกอย่างน้อย 2–4 สัปดาห์ (เสียค่าวัคซีน 460 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีด FVRCP เข็มที่ 1 ก่อนจึงจะฉีดเข็มกระตุ้นที่ 2 ได้!'
    },
    {
      id: 'rabies_1',
      name: 'Rabies Vaccine (วัคซีนพิษสุนัขบ้าในแมว)',
      desc: 'วัคซีนป้องกันไวรัสพิษสุนัขบ้าสำหรับแมวเข็มแรก',
      cost: 150,
      minValidWeek: 12,
      idealMaxWeek: 20,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 15,
      tooEarlyMsg: 'ผิดหลักเกณฑ์! วัคซีนพิษสุนัขบ้าในแมวต้องฉีดเมื่ออายุตั้งแต่ 12 สัปดาห์ขึ้นไปเท่านั้น (เสียค่าวัคซีน 150 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_3_lepto_2',
      name: 'FVRCP เข็มที่ 3 + FeLV (ลิวคีเมียแมว เข็มที่ 2)',
      desc: 'วัคซีนเข็มปิดท้ายของลูกแมวที่อายุ 16 สัปดาห์เพื่อก้าวข้ามระยะ MDA Drop',
      cost: 460,
      minValidWeek: 15,
      idealMaxWeek: 20,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ตามแนวทาง WSAVA/AAFP เข็มที่ 3 ต้องฉีดที่อายุ 16 สัปดาห์ (อย่างน้อย 15–16 wks) และห่างจากเข็มที่ 2 อย่างน้อย 2–4 สัปดาห์! (เสีย 460 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีด FVRCP เข็มที่ 2 ก่อนจึงจะฉีดเข็มที่ 3 ได้!'
    },
    {
      id: 'annual_booster',
      name: 'Annual Feline Booster (กระตุ้นประจำปีครบ 1 ปี)',
      desc: 'กระตุ้น FVRCP + FeLV + Rabies เมื่อแมวอายุครบ 1 ปี',
      cost: 580,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงกำหนดกระตุ้นประจำปี (ฉีดเมื่อแมวอายุครบ 1 ปี หรือ 52 สัปดาห์ และห่างจากเข็มลูกแมวอย่างน้อย 6 เดือน)',
      wrongOrderMsg: 'ต้องฉีดโปรแกรมวัคซีนลูกแมวให้ครบ 3 เข็มก่อน!'
    }
  ],

  guineaPigBreeds: [
    {
      id: 'american',
      name: 'American Guinea Pig (หนูตะเภาอเมริกัน)',
      shortName: 'อเมริกัน',
      emoji: '🐹',
      coatDesc: 'ขนสั้นเรียบสีคาราเมล-ขาว ตัวกลมป้อมน่ารัก',
      breedDiseases: [
        'Hypovitaminosis C / Scurvy (โรคขาดวิตามิน C — หนูตะเภาสังเคราะห์เองไม่ได้!)',
        'Dental Malocclusion (ฟันหน้าและฟันกรามงอกยาวผิดรูป)',
        'Urolithiasis (นิ่วแคลเซียมในทางเดินปัสสาวะ)'
      ],
      careTip: 'ต้องเสริมวิตามิน C จากผักสด/อาหารเม็ดทุกวัน และให้หญ้าทิโมธีลับฟันตลอดเวลา',
      riskMults: { analSacRiskMult: 1.8, hipRiskMult: 1.8 }
    },
    {
      id: 'abyssinian',
      name: 'Abyssinian Guinea Pig (หนูตะเภาอะบิสซิเนียน)',
      shortName: 'อะบิสซิเนียน',
      emoji: '🐹',
      coatDesc: 'ขนฟูเป็นขวัญรอบตัว สีน้ำตาลช็อกโกแลต-ครีม',
      breedDiseases: [
        'Hypovitaminosis C / Scurvy (ขาดวิตามิน C ทำให้ข้อบวม เลือดออกตามไรฟัน)',
        'Pododermatitis / Bumblefoot (แผลฝ่าเท้าอักเสบจากพื้นกรงแข็ง)',
        'GI Stasis & Ovarian Cysts (ลำไส้อืดและถุงน้ำรังไข่ในเพศเมีย)'
      ],
      careTip: 'ปูพื้นรองกรงนุ่มสะอาด เสริมวิตามิน C ทุกวัน และให้หญ้าแห้งไฟเบอร์สูง',
      riskMults: { hipRiskMult: 2.0, otitisRiskMult: 1.6 }
    },
    {
      id: 'peruvian',
      name: 'Peruvian Guinea Pig (หนูตะเภาเปรูเวียน)',
      shortName: 'เปรูเวียน',
      emoji: '🐹',
      coatDesc: 'ขนยาวสลวยสีขาวครีม-ทอง ดูฟูหรูหรา',
      breedDiseases: [
        'Mites & Dermatophytosis - Trixacarus caviae (ไรขี้เรื้อนและเชื้อราในขนยาว)',
        'Hypovitaminosis C / Scurvy (ขาดวิตามิน C และภูมิคุ้มกันตก)',
        'Heat Stress & Dental Disease (ไวต่ออากาศร้อนและฟันกรามยาว)'
      ],
      careTip: 'ดูแลความสะอาดขนยาวไม่ให้ชื้นอับ คุมอุณหภูมิห้องเย็นสบาย และเสริมวิตามิน C',
      riskMults: { otitisRiskMult: 2.2, toxocaraRiskMult: 1.6 }
    }
  ],

  guineaPigIntakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'ลูกหนูตะเภาจากกรงรวม (เสี่ยงไรขี้เรื้อนและขาดวิตามิน C)',
        detail: 'มีความเสี่ยงติดไรผิวหนัง Trixacarus และได้รับวิตามิน C ไม่เพียงพอตั้งแต่แรกเกิด ต้องรีบเสริมวิตามิน C และตรวจผิวหนัง',
        initialImmunity: 30,
        colostrumMaxImmunity: 82,
        toxocaraRiskMult: 1.8,
        parvoRiskMult: 1.4
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'ลูกหนูตะเภาตัวเล็กสุดในครอก (ต้องการวิตามิน C และหญ้าอัลฟัลฟ่า)',
        detail: 'น้ำหนักแรกเกิดน้อย ต้องรีบเสริมวิตามิน C และหญ้าโปรตีนสูงเพื่อป้องกันโรค Scurvy',
        initialImmunity: 25,
        colostrumMaxImmunity: 88,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.3
      }
    ],
    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'ข้อต่อและฝ่าเท้าบอบบาง เสี่ยง Bumblefoot และ Scurvy',
        detail: 'หากขาดวิตามิน C หรืออ้วนเกินไปจะเกิดอาการเจ็บขา เดินกะเผลก และฝ่าเท้าอักเสบได้ง่าย',
        hipRiskMult: 2.2,
        otitisRiskMult: 1.2,
        analSacRiskMult: 1.4
      },
      {
        id: 'gen_atopic_ears',
        title: 'ผิวหนังและช่องหูไวต่อไรขี้เรื้อนและความชื้น',
        detail: 'หากรองกรงอับชื้นจะเกิดอาการคัน เกาหู และเชื้อราผิวหนังได้ง่าย',
        hipRiskMult: 1.0,
        otitisRiskMult: 2.2,
        analSacRiskMult: 1.2
      }
    ],
    environment: [
      {
        id: 'env_wet_garden_parasite',
        title: 'กรงเลี้ยงใกล้สวนชื้น (เสี่ยงเชื้อราและไรผิวหนัง)',
        detail: 'ความชื้นสูงทำให้หญ้าแห้งขึ้นราและเกิดไรขี้เรื้อนได้ง่าย ต้องเปลี่ยนรองกรงสม่ำเสมอ',
        toxocaraRiskMult: 1.8,
        otitisRiskMult: 2.0,
        ehrlichiaRiskMult: 1.2
      },
      {
        id: 'env_tick_mosquito',
        title: 'คอกเลี้ยงกึ่งเปิดใกล้สนามหญ้า',
        detail: 'มีโอกาสสัมผัสปรสิตภายนอกและเห็บหมัดจากสนามหญ้า ต้องหยดยาป้องกันสม่ำเสมอ',
        ehrlichiaRiskMult: 1.6,
        heartwormRiskMult: 1.4,
        parvoRiskMult: 1.2
      }
    ]
  },

  guineaPigVaccines: [
    {
      id: 'core_1',
      name: 'ตรวจสุขภาพลูกหนูตะเภา & เสริมวิตามิน C เข้มข้น รอบที่ 1',
      desc: 'ตรวจฟันหน้า/ฟันกรามและเสริมวิตามิน C ป้องกันโรค Scurvy',
      cost: 240,
      minValidWeek: 4,
      idealMaxWeek: 10,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงเกณฑ์ตรวจรอบแรก (เริ่มที่อายุ 4 สัปดาห์ขึ้นไป)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'หยดยาป้องกันไรขี้เรื้อน (Selamectin) & ตรวจอึ รอบที่ 2',
      desc: 'ป้องกันไรผิวหนัง Trixacarus caviae และตรวจปรสิตทางเดินอาหาร',
      cost: 280,
      minValidWeek: 10,
      idealMaxWeek: 16,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 10 สัปดาห์ และห่างจากรอบแรกอย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 1 ก่อน!'
    },
    {
      id: 'core_3_lepto_2',
      name: 'ตรวจฟันกราม (Oral Exam) & สุขภาพฝ่าเท้า รอบที่ 3',
      desc: 'ตรวจคัดกรองฟันงอกยาวและฝ่าเท้าอักเสบครบคอร์สลูกหนูตะเภา',
      cost: 300,
      minValidWeek: 15,
      idealMaxWeek: 22,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 15–16 สัปดาห์ และห่างจากรอบที่ 2 อย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 2 ก่อน!'
    },
    {
      id: 'annual_booster',
      name: 'ตรวจสุขภาพประจำปี & เอกซเรย์คัดกรองนิ่ว (ครบ 1 ปี)',
      desc: 'ตรวจฟันกรามและเอกซเรย์คัดกรองนิ่วในกระเพาะปัสสาวะประจำปี',
      cost: 420,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงกำหนดตรวจประจำปี (อายุครบ 50–52 สัปดาห์)',
      wrongOrderMsg: 'ต้องทำโปรแกรมลูกหนูตะเภาให้ครบ 3 รอบก่อน!'
    }
  ],

  birdBreeds: [
    {
      id: 'cockatiel',
      name: 'Cockatiel (นกค็อกคาเทล)',
      shortName: 'ค็อกคาเทล',
      emoji: '🦜',
      coatDesc: 'ขนสีเหลือง-เทา หงอนตั้งน่ารัก แก้มกลมสีส้ม',
      breedDiseases: [
        'Psittacosis - Chlamydia psittaci (โรคไข้นกแก้ว ติดต่อสู่คนได้ / Zoonosis)',
        'Hepatic Lipidosis (ภาวะไขมันพอกตับจากการกินเมล็ดทานตะวันมากเกินไป)',
        'Egg Binding & Hypocalcemia (ภาวะไข่ค้างและขาดแคลเซียมในนกเพศเมีย)'
      ],
      careTip: 'ให้กินอาหารเม็ดสำเร็จรูป (Pellets) คู่ผักผลไม้แทนเมล็ดทานตะวันล้วน และเสริมแคลเซียม',
      riskMults: { hipRiskMult: 1.8, analSacRiskMult: 1.6 }
    },
    {
      id: 'sun_conure',
      name: 'Sun Conure (นกซันคอนัวร์)',
      shortName: 'ซันคอนัวร์',
      emoji: '🦜',
      coatDesc: 'ขนสีเหลืองส้มสดใส ปลายปีกสีเขียวมรกต',
      breedDiseases: [
        'Feather Plucking Syndrome (พฤติกรรมถอนขนตัวเองจากความเครียดและขาดการเล่น)',
        'Aspergillosis (การติดเชื้อราในถุงลมและระบบทางเดินหายใจ)',
        'Proventricular Dilatation Disease - PDD (โรคกระเพาะขยายตัวและระบบประสาท)'
      ],
      careTip: 'หมั่นเล่นและพูดคุยคลายเหงาบ่อยๆ หลีกเลี่ยงอาหาร/กรงอับชื้นที่มีสปอร์เชื้อรา',
      riskMults: { otitisRiskMult: 2.0, heartwormRiskMult: 1.6 }
    },
    {
      id: 'budgie',
      name: 'Budgerigar (นกหงส์หยก)',
      shortName: 'หงส์หยก',
      emoji: '🐦',
      coatDesc: 'ตัวเล็กจิ๋วสีฟ้าสด-ขาว ร่าเริงร้องเพลงเก่ง',
      breedDiseases: [
        'Scaly Face Mites - Knemidocoptes (ไรขี้เรื้อนขึ้นจะงอยปากและแข้ง)',
        'Avian Gastric Yeast - AGY (โรคเชื้อราเมกะแบคทีเรียในกระเพาะบด)',
        'Lipoma & Obesity (ก้อนไขมันใต้ผิวหนังและอ้วนง่ายจากธัญพืชล้วน)'
      ],
      careTip: 'คุมปริมาณอาหารไม่ให้อ้วน สังเกตคราบขุยรอบจะงอยปาก และทำความสะอาดคอนเกาะสม่ำเสมอ',
      riskMults: { toxocaraRiskMult: 1.8, hipRiskMult: 1.6 }
    }
  ],

  birdIntakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'ลูกป้อนจากกรงรวมหลายสายพันธุ์ (เสี่ยงเชื้อราและปรสิต)',
        detail: 'มีประวัติเลี้ยงรวมในกรงหนาแน่น ต้องตรวจอึหาเชื้อรา AGY/พยาธิ และรักษาความสะอาดอุปกรณ์ป้อนอาหาร',
        initialImmunity: 30,
        colostrumMaxImmunity: 80,
        toxocaraRiskMult: 2.0,
        parvoRiskMult: 1.4
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'ลูกป้อนตัวเล็กสุดในรัง (ต้องการอาหารลูกป้อนอุ่นๆ)',
        detail: 'น้ำหนักแรกฟักน้อย ต้องรีบป้อนอาหารลูกป้อนสูตรนก (Hand-feeding Formula) ที่อุณหภูมิเหมาะสมและคุมความอบอุ่น',
        initialImmunity: 25,
        colostrumMaxImmunity: 88,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.3
      }
    ],
    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'ไวต่อภาวะไขมันพอกตับและอ้วนง่าย (Lipidosis Risk)',
        detail: 'หากได้รับอาหารพลังงานสูงเกินไปจะสะสมไขมันที่ตับและหน้าอกอย่างรวดเร็ว',
        hipRiskMult: 2.2,
        otitisRiskMult: 1.0,
        analSacRiskMult: 1.2
      },
      {
        id: 'gen_atopic_ears',
        title: 'ระบบทางเดินหายใจและขนไวต่อความชื้น/ความเครียด',
        detail: 'หากกรงอับชื้นหรือขาดการเล่นจะเกิดภาวะถอนขนหรือติดเชื้อราในถุงลมได้ง่าย',
        hipRiskMult: 1.0,
        otitisRiskMult: 2.2,
        analSacRiskMult: 1.2
      }
    ],
    environment: [
      {
        id: 'env_wet_garden_parasite',
        title: 'กรงริมระเบียงอากาศชื้น (เสี่ยงเชื้อรา Aspergillosis และไร)',
        detail: 'ความชื้นทำให้เมล็ดธัญพืชขึ้นราและเกิดไรขี้เรื้อนได้ง่าย ต้องเปลี่ยนอาหารสดใหม่ทุกวัน',
        toxocaraRiskMult: 1.8,
        otitisRiskMult: 2.0,
        ehrlichiaRiskMult: 1.2
      },
      {
        id: 'env_tick_mosquito',
        title: 'กรงใกล้สวนต้นไม้ มียุงและนกป่าแวะเวียน',
        detail: 'เสี่ยงรับเชื้อปรสิตและไวรัสจากนกป่า ต้องป้องกันยุงและกักโรคอย่างเหมาะสม',
        ehrlichiaRiskMult: 1.6,
        heartwormRiskMult: 1.6,
        parvoRiskMult: 1.3
      }
    ]
  },

  birdVaccines: [
    {
      id: 'core_1',
      name: 'ตรวจสุขภาพลูกป้อน & คัดกรองเชื้อ Chlamydia / PBFD รอบที่ 1',
      desc: 'ตรวจคัดกรองโรคติดต่อสำคัญในสัตว์ปีกและตรวจกระเพาะพัก (Crop Swab)',
      cost: 350,
      minValidWeek: 4,
      idealMaxWeek: 10,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงเกณฑ์ตรวจคัดกรองรอบแรก (เริ่มที่อายุ 4 สัปดาห์ขึ้นไป)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'ตรวจอึหาเชื้อรา AGY & หยดยาป้องกันไรขี้เรื้อน รอบที่ 2',
      desc: 'ตรวจ Fecal Gram Stain และป้องกันไร Knemidocoptes รอบจะงอยปาก',
      cost: 320,
      minValidWeek: 10,
      idealMaxWeek: 16,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 10 สัปดาห์ และห่างจากรอบแรกอย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 1 ก่อน!'
    },
    {
      id: 'core_3_lepto_2',
      name: 'ตรวจสุขภาพปีก/ระบบทางเดินหายใจ & เสริมวิตามิน A รอบที่ 3',
      desc: 'ประเมินถุงลมและเสริมวิตามิน A ก่อนฝึกบินอิสระในสวนสาธารณะ',
      cost: 350,
      minValidWeek: 15,
      idealMaxWeek: 22,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 15–16 สัปดาห์ และห่างจากรอบที่ 2 อย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 2 ก่อน!'
    },
    {
      id: 'annual_booster',
      name: 'ตรวจเลือดเช็กค่าตับ/แคลเซียมประจำปี (ครบ 1 ปี)',
      desc: 'ตรวจสุขภาพนกประจำปี คัดกรองภาวะไขมันพอกตับและระดับแคลเซียม',
      cost: 480,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงกำหนดตรวจประจำปี (อายุครบ 50–52 สัปดาห์)',
      wrongOrderMsg: 'ต้องทำโปรแกรมลูกนกให้ครบ 3 รอบก่อน!'
    }
  ],

  turtleBreeds: [
    {
      id: 'sulcata',
      name: 'Sulcata Tortoise (เต่าซูลคาต้า)',
      shortName: 'ซูลคาต้า',
      emoji: '🐢',
      coatDesc: 'กระดองสีทรายทอง ขนาดใหญ่ แข็งแรง',
      breedDiseases: [
        'Metabolic Bone Disease & Pyramiding (กระดองนิ่ม/กระดองพีระมิดจากการขาดแสง UVB และแคลเซียม)',
        'Bladder Stones / Urolithiasis (นิ่วกรดยูริกในกระเพาะปัสสาวะจากขาดน้ำหรือโปรตีนสูง)',
        'Upper Respiratory Tract Disease - URTD (โรคติดเชื้อทางเดินหายใจส่วนบน)'
      ],
      careTip: 'จัดแสง UVB สม่ำเสมอ แช่น้ำอุ่นช่วยขับถ่าย และให้พืชใบเขียวไฟเบอร์สูงแทนอาหารโปรตีนสูง',
      riskMults: { hipRiskMult: 2.2, analSacRiskMult: 1.8 }
    },
    {
      id: 'red_eared_slider',
      name: 'Red-Eared Slider (เต่าญี่ปุ่นแก้มแดง)',
      shortName: 'เต่าญี่ปุ่น',
      emoji: '🐢',
      coatDesc: 'กระดองเขียวมะกอก ชอบว่ายน้ำ แก้มแดงสดใส',
      breedDiseases: [
        'Shell Rot / Ulcerative Shell Disease (กระดองเน่าติดเชื้อแบคทีเรีย/เชื้อราจากน้ำสกปรก)',
        'Hypovitaminosis A (ตาบวมปิดและเยื่อบุตาอักเสบจากการขาดวิตามิน A)',
        'Aural Abscess (ฝีที่ช่องหูจากเชื้อแบคทีเรียในน้ำ)'
      ],
      careTip: 'รักษาความสะอาดน้ำ จัดแท่นบกอาบแดด/UVB ให้กระดองแห้ง และเสริมวิตามิน A',
      riskMults: { otitisRiskMult: 2.4, toxocaraRiskMult: 1.6 }
    },
    {
      id: 'leopard',
      name: 'Leopard Tortoise (เต่าดาวเสือ)',
      shortName: 'เต่าดาวเสือ',
      emoji: '🐢',
      coatDesc: 'กระดองโดมสูงสีครีมลายน้ำตาลเข้ม สวยโดดเด่น',
      breedDiseases: [
        'Metabolic Bone Disease - MBD (กระดูกอ่อนและกระดองผิดรูปจากการขาดแคลเซียม/D3)',
        'Pneumonia / Respiratory Infection (ปอดบวมจากความชื้นสูงและอากาศเย็น)',
        'Reptile GI Parasites (พยาธิทางเดินอาหารและโปรโตซัว)'
      ],
      careTip: 'ควบคุมความชื้นไม่ให้แฉะเกินไป พาตากแดดอ่อนๆ และตรวจอึถ่ายพยาธิสม่ำเสมอ',
      riskMults: { toxocaraRiskMult: 2.0, hipRiskMult: 1.8 }
    }
  ],

  turtleIntakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'ลูกเต่าฟักใหม่จากฟาร์มเปิด (พบไข่พยาธิในพื้นดินรองรัง)',
        detail: 'มีความเสี่ยงติดพยาธิทางเดินอาหารในสัตว์เลื้อยคลานตั้งแต่วัยเล็ก ต้องตรวจอึและดูแลความสะอาดอย่างใกล้ชิด',
        initialImmunity: 35,
        colostrumMaxImmunity: 75,
        toxocaraRiskMult: 2.0,
        parvoRiskMult: 1.2
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'ลูกเต่าฟักช้ากว่าเพื่อน กระดองยังนิ่ม (Hatchling)',
        detail: 'น้ำหนักแรกฟักน้อย กระดองยังบอบบาง ต้องรีบเสริมแคลเซียม แสง UVB และแช่น้ำอุ่นกระตุ้นการกิน',
        initialImmunity: 30,
        colostrumMaxImmunity: 85,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.2
      }
    ],
    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'ความต้องการแคลเซียมและแสง UVB สูง (เสี่ยง MBD / Pyramiding)',
        detail: 'หากให้อาหารพลังงาน/โปรตีนสูงเกินไปโดยขาดแคลเซียม จะเกิดกระดองพีระมิดและขาอ่อนแรง',
        hipRiskMult: 2.5,
        otitisRiskMult: 1.0,
        analSacRiskMult: 1.0
      },
      {
        id: 'gen_atopic_ears',
        title: 'ผิวหนังและช่องหูไวต่อความชื้น (เสี่ยงฝีหูและกระดองเน่า)',
        detail: 'หากสภาพแวดล้อมอับชื้นหรือน้ำไม่สะอาดจะเกิดการติดเชื้อที่ช่องหูและกระดองได้ง่าย',
        hipRiskMult: 1.0,
        otitisRiskMult: 2.5,
        analSacRiskMult: 1.2
      }
    ],
    environment: [
      {
        id: 'env_wet_garden_parasite',
        title: 'บ่อเลี้ยงกึ่งธรรมชาติใกล้สวนชื้น',
        detail: 'มีโอกาสสัมผัสไข่พยาธิและเชื้อแบคทีเรียในน้ำขัง ต้องรักษาความสะอาดและจัดจุดอาบแดด',
        toxocaraRiskMult: 2.0,
        otitisRiskMult: 1.8,
        ehrlichiaRiskMult: 1.2
      },
      {
        id: 'env_tick_mosquito',
        title: 'คอกเลี้ยงกลางแจ้งใกล้สนามหญ้าและบ่อน้ำ',
        detail: 'ได้รับแสงแดดธรรมชาติได้ดี แต่ต้องระวังปรสิตภายนอกและยุงพาหะ',
        ehrlichiaRiskMult: 1.8,
        heartwormRiskMult: 1.5,
        parvoRiskMult: 1.1
      }
    ]
  },

  turtleVaccines: [
    {
      id: 'core_1',
      name: 'ตรวจสุขภาพลูกเต่า & เสริมแคลเซียม/UVB เข็มที่ 1',
      desc: 'ตรวจความแข็งแรงกระดอง เสริมวิตามิน D3 และแคลเซียมป้องกัน MBD',
      cost: 280,
      minValidWeek: 4,
      idealMaxWeek: 10,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงเกณฑ์ตรวจเสริมแคลเซียมรอบแรก (เริ่มที่อายุ 4 สัปดาห์ขึ้นไป)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'ตรวจอึหาปรสิตสัตว์เลื้อยคลาน & เสริมวิตามิน A รอบที่ 2',
      desc: 'ตรวจ Fecal Exam และเสริมวิตามิน A ป้องกันโรคตาบวมปิด',
      cost: 320,
      minValidWeek: 10,
      idealMaxWeek: 16,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 10 สัปดาห์ และห่างจากรอบแรกอย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 1 ก่อน!'
    },
    {
      id: 'core_3_lepto_2',
      name: 'ตรวจกระดอง & ระบบทางเดินหายใจครบคอร์สลูกเต่า (16 สัปดาห์)',
      desc: 'ประเมินความหนาแน่นกระดองและระบบหายใจก่อนปล่อยเดินสวนสาธารณะ',
      cost: 350,
      minValidWeek: 15,
      idealMaxWeek: 22,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรออายุอย่างน้อย 15–16 สัปดาห์ และห่างจากรอบที่ 2 อย่างน้อย 2 สัปดาห์',
      wrongOrderMsg: 'ต้องทำโปรแกรมรอบที่ 2 ก่อน!'
    },
    {
      id: 'annual_booster',
      name: 'ตรวจสุขภาพเต่าประจำปี & เอกซเรย์ตรวจนิ่ว (ครบ 1 ปี)',
      desc: 'ตรวจเลือดและเอกซเรย์คัดกรองนิ่วในกระเพาะปัสสาวะประจำปี',
      cost: 480,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงกำหนดตรวจประจำปี (อายุครบ 50–52 สัปดาห์)',
      wrongOrderMsg: 'ต้องทำโปรแกรมลูกเต่าให้ครบ 3 รอบก่อน!'
    }
  ],

  rabbitBreeds: [
    {
      id: 'holland_lop',
      name: 'Holland Lop (ฮอลแลนด์ ลอป)',
      shortName: 'ฮอลแลนด์ ลอป',
      emoji: '🐰',
      coatDesc: 'กระต่ายหูตกสีคาราเมล-ขาว หน้ากลมป้อม',
      breedDiseases: [
        'Otitis Externa & Ear Mites - Psoroptes cuniculi (หูตกอับชื้น เสี่ยงหูอักเสบและไรในหูสูง)',
        'Dental Malocclusion (ฟันสบผิดปกติและฟันงอกยาวจากหน้าสั้น)',
        'GI Stasis & Cecotrope Dysbiosis (ลำไส้อืดและอึพวงองุ่นติดก้น)'
      ],
      careTip: 'เช็ดทำความสะอาดใบหูตกเป็นประจำ และให้หญ้าแห้งไฟเบอร์สูงตลอดวัน',
      riskMults: { otitisRiskMult: 2.6, analSacRiskMult: 1.6 }
    },
    {
      id: 'netherland_dwarf',
      name: 'Netherland Dwarf (เนเธอร์แลนด์ ดวอฟ)',
      shortName: 'เนเธอร์แลนด์ ดวอฟ',
      emoji: '🐇',
      coatDesc: 'กระต่ายแคระตัวจิ๋วสีขาวหิมะ หูสั้นตั้งน่ารัก',
      breedDiseases: [
        'Severe Dental Malocclusion (ฟันหน้าและฟันกรามยาวผิดรูป พบบ่อยที่สุดในพันธุ์แคระ)',
        'GI Stasis & Bloat (ทางเดินอาหารบอบบาง ไวต่อแป้งและน้ำตาล)',
        'Respiratory Pasteurellosis - Snuffles (โรคหวัดและทางเดินหายใจติดเชื้อ)'
      ],
      careTip: 'เน้นหญ้าแห้งช่วยลับฟัน หลีกเลี่ยงอาหารแป้งเยอะ และดูแลความสะอาดกรง',
      riskMults: { analSacRiskMult: 2.0, otitisRiskMult: 1.3 }
    },
    {
      id: 'flemish_giant',
      name: 'Flemish Giant (เฟลมมิช ไจแอนท์)',
      shortName: 'เฟลมมิช ไจแอนท์',
      emoji: '🐇',
      coatDesc: 'กระต่ายยักษ์สีเทาเงิน ตัวใหญ่สง่า หูยาวตั้งสูง',
      breedDiseases: [
        'Pododermatitis - Sore Hocks (แผลกดทับฝ่าเท้าอักเสบจากน้ำหนักตัวมาก)',
        'Osteoarthritis & Hindlimb Weakness (ข้อขาหลังเสื่อมและอ่อนแรง)',
        'Obesity & Cardiovascular Stress (อ้วนง่ายหากได้รับพลังงานอาหารเกินวัย)'
      ],
      careTip: 'คุมหุ่นไม่ให้เกิน BCS 5/9 และปูพื้นรองนอนนุ่มๆ ป้องกันแผลฝ่าเท้า',
      riskMults: { hipRiskMult: 2.6, heartwormRiskMult: 1.4 }
    }
  ],

  rabbitIntakeProfiles: {
    maternal: [
      {
        id: 'maternal_unvaccinated_worms',
        title: 'แม่กระต่ายจากตลาดนัด ไม่เคยถ่ายพยาธิและมีเชื้อบิด/พยาธิในคอก',
        detail: 'ลูกกระต่ายเสี่ยงติดปรสิตทางเดินอาหารจากคอกแม่สูง และได้กินนมแม่วันละครั้งไม่ค่อยอิ่ม ต้องรีบเสริมนมน้ำเหลืองและดูแลความสะอาดอย่างใกล้ชิด',
        initialImmunity: 25,
        colostrumMaxImmunity: 58,
        toxocaraRiskMult: 2.2,
        parvoRiskMult: 1.6
      },
      {
        id: 'maternal_runt_of_litter',
        title: 'แม่กระต่ายสุขภาพดี แต่ลูกกระต่ายเป็นตัวจิ๋วสุดในรังคลอด (Runt Kit)',
        detail: 'ตัวเล็กจิ๋วน้ำหนักแรกเกิดเพียง 55 กรัม แย่งพี่น้องมุดกินนมแม่ไม่ทัน ต้องรีบช่วยป้อนนมน้ำเหลืองเสริมตั้งแต่สัปดาห์แรก',
        initialImmunity: 20,
        colostrumMaxImmunity: 88,
        toxocaraRiskMult: 1.2,
        parvoRiskMult: 1.3
      },
      {
        id: 'maternal_high_mda_breeder',
        title: 'แม่กระต่ายพันธุ์ Holland Lop จากฟาร์มประกวด ได้รับการดูแลครบ',
        detail: 'ได้รับภูมิคุ้มกันเริ่มต้นดีหากกินนมน้ำเหลืองทันเวลา แต่ต้องระวังไรขน/หมัดที่ติดมาจากฟางรองรังคลอด',
        initialImmunity: 45,
        colostrumMaxImmunity: 92,
        toxocaraRiskMult: 1.4,
        ehrlichiaRiskMult: 1.8
      }
    ],
    genetics: [
      {
        id: 'gen_hip_dysplasia',
        title: 'พันธุกรรมกระดูกขาหลังบอบบางและเสี่ยงฝ่าเท้าอักเสบ/ข้อเสื่อม (Sore Hocks & OA)',
        detail: 'หากให้อาหารพลังงานสูงจนอ้วนเกินไป (BCS > 5) น้ำหนักตัวจะกดทับข้อขาหลังและฝ่าเท้า ทำให้กระโดดกะเผลกและไม่อยากขยับตัว',
        hipRiskMult: 2.8,
        otitisRiskMult: 1.0,
        analSacRiskMult: 1.0
      },
      {
        id: 'gen_atopic_ears',
        title: 'สายพันธุ์หูตก (Lop-Eared) ช่องหูพับทบและสะสมขี้หู/ไรในหูง่ายมาก',
        detail: 'ใบหูยาวพับปิดรูหูทำให้ระบายอากาศไม่ดี เสี่ยงต่อไรในหู (Psoroptes cuniculi) และช่องหูอักเสบหากไม่หมั่นเช็ดทำความสะอาดใบหู',
        hipRiskMult: 1.1,
        otitisRiskMult: 2.8,
        analSacRiskMult: 1.3
      },
      {
        id: 'gen_gi_analsac',
        title: 'ลำไส้บอบบาง ไวต่อแป้งและเสี่ยงอึพวงองุ่นเลอะก้น (Cecotrope Dysbiosis)',
        detail: 'หากได้รับอาหารไม่ตรงวัยหรือขาดไฟเบอร์จากหญ้าแห้ง จะทำให้ถ่ายเหลวเลอะรอบก้นและต่อมกลิ่นข้างก้นอุดตันอักเสบง่าย',
        hipRiskMult: 1.1,
        otitisRiskMult: 1.2,
        analSacRiskMult: 2.8
      }
    ],
    environment: [
      {
        id: 'env_tick_mosquito',
        title: 'กรงเลี้ยงใกล้สวนหลังบ้าน มียุงและแมลงพาหะชุกชุม',
        detail: 'เสี่ยงต่อการถูกยุงและเห็บหมัดกัด ต้องหยดยาป้องกันปรสิตภายนอกตามกำหนดทุกเดือนอย่างสม่ำเสมอ',
        ehrlichiaRiskMult: 2.5,
        heartwormRiskMult: 2.5,
        parvoRiskMult: 1.2
      },
      {
        id: 'env_high_parvo_urban',
        title: 'เลี้ยงรวมใกล้พื้นที่ที่มีเชื้อไวรัส RHDV / เชื้อลำไส้อักเสบระบาด',
        detail: 'ห้ามพาออกไปวิ่งสนามหญ้าสาธารณะก่อนฉีดวัคซีนและสร้างภูมิคุ้มกันครบ 16 สัปดาห์โดยเด็ดขาด',
        ehrlichiaRiskMult: 1.3,
        heartwormRiskMult: 1.3,
        parvoRiskMult: 3.0
      },
      {
        id: 'env_wet_garden_parasite',
        title: 'มุมเลี้ยงอับชื้นและหญ้าแห้งชื้นง่ายในฤดูฝน',
        detail: 'ความชื้นสะสมทำให้ไข่พยาธิและเชื้อยีสต์ในช่องหูเจริญเติบโตเร็ว ต้องหมั่นเช็ดหูและถ่ายพยาธิให้ตรงเวลา',
        toxocaraRiskMult: 2.2,
        otitisRiskMult: 1.8,
        ehrlichiaRiskMult: 1.5
      }
    ]
  },

  rabbitVaccines: [
    {
      id: 'core_1',
      name: 'วัคซีนรวมกระต่าย RHDV-1/2 เข็มที่ 1 (ป้องกันโรคเลือดออกในกระต่าย)',
      desc: 'สร้างภูมิคุ้มกันโรคไวรัสตับอักเสบและเลือดออกในกระต่ายเข็มแรก',
      cost: 350,
      minValidWeek: 6,
      idealMaxWeek: 10,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 25,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! ลูกกระต่ายอายุน้อยกว่า 6 สัปดาห์ ระบบภูมิคุ้มกันยังไม่พร้อมรับวัคซีนเข็มแรก (เสีย 350 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'วัคซีนกระตุ้น RHDV2 + Myxomatosis เข็มที่ 2',
      desc: 'กระตุ้นภูมิคุ้มกันไวรัส RHDV สายพันธุ์ที่ 2 และโรคฝีดาษกระต่าย',
      cost: 420,
      minValidWeek: 10,
      idealMaxWeek: 14,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 30,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! ต้องฉีดที่อายุอย่างน้อย 10 สัปดาห์ และห่างจากเข็มแรกอย่างน้อย 2–4 สัปดาห์ (เสีย 420 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีดวัคซีนกระต่ายเข็มที่ 1 ก่อนนะ!'
    },
    {
      id: 'rabies_1',
      name: 'วัคซีนป้องกันพิษสุนัขบ้า (สำหรับสัตว์เลี้ยงที่พานอกบ้าน)',
      desc: 'ป้องกันเชื้อพิษสุนัขบ้าจากสัตว์พาหะเมื่ออายุ 12 สัปดาห์ขึ้นไป',
      cost: 150,
      minValidWeek: 12,
      idealMaxWeek: 20,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 15,
      tooEarlyMsg: 'ยังฉีดไม่ได้นะ! ต้องรอน้องกระต่ายอายุครบ 12 สัปดาห์ขึ้นไปก่อน (เสีย 150 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_3_lepto_2',
      name: 'วัคซีนกระตุ้นภูมิคุ้มกันครบคอร์สลูกกระต่าย (เข็มที่ 3 - 16 สัปดาห์)',
      desc: 'เข็มปิดคอร์สลูกกระต่ายเพื่อให้พร้อมออกไปวิ่งเล่นสนามหญ้าได้อย่างปลอดภัย',
      cost: 420,
      minValidWeek: 15,
      idealMaxWeek: 20,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ต้องรอน้องกระต่ายอายุครบ 15–16 สัปดาห์ และเว้นระยะจากเข็มที่ 2 อย่างน้อย 2 สัปดาห์ก่อนนะ! (เสีย 420 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีดเข็มที่ 2 ก่อนจึงจะฉีดเข็มปิดคอร์สได้!'
    },
    {
      id: 'annual_booster',
      name: 'วัคซีนกระตุ้นประจำปีกระต่าย (Annual Bunny Booster)',
      desc: 'กระตุ้นภูมิคุ้มกันประจำปีเมื่ออายุครบ 1 ปีบริบูรณ์ (52 สัปดาห์)',
      cost: 520,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงรอบกระตุ้นประจำปีนะ! ต้องรออายุครบ 1 ปี (52 สัปดาห์) ก่อน',
      wrongOrderMsg: 'ต้องฉีดโปรแกรมลูกกระต่ายให้ครบ 3 เข็มก่อน!'
    }
  ],

  vaccines: [
    {
      id: 'core_1',
      name: 'DHPPi (Core Vaccine เข็มที่ 1)',
      desc: 'วัคซีนรวมโรคหลักเข็มแรก (CDV, CPV-2, CAV-2, CPI)',
      cost: 350,
      minValidWeek: 6,
      idealMaxWeek: 10,
      prereq: null,
      immunityBoost: 25,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! อายุน้อยกว่า 6 สัปดาห์ ภูมิคุ้มกันจากแม่ (MDA) จะบล็อกวัคซีนทั้งหมด (สูญเสียค่าวัคซีน 350 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_2_lepto_1',
      name: 'DHPPi เข็มที่ 2 + Leptospirosis เข็มที่ 1',
      desc: 'วัคซีนรวมกระตุ้นเข็มที่ 2 ร่วมกับโรคฉี่หนูเข็มแรก',
      cost: 420,
      minValidWeek: 10,
      idealMaxWeek: 14,
      prereq: 'core_1',
      minIntervalWeeks: 2,
      immunityBoost: 30,
      tooEarlyMsg: 'ฉีดเร็วเกินไป! ต้องฉีดที่อายุอย่างน้อย 10 สัปดาห์ และเว้นระยะห่างจากเข็มแรกอย่างน้อย 2–4 สัปดาห์ (สูญเสียค่าวัคซีน 420 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีด DHPPi เข็มที่ 1 ก่อนจึงจะฉีดเข็มกระตุ้นที่ 2 ได้!'
    },
    {
      id: 'rabies_1',
      name: 'Rabies Vaccine (วัคซีนพิษสุนัขบ้า)',
      desc: 'วัคซีนป้องกันไวรัสพิษสุนัขบ้าเข็มแรก',
      cost: 150,
      minValidWeek: 12,
      idealMaxWeek: 20,
      prereq: null,
      minIntervalWeeks: 0,
      immunityBoost: 15,
      tooEarlyMsg: 'ผิดหลักเกณฑ์! วัคซีนพิษสุนัขบ้าต้องฉีดเมื่ออายุตั้งแต่ 12 สัปดาห์ขึ้นไปเท่านั้น (เสียค่าวัคซีน 150 ฿ ฟรี!)',
      wrongOrderMsg: ''
    },
    {
      id: 'core_3_lepto_2',
      name: 'DHPPi เข็มที่ 3 + Leptospirosis เข็มที่ 2',
      desc: 'วัคซีนรวมเข็มปิดท้ายของลูกสุนัขเพื่อก้าวข้ามระยะ MDA Drop',
      cost: 420,
      minValidWeek: 15,
      idealMaxWeek: 20,
      prereq: 'core_2_lepto_1',
      minIntervalWeeks: 2,
      immunityBoost: 35,
      tooEarlyMsg: 'ตามแนวทาง WSAVA เข็มที่ 3 ต้องฉีดที่อายุ 16 สัปดาห์ (อย่างน้อย 15–16 wks) และห่างจากเข็มที่ 2 อย่างน้อย 2–4 สัปดาห์! (เสีย 420 ฿ ฟรี!)',
      wrongOrderMsg: 'ต้องฉีด DHPPi เข็มที่ 2 ก่อนจึงจะฉีดเข็มที่ 3 ได้!'
    },
    {
      id: 'annual_booster',
      name: 'Annual Booster (กระตุ้นประจำปีครบ 1 ปี)',
      desc: 'กระตุ้น DHPPi + Lepto + Rabies เมื่อครบกำหนด',
      cost: 550,
      minValidWeek: 50,
      idealMaxWeek: 60,
      prereq: 'core_3_lepto_2',
      minIntervalWeeks: 26,
      immunityBoost: 30,
      tooEarlyMsg: 'ยังไม่ถึงกำหนดกระตุ้นประจำปี (ฉีดเมื่ออายุครบ 1 ปี หรือ 52 สัปดาห์ และห่างจากเข็มลูกสุนัขอย่างน้อย 6 เดือน)',
      wrongOrderMsg: 'ต้องฉีดโปรแกรมลูกสุนัขให้ครบ 3 เข็มก่อน!'
    }
  ],

  diseases: {
    healthy: {
      id: 'healthy',
      name: 'Healthy (สุขภาพปกติ)',
      animState: 'Idle_Happy',
      observableBubble: '🐕 (ยืนแกว่งหาง ตาใส กินอาหารและขับถ่ายปกติ)',
      relevantTools: ['pe'],
      rawFindings: {
        pe: 'T: 38.5°C | HR: 100 bpm | RR: 20 tpm | MM: ชมพูชุ่มชื้น (CRT < 2 วิ) | คลำท้องนุ่มไม่เจ็บ | หูและก้นสะอาด',
        blood: 'WBC: 10,500 /µL (ปกติ) | PCV: 45% (ปกติ) | PLT: 280,000 /µL (ปกติ) | สเมียร์เลือดไม่พบปรสิต',
        scope: 'Fecal Flotation: ไม่พบไข่พยาธิ | CPV Ag Test: Negative (-) | Ear Swab: ยีสต์ < 1 ตัว/HPF (ปกติ)',
        xray: 'ช่องอกและช่องท้องปกติ | ข้อสะโพกทั้ง 2 ข้างสวมเบ้าลึกดี (Norberg angle > 105°)'
      }
    },

    parvovirus: {
      id: 'parvovirus',
      name: 'Canine Parvovirus Enteritis (ลำไส้อักเสบพาร์โวไวรัส)',
      animState: 'Idle_Lethargic',
      observableBubble: '🤒 (ซึมหนัก อาเจียนหลายกอง ถ่ายเหลวเป็นน้ำสีแดงกลิ่นคาวคลุ้ง)',
      relevantTools: ['pe', 'blood', 'scope'],
      rawFindings: {
        pe: 'T: 40.2°C | HR: 178 bpm | MM: ซีดและแห้งเหนียว (CRT > 3 วิ) | ดึงหนังคอตั้งค้างนาน (Dehydration ~8%) | คลำท้องพบลำไส้มีน้ำและแก๊ส',
        blood: 'WBC: 1,600 /µL (ต่ำมาก! Severe Neutropenia/Leukopenia) | PCV: 53% | PLT: 195,000 /µL | สเมียร์เลือดไม่พบปรสิตในเม็ดเลือด',
        scope: 'Fecal Flotation: ไม่พบไข่พยาธิ | Rapid Fecal CPV Ag Test: ขึ้น 2 ขีดเข้ม (+) | Ear Swab: ปกติ',
        xray: 'ช่องท้อง: ลำไส้เล็กโป่งพองด้วยของเหลวและแก๊สกระจายทั่ว (Generalized fluid/gas-filled small intestines) ไม่พบวัตถุทึบรังสีอุดตัน'
      },
      solution: {
        dx: 'parvovirus',
        drug: 'maropitant_ampicillin',
        targetMgPerKg: 20,
        procedure: 'iv_fluid',
        explanation: 'เคสนี้เกิดจากการสัมผัสเชื้อในสิ่งแวดล้อมขณะภูมิคุ้มกันยังไม่ครบ ผลตรวจพบเม็ดเลือดขาวต่ำรุนแรง (WBC 1,600) + CPV Ag (+) คือโรคพาร์โวไวรัส สังเกตได้ว่าค่ารักษาในคลินิก (รวมน้ำเกลือและยา > 2,000 ฿) สูงกว่าค่าฉีดวัคซีนป้องกันหลายเท่า!'
      }
    },

    ehrlichiosis: {
      id: 'ehrlichiosis',
      name: 'Canine Monocytic Ehrlichiosis (พยาธิเม็ดเลือด E. canis)',
      animState: 'Idle_Lethargic',
      observableBubble: '🤒 (ซึม ไม่กินอาหาร มีจุดจ้ำเลือดเล็กๆ ตามเหงือกและท้อง)',
      relevantTools: ['pe', 'blood'],
      rawFindings: {
        pe: 'T: 39.9°C | HR: 148 bpm | MM: ซีดมากและมีจุดเลือดออก (Petechiae) | ต่อมน้ำเหลืองใต้คางและขาพับโต | คลำช่องท้องพบม้ามโต (Splenomegaly)',
        blood: 'WBC: 6,100 /µL | PCV: 21% (โลหิตจาง) | PLT: 28,000 /µL (เกล็ดเลือดต่ำวิกฤต!) | Buffy coat smear: พบ Morulae ในเซลล์ Monocyte',
        scope: 'Fecal Flotation: ไม่พบไข่พยาธิ | Rapid CPV Ag: Negative (-) | Ear Swab: ปกติ',
        xray: 'ช่องท้อง: พบเงาม้ามโตชัดเจน (Marked splenomegaly) และตับโตเล็กน้อย กระดูกและข้อปกติ'
      },
      solution: {
        dx: 'ehrlichiosis',
        drug: 'doxycycline',
        targetMgPerKg: 10,
        procedure: 'tick_control',
        explanation: 'เกิดจากการขาดการป้องกันเห็บอย่างต่อเนื่องในพื้นที่เสี่ยง ผลตรวจพบเกล็ดเลือดต่ำรุนแรง (28,000) + พบ Morulae ใน Monocyte คือโรคพยาธิเม็ดเลือด E. canis ยาหลักที่จำเพาะคือ Doxycycline ขนาด 10 mg/kg ร่วมกับการกำจัดเห็บพาหะ'
      }
    },

    toxocariasis: {
      id: 'toxocariasis',
      name: 'Toxocara canis Infection (โรคพยาธิไส้เดือนในลูกสุนัข)',
      animState: 'Idle_Lethargic',
      shapeKeyOverride: { bloat: 1.0 },
      observableBubble: '🐶 (พุงกางป่องกลม แต่ซี่โครงบาง ขนหยาบ อึเหลวมีมูก)',
      relevantTools: ['pe', 'scope'],
      rawFindings: {
        pe: 'T: 38.4°C | HR: 135 bpm | MM: ซีดเล็กน้อย | ช่องท้องป่องกางออกด้านข้าง (Pot-bellied) คลำพบลำไส้หนาตัวเป็นลำ | หุ่นผอมเห็นซี่โครง',
        blood: 'WBC: 14,500 /µL (พบเม็ดเลือดขาวชนิด Eosinophil สูงกว่าปกติ - Eosinophilia) | PCV: 31% | PLT: 310,000 /µL',
        scope: 'Fecal Flotation: พบไข่พยาธิทรงกลมเปลือกหนาผิวขรุขระจำนวนมาก (+++) | CPV Ag: Negative (-)',
        xray: 'ช่องท้อง: ลำไส้เล็กมีกากอาหารและแก๊สสะสม ไม่พบน้ำในช่องท้อง (No ascites)'
      },
      solution: {
        dx: 'toxocariasis',
        drug: 'pyrantel',
        targetMgPerKg: 10,
        procedure: 'repeat_deworm',
        explanation: 'เกิดจากตัวอ่อนพยาธิไส้เดือนที่ส่งผ่านจากแม่หรือสิ่งแวดล้อมเมื่อไม่ได้ถ่ายพยาธิทุก 2 สัปดาห์ รักษาด้วย Pyrantel pamoate ขนาด 5–10 mg/kg (ค่ากลาง 10 mg/kg) และนัดถ่ายซ้ำทุก 2 สัปดาห์'
      }
    },

    otitis_externa: {
      id: 'otitis_externa',
      name: 'Malassezia Otitis Externa (หูชั้นนอกอักเสบจากเชื้อยีสต์)',
      animState: 'Scratch_Ear',
      observableBubble: '👂 (เอียงหัว สะบัดหัวแรงๆ และยกขาหลังเกาหูขวาตลอดเวลา)',
      relevantTools: ['pe', 'scope'],
      rawFindings: {
        pe: 'T: 38.6°C | HR: 108 bpm | MM: ชมพูปกติ | ส่องกล้องตรวจหู (Otoscope): รูหูบวมแดง ตีบแคบ มีขี้หูสีน้ำตาลเข้มมันเยิ้มและกลิ่นเหม็นเปรี้ยว แก้วหูยังไม่ทะลุ',
        blood: 'WBC: 9,800 /µL (ปกติ) | PCV: 44% | PLT: 295,000 /µL | สเมียร์เลือดปกติ',
        scope: 'Ear Cytology (ย้อมสี Diff-Quik): พบเซลล์รูปร่างคล้ายถั่วลิสง/รอยเท้า (Budding organisms) > 15 ตัว/HPF (+++) ไม่พบตัวไร',
        xray: 'กะโหลกศีรษะและกระดูกหูชั้นกลาง (Tympanic bullae) ปกติ'
      },
      solution: {
        dx: 'otitis_externa',
        drug: 'otic_antifungal',
        targetMgPerKg: 5,
        procedure: 'ear_flush',
        explanation: 'เกิดจากความอับชื้นในช่องหูร่วมกับการไม่ได้เช็ดทำความสะอาดหูตั้งแต่ตอนเริ่มคันหูระยะแรก ต้องล้างหูด้วยน้ำยาละลายขี้หู (Ear Flush) ร่วมกับให้ยาหยอดหูต้านเชื้อรา/ลดอักเสบ (เคสนี้ใช้เพียง PE + Cytology ก็วินิจฉัยได้ ไม่ต้องเสียเงินทำ X-ray หรือ CBC)'
      }
    },

    anal_sacculitis: {
      id: 'anal_sacculitis',
      name: 'Anal Sacculitis / Impaction (ต่อมข้างก้นอุดตันและอักเสบ)',
      animState: 'Scooting',
      observableBubble: '🍑 (นั่งหย่อนก้นลงพื้นแล้วใช้ขาหน้าลากไถก้นไปมา หันไปเลียก้นบ่อย)',
      relevantTools: ['pe', 'scope'],
      rawFindings: {
        pe: 'T: 38.8°C | HR: 112 bpm | MM: ชมพูปกติ | ตรวจบริเวณรอบทวารหนัก: พบก้อนบวมตึงที่ตำแหน่ง 4 และ 8 นาฬิกา สุนัขร้องเจ็บเมื่อคลำ มีของเหลวข้นสีน้ำตาลปนหนอง',
        blood: 'WBC: 11,800 /µL (ปกติค่อนสูงเล็กน้อย) | PCV: 45% | PLT: 300,000 /µL',
        scope: 'Fecal Flotation: ไม่พบปล้องพยาธิตัวตืดหรือไข่พยาธิ | Cytology ของเหลวจากก้อน: พบ Neutrophil จำนวนมากและแบคทีเรีย Cocci ในเซลล์',
        xray: 'กระดูกเชิงกรานและลำไส้ใหญ่ส่วนปลายปกติ'
      },
      solution: {
        dx: 'anal_sacculitis',
        drug: 'amoxiclav',
        targetMgPerKg: 15,
        procedure: 'anal_sac_express',
        explanation: 'เกิดจากการให้อาหารไม่เหมาะกับวัยทำให้อุจจาระนิ่มเรื้อรังจนต่อมข้างก้นอุดตันและอักเสบ ต้องบีบระบายและสวนล้างต่อมข้างก้น ร่วมกับยาปฏิชีวนะ Amoxicillin-Clavulanate (15 mg/kg)'
      }
    },

    hip_dysplasia: {
      id: 'hip_dysplasia',
      name: 'Canine Hip Dysplasia & Osteoarthritis (ข้อสะโพกเสื่อมและข้ออักเสบ)',
      animState: 'Walk_Limping',
      observableBubble: '🦵 (ลุกนั่งลำบาก เวลาเดินยกขาหลังขวาสูงไม่ยอมลงน้ำหนัก)',
      relevantTools: ['pe', 'xray'],
      rawFindings: {
        pe: 'T: 38.5°C | HR: 114 bpm | MM: ชมพูปกติ | ตรวจระบบกระดูก: กล้ามเนื้อต้นขาหลังฝ่อลีบ เจ็บปวดและมีเสียงกรอบแกรบ (Crepitus) เมื่อจับเหยียดข้อสะโพก Ortolani sign (+)',
        blood: 'WBC: 9,400 /µL | PCV: 46% | PLT: 275,000 /µL | ค่าไต BUN/Creatinine และค่าตับ ALT ปกติ',
        scope: 'Fecal & Ear Swab: ปกติ',
        xray: 'ท่า VD Pelvis: เบ้ากระดูกเชิงกราน (Acetabulum) ตื้น หัวกระดูกต้นขา (Femoral head) เคลื่อนหลุดบางส่วนและแบนลง มีกระดูกงอก (Osteophytes) รอบข้อสะโพก'
      },
      solution: {
        dx: 'hip_dysplasia',
        drug: 'carprofen',
        targetMgPerKg: 4.4,
        procedure: 'weight_rehab',
        explanation: 'เกิดจากพันธุกรรมข้อสะโพกเสื่อมร่วมกับการให้อาหารพลังงานสูงเกินไปจนน้ำหนักกดทับข้อ การวินิจฉัยใช้ PE + X-ray ท่า VD Pelvis และรักษาด้วย Carprofen (4.4 mg/kg) ร่วมกับการลดน้ำหนัก'
      }
    },

    heartworm: {
      id: 'heartworm',
      name: 'Canine Heartworm Disease (โรคพยาธิหนอนหัวใจ Dirofilaria immitis)',
      animState: 'Idle_Lethargic',
      observableBubble: '😷 (ไอแห้งเรื้อรัง หอบเหนื่อยง่ายมากหลังเดินเพียงไม่กี่ก้าว ซึมลง)',
      relevantTools: ['pe', 'blood', 'xray'],
      rawFindings: {
        pe: 'T: 38.9°C | HR: 152 bpm | RR: 44 tpm (หอบเหนื่อย) | ฟังปอดได้ยินเสียง Harsh lung sounds & crackles | ฟังหัวใจพบ Split second heart sound',
        blood: 'WBC: 15,800 /µL (Eosinophilia & Basophilia) | Wet mount & Knott test: พบตัวอ่อนไมโครฟิลาเรีย (Microfilariae) เคลื่อนไหวในเลือด | Heartworm Ag Test: Positive (+)',
        scope: 'Fecal Flotation: ปกติ | Ear Swab: ปกติ',
        xray: 'ช่องอก (Thoracic X-ray): หัวใจห้องขวาล่างโตทรงหัวกลับ (Reverse D-shape heart) และหลอดเลือดแดงปอดขยายใหญ่คดเคี้ยว (Enlarged, tortuous pulmonary arteries)'
      },
      solution: {
        dx: 'heartworm',
        drug: 'melarsomine_doxy',
        targetMgPerKg: 2.5,
        procedure: 'cage_rest_o2',
        explanation: 'เกิดจากการละเลยไม่ให้ยาป้องกันหนอนหัวใจทุกเดือนในพื้นที่มียุงชุกชุม วินิจฉัยจากตรวจเลือดพบ Microfilaria/Ag (+) และ X-ray ช่องอกพบ Reverse D-shape รักษาด้วยโปรโตคอล Melarsomine (2.5 mg/kg IM) + Doxycycline และจำกัดบริเวณอย่างเคร่งครัด (Cage Rest) เพื่อลดภาวะลิ่มเลือดอุดตันปอด (ค่ารักษา > 3,200 ฿ แพงกว่ายาป้องกันเดือนละ 180 ฿ มาก!)'
      }
    },

    periodontal_disease: {
      id: 'periodontal_disease',
      name: 'Severe Periodontal Disease (โรคปริทันต์และเหงือกอักเสบรุนแรง)',
      animState: 'Sniff_Bowl',
      observableBubble: '🦷 (กลิ่นปากเหม็นรุนแรง น้ำลายปนเลือด เคี้ยวอาหารข้างเดียวแล้วคายทิ้ง)',
      relevantTools: ['pe', 'blood'],
      rawFindings: {
        pe: 'T: 39.1°C | HR: 118 bpm | ตรวจช่องปาก: พบหินปูนหนาเกรอะกรัง (Heavy dental calculus) เหงือกบวมแดงรุนแรงและร่นเห็นรากฟัน (Gingival recession & periodontal pocket > 5 mm) มีหนองซึมขอบเหงือก',
        blood: 'WBC: 13,900 /µL (Mild neutrophilia จากการอักเสบติดเชื้อในช่องปาก) | PCV: 43% | ค่าตับและไตปกติ (พร้อมวางยาสลบขูดหินปูน)',
        scope: 'Fecal & Ear Swab: ปกติ',
        xray: 'ช่องอกและช่องท้องปกติ'
      },
      solution: {
        dx: 'periodontal_disease',
        drug: 'clindamycin',
        targetMgPerKg: 11,
        procedure: 'dental_scaling',
        explanation: 'เกิดจากการละเลยไม่แปรงฟันดูแลช่องปากอย่างต่อเนื่องจนคราบจุลินทรีย์กลายเป็นหินปูนและเหงือกอักเสบติดเชื้อแบคทีเรียกลุ่ม Anaerobic ต้องรักษาด้วยการวางยาสลบขูดหินปูนและขัดฟัน (Ultrasonic Dental Scaling 1,200 ฿) ร่วมกับให้ยาปฏิชีวนะ Clindamycin (11 mg/kg)'
      }
    }
  }
};
