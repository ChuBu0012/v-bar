import type {
  BeanSpeciesId,
  BeanSpeciesSpec,
  ProcessMethodId,
  ProcessMethodSpec,
  RoastLevelId,
  RoastLevelSpec,
} from './schema';

export const BEAN_SPECIES_LIST: readonly BeanSpeciesSpec[] = [
  {
    id: 'arabica',
    scientificName: 'Coffea arabica',
    name: { th: 'อาราบิก้า', en: 'Arabica' },
    originAndAltitude: {
      th: 'ที่ราบสูงเอธิโอเปียและละตินอเมริกา ปลูกสูง 900–2,000+ เมตร',
      en: 'Ethiopian Highlands & Latin America · 900–2,000+ m',
    },
    altitudeMeters: [900, 2000],
    caffeinePercentRange: [1.2, 1.5],
    shape: 'oval-elongated',
    aspectRatio: { rx: 34, ry: 48, scale: 1.0 },
    centerCutPath: 'M 0 -40 C 6 -16, -6 16, 0 40',
    visualNote: {
      th: 'เมล็ดทรงรีแบนเรียวยาว รอยผ่ากลางโค้งเป็นตัว S อ่อนๆ',
      en: 'Flat, elongated oval bean with a gentle S-curved crease',
    },
    flavorNotes: {
      th: ['ดอกไม้ขาว', 'ซิตรัส', 'เบอร์รี่', 'คาราเมล', 'ช็อกโกแลตนม'],
      en: ['White Floral', 'Citrus', 'Berry', 'Caramel', 'Milk Chocolate'],
    },
    summary: {
      th: 'สายพันธุ์หลักของกาแฟพิเศษ เด่นเรื่องกลิ่นหอมซับซ้อน รสเปรี้ยวสดใส และความหวานกลมกล่อม ขมน้อย ดื่มง่าย',
      en: 'The cornerstone of specialty coffee, prized for complex aromatics, bright acidity, smooth sweetness, and low bitterness.',
    },
    baseSensory: {
      acidity: 78,
      sweetness: 76,
      body: 58,
      bitterness: 34,
      caffeine: 48,
      clarity: 78,
    },
    recommendedDrinkIds: ['pour-over', 'iced-americano', 'espresso-single', 'cold-brew'],
  },
  {
    id: 'robusta',
    scientificName: 'Coffea canephora',
    name: { th: 'โรบัสต้า', en: 'Robusta' },
    originAndAltitude: {
      th: 'แอฟริกาตะวันตก เวียดนาม และภาคใต้ของไทย ปลูกที่ 0–800 เมตร',
      en: 'West Africa, Vietnam & Southern Thailand · 0–800 m',
    },
    altitudeMeters: [0, 800],
    caffeinePercentRange: [2.2, 2.7],
    shape: 'round-compact',
    aspectRatio: { rx: 35, ry: 40, scale: 0.9 },
    centerCutPath: 'M 0 -33 L 0 33',
    visualNote: {
      th: 'เมล็ดเล็กกลมป้อม รอยผ่ากลางตรงชัดเป็นเส้นเดียว',
      en: 'Smaller, rounder compact bean with a clean, straight crease',
    },
    flavorNotes: {
      th: ['ดาร์กช็อกโกแลต', 'ถั่วคั่ว', 'เครื่องเทศ', 'เปลือกไม้', 'กลิ่นดิน'],
      en: ['Dark Chocolate', 'Roasted Nut', 'Spice', 'Woody', 'Earthy'],
    },
    summary: {
      th: 'คาเฟอีนสูงเกือบสองเท่าของอาราบิก้า ให้ Body แน่น รสเข้มข้นชัดเจน และสร้างชั้น Crema หนาเนียน เหมาะกับเมนูนมและกาแฟเวียดนาม',
      en: 'Nearly double the caffeine of Arabica, delivering heavy body, bold roast punch, and thick crema ideal for milk drinks and Phin brews.',
    },
    baseSensory: {
      acidity: 22,
      sweetness: 35,
      body: 84,
      bitterness: 82,
      caffeine: 92,
      clarity: 42,
    },
    recommendedDrinkIds: ['ca-phe-sua-da', 'doppio', 'caffe-latte', 'cappuccino'],
  },
  {
    id: 'liberica',
    scientificName: 'Coffea liberica',
    name: { th: 'ลิเบอริก้า', en: 'Liberica' },
    originAndAltitude: {
      th: 'แอฟริกาตะวันตก ฟิลิปปินส์ และมาเลเซีย ปลูกที่ราบ 0–750 เมตร',
      en: 'West Africa, Philippines & Malaysia · 0–750 m',
    },
    altitudeMeters: [0, 750],
    caffeinePercentRange: [1.2, 1.7],
    shape: 'almond-asymmetrical',
    aspectRatio: { rx: 38, ry: 56, scale: 1.16 },
    centerCutPath: 'M -2 -48 Q 7 -15, -5 10 T 3 48',
    visualNote: {
      th: 'เมล็ดใหญ่ที่สุด ทรงคล้ายอัลมอนด์ปลายแหลมไม่สมมาตร รอยผ่ากลางหยักคด',
      en: 'Largest commercial bean with an asymmetrical almond profile and crooked crease',
    },
    flavorNotes: {
      th: ['ขนุนสุก', 'ผลไม้เมืองร้อน', 'ควันไม้อ่อนๆ', 'ดอกไม้ป่า', 'ไม้หอม'],
      en: ['Ripe Jackfruit', 'Tropical Fruit', 'Subtle Smoke', 'Wild Floral', 'Aromatic Wood'],
    },
    summary: {
      th: 'สายพันธุ์หายากที่มีกลิ่นเฉพาะตัว หอมผลไม้เมืองร้อนอย่างขนุนสุกผสมกลิ่นควันอ่อนๆ และ Body แน่นหนา',
      en: 'A rare heritage species known for unmistakable ripe jackfruit and smoky-woody aromatics backed by a full body.',
    },
    baseSensory: {
      acidity: 48,
      sweetness: 56,
      body: 78,
      bitterness: 54,
      caffeine: 54,
      clarity: 48,
    },
    recommendedDrinkIds: ['french-press', 'thai-oliang', 'turkish-coffee', 'long-black'],
  },
  {
    id: 'excelsa',
    scientificName: 'Coffea liberica var. dewevrei',
    name: { th: 'เอ็กเซลซ่า', en: 'Excelsa' },
    originAndAltitude: {
      th: 'เอเชียตะวันออกเฉียงใต้ เวียดนาม และไทย ปลูกสูง 1,000–1,300 เมตร',
      en: 'Southeast Asia (Vietnam, Philippines, Thailand) · 1,000–1,300 m',
    },
    altitudeMeters: [1000, 1300],
    caffeinePercentRange: [0.8, 1.1],
    shape: 'teardrop-irregular',
    aspectRatio: { rx: 32, ry: 45, scale: 0.96 },
    centerCutPath: 'M 1 -36 C -4 -10, 5 12, -2 36',
    visualNote: {
      th: 'เมล็ดเล็กและมนกว่าลิเบอริก้า ทรงหยดน้ำเล็กน้อย รอยผ่ากลางแคบและคด',
      en: 'Smaller and rounder than Liberica with a subtle teardrop taper and irregular crease',
    },
    flavorNotes: {
      th: ['มะขามเปรี้ยวอมหวาน', 'เบอร์รี่เข้ม', 'ผลไม้อบแห้ง', 'คาราเมลเข้ม', 'เครื่องเทศอ่อน'],
      en: ['Tart Tamarind', 'Dark Berry', 'Dried Fruit', 'Dark Caramel', 'Mild Spice'],
    },
    summary: {
      th: 'คาเฟอีนต่ำที่สุดในสี่สายพันธุ์ ให้มิติรสชาติแบบสองบุคลิก ช่วงต้นเปรี้ยวฉ่ำผลไม้ ช่วงปลายลุ่มลึกแบบคั่วเข้ม',
      en: 'Lowest caffeine of the four; delivers a dual profile pairing tart, fruity highs with deep roasted richness.',
    },
    baseSensory: {
      acidity: 72,
      sweetness: 64,
      body: 60,
      bitterness: 46,
      caffeine: 36,
      clarity: 62,
    },
    recommendedDrinkIds: ['pour-over', 'cold-brew', 'espresso-tonic', 'americano'],
  },
];

export const PROCESS_METHODS_LIST: readonly ProcessMethodSpec[] = [
  {
    id: 'washed',
    name: { th: 'ล้างน้ำสะอาด', en: 'Washed (Wet)' },
    shortName: { th: 'Washed', en: 'Washed' },
    description: {
      th: 'ปอกเปลือกเชอร์รี่แล้วหมักล้างเมือกหวานจนสะอาดก่อนตาก ดึงเอกลักษณ์ของพื้นที่ปลูกได้ชัด รสใสสะอาดและเปรี้ยวสดชื่น',
      en: 'Fruit skin and mucilage are fermented off and washed clean before drying, revealing pure terroir clarity and crisp acidity.',
    },
    sensoryDelta: { acidity: 12, sweetness: 2, body: -8, bitterness: -4, clarity: 18 },
    aromaNotes: {
      th: ['ดอกมะลิ', 'ชาดำ', 'เปลือกส้มและเลมอน', 'แอปเปิ้ลเขียว'],
      en: ['Jasmine', 'Black Tea', 'Citrus Peel', 'Green Apple'],
    },
  },
  {
    id: 'natural',
    name: { th: 'ตากแห้งทั้งผล', en: 'Natural (Dry)' },
    shortName: { th: 'Natural', en: 'Natural' },
    description: {
      th: 'ตากผลเชอร์รี่กาแฟทั้งลูกกลางแดดนานหลายสัปดาห์ก่อนกะเทาะเปลือก น้ำตาลจากเนื้อซึมเข้าเมล็ด ได้รสหวานฉ่ำคล้ายแยมผลไม้และ Body หนา',
      en: 'Whole ripe cherries are sun-dried intact for weeks before hulling, infusing jammy fruit sweetness and a heavy, velvety body.',
    },
    sensoryDelta: { acidity: -8, sweetness: 16, body: 14, bitterness: 2, clarity: -14 },
    aromaNotes: {
      th: ['แยมบลูเบอร์รี่', 'สตรอว์เบอร์รี่สุก', 'ผลไม้เมืองร้อน', 'ไวน์แดงอ่อน'],
      en: ['Blueberry Jam', 'Ripe Strawberry', 'Tropical Fruit', 'Light Red Wine'],
    },
  },
  {
    id: 'honey',
    name: { th: 'ตากพร้อมเมือก', en: 'Honey (Pulped)' },
    shortName: { th: 'Honey', en: 'Honey' },
    description: {
      th: 'ปอกเปลือกนอกออกแต่คงชั้นเมือกเหนียวหวานไว้ระหว่างตาก เป็นจุดกึ่งกลางระหว่างความใสของ Washed และความหวานฉ่ำของ Natural',
      en: 'Outer skin is removed while leaving sweet mucilage to dry on the parchment, balancing crisp clarity with honeyed caramel texture.',
    },
    sensoryDelta: { acidity: 2, sweetness: 12, body: 6, bitterness: -2, clarity: 2 },
    aromaNotes: {
      th: ['น้ำผึ้งดอกไม้ป่า', 'น้ำตาลทรายแดง', 'พีชและพลัม', 'คาราเมล'],
      en: ['Wildflower Honey', 'Brown Sugar', 'Stone Fruit', 'Caramel'],
    },
  },
  {
    id: 'anaerobic',
    name: { th: 'หมักไร้อากาศ', en: 'Anaerobic' },
    shortName: { th: 'Anaerobic', en: 'Anaerobic' },
    description: {
      th: 'หมักเชอร์รี่หรือเมล็ดในถังปิดสนิทแบบไร้ออกซิเจนเพื่อควบคุมจุลินทรีย์ เกิดกรดอินทรีย์และกลิ่นผลไม้ฉ่ำรวมถึงเครื่องเทศเฉพาะตัว',
      en: 'Fermented in sealed oxygen-free tanks to steer microbial activity, creating vibrant acids, exotic fruit aromatics, and spice.',
    },
    sensoryDelta: { acidity: 10, sweetness: 14, body: 10, bitterness: 0, clarity: -4 },
    aromaNotes: {
      th: ['เสาวรสและลิ้นจี่', 'ซินนามอน', 'บับเบิ้ลกัม', 'รัมและไวน์'],
      en: ['Passionfruit & Lychee', 'Cinnamon', 'Bubblegum', 'Winey Rum'],
    },
  },
];

export const ROAST_LEVELS_LIST: readonly RoastLevelSpec[] = [
  {
    id: 'light',
    name: { th: 'คั่วอ่อน', en: 'Light' },
    tradeNames: 'Cinnamon · Half-City',
    tempRangeC: [196, 205],
    beanFillHex: '#A46B3E',
    beanHighlightHex: '#C48B5B',
    creaseHex: '#D9BC96',
    oilSheenOpacity: 0.0,
    beanScaleBoost: 1.0,
    liquidColorHex: '#7A3E1D',
    cremaColorHex: '#D49B54',
    crackCue: {
      th: 'หยุดหลัง First Crack เล็กน้อยที่ 196–205 °C ผิวเมล็ดแห้งด้านไร้ความมัน เก็บกลิ่นดอกไม้และรสเปรี้ยวผลไม้ครบ',
      en: 'Dropped around First Crack at 196–205 °C; dry matte bean keeping floral aromatics and bright fruit acidity intact.',
    },
    sensoryDelta: { acidity: 16, sweetness: 4, body: -12, bitterness: -14, caffeine: 2 },
    bestForDrinkIds: ['pour-over', 'espresso-tonic', 'cold-brew', 'iced-americano'],
  },
  {
    id: 'medium',
    name: { th: 'คั่วกลาง', en: 'Medium' },
    tradeNames: 'City · City+',
    tempRangeC: [210, 219],
    beanFillHex: '#7A4624',
    beanHighlightHex: '#985E38',
    creaseHex: '#522B14',
    oilSheenOpacity: 0.08,
    beanScaleBoost: 1.04,
    liquidColorHex: '#522611',
    cremaColorHex: '#C47F3B',
    crackCue: {
      th: 'เลย First Crack แต่ก่อน Second Crack ที่ 210–219 °C น้ำตาลเปลี่ยนเป็นคาราเมลลงตัว เหมาะทั้งกาแฟดำและกาแฟนม',
      en: 'Between First and Second Crack at 210–219 °C; balanced caramel sweetness suited for both black coffee and milk.',
    },
    sensoryDelta: { acidity: 0, sweetness: 10, body: 2, bitterness: 0, caffeine: 0 },
    bestForDrinkIds: ['americano', 'long-black', 'flat-white', 'cortado'],
  },
  {
    id: 'medium-dark',
    name: { th: 'คั่วกลางเข้ม', en: 'Medium-Dark' },
    tradeNames: 'Full City · Full City+',
    tempRangeC: [220, 225],
    beanFillHex: '#4D2915',
    beanHighlightHex: '#6B3D24',
    creaseHex: '#2E160A',
    oilSheenOpacity: 0.36,
    beanScaleBoost: 1.08,
    liquidColorHex: '#36170A',
    cremaColorHex: '#A65E26',
    crackCue: {
      th: 'แตะช่วงเริ่ม Second Crack ที่ 220–225 °C ผิวเริ่มมีน้ำมันซึมบางๆ รสเปรี้ยวลดลง เผยความหวานขมโทนโกโก้',
      en: 'Onset of Second Crack at 220–225 °C; faint oil beads appear as acidity yields to bittersweet cocoa depth.',
    },
    sensoryDelta: { acidity: -14, sweetness: 4, body: 12, bitterness: 14, caffeine: -2 },
    bestForDrinkIds: ['caffe-latte', 'cappuccino', 'doppio', 'caffe-mocha'],
  },
  {
    id: 'dark',
    name: { th: 'คั่วเข้ม', en: 'Dark' },
    tradeNames: 'Vienna · French · Italian',
    tempRangeC: [226, 240],
    beanFillHex: '#28150C',
    beanHighlightHex: '#4A2A1C',
    creaseHex: '#160A05',
    oilSheenOpacity: 0.85,
    beanScaleBoost: 1.12,
    liquidColorHex: '#1E0C06',
    cremaColorHex: '#7E411A',
    crackCue: {
      th: 'ผ่านช่วง Second Crack ที่ 226–240 °C เมล็ดขยายพองเคลือบน้ำมันเงาวับ ให้ Body หนักและกลิ่นคั่วควันไฟชัดเจน',
      en: 'Past Second Crack at 226–240 °C; expanded porous bean coated in glossy oils with heavy, smoky roast character.',
    },
    sensoryDelta: { acidity: -28, sweetness: -10, body: 18, bitterness: 28, caffeine: -4 },
    bestForDrinkIds: ['dirty-coffee', 'ca-phe-sua-da', 'spanish-latte', 'cafe-bombon'],
  },
];

export const BEAN_SPECIES_BY_ID: Record<BeanSpeciesId, BeanSpeciesSpec> = Object.fromEntries(
  BEAN_SPECIES_LIST.map((item) => [item.id, item])
) as Record<BeanSpeciesId, BeanSpeciesSpec>;

export const PROCESS_BY_ID: Record<ProcessMethodId, ProcessMethodSpec> = Object.fromEntries(
  PROCESS_METHODS_LIST.map((item) => [item.id, item])
) as Record<ProcessMethodId, ProcessMethodSpec>;

export const ROAST_BY_ID: Record<RoastLevelId, RoastLevelSpec> = Object.fromEntries(
  ROAST_LEVELS_LIST.map((item) => [item.id, item])
) as Record<RoastLevelId, RoastLevelSpec>;
