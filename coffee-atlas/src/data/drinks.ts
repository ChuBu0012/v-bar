import type { DrinkCategoryId, DrinkRecipe } from './schema';

export const DRINK_CATEGORIES_ORDER: readonly DrinkCategoryId[] = [
  'espresso-base',
  'black-coffee',
  'milk-coffee',
  'sweet-syrup',
  'iced-cold',
  'world-specialties',
];

export const DRINKS_CATALOG: readonly DrinkRecipe[] = [
  // 1. Espresso Base (5)
  {
    id: 'ristretto',
    name: { th: 'Ristretto', en: 'Ristretto' },
    category: 'espresso-base',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'ช็อตสั้นเข้มข้น หวานฉ่ำและบอดี้หนึบกว่าเอสเปรสโซปกติ',
      en: 'Short, syrupy pull with concentrated sweetness and minimal late bitterness.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 60,
    baseFlavor: { intensity: 95, sweetness: 35, milkiness: 0, body: 95 },
    layers: [
      {
        ingredientId: 'ristretto',
        ml: 20,
        label: { th: 'ริสเทรตโตช็อต (1:1–1:1.5)', en: 'Ristretto Shot (1:1–1:1.5)' },
      },
    ],
    baristaTip: {
      th: 'หยุดช็อตเร็วขึ้นที่อัตราส่วน 1:1 ถึง 1:1.5 เพื่อเก็บความหวานและบอดี้ก่อนรสขมช่วงปลายจะออก',
      en: 'Stop the pull early around 1:1 to 1:1.5 to capture rich sweetness before late bitterness emerges.',
    },
  },
  {
    id: 'espresso-single',
    name: { th: 'เอสเปรสโซ', en: 'Espresso (Single)' },
    category: 'espresso-base',
    origin: { th: 'ตูริน / มิลาน, อิตาลี', en: 'Turin / Milan, Italy' },
    tagline: {
      th: 'หัวใจของกาแฟทุกแก้ว สกัดด้วยแรงดัน 9 บาร์จนได้ครีมาสีทอง',
      en: 'The foundation of café drinks, extracted at 9 bars with golden crema.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 64,
    baseFlavor: { intensity: 88, sweetness: 25, milkiness: 0, body: 85 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซ 1 ช็อต', en: 'Single Espresso Shot' },
      },
    ],
    baristaTip: {
      th: 'คนเบาๆ ด้วยช้อนก่อนดื่มเพื่อให้ชั้นครีมาและบอดี้ด้านล่างผสานรสกันพอดี',
      en: 'Stir gently before sipping so the bitter crema and sweeter lower body combine evenly.',
    },
  },
  {
    id: 'lungo',
    name: { th: 'Lungo', en: 'Lungo' },
    category: 'espresso-base',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'เอสเปรสโซช็อตยาวที่ใช้น้ำไหลผ่านผงกาแฟมากขึ้น ได้รสโปร่งและขมคั่วชัด',
      en: 'A long pull using more water through the puck for lighter body and a bold roast finish.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 70,
    baseFlavor: { intensity: 75, sweetness: 15, milkiness: 0, body: 60 },
    layers: [
      {
        ingredientId: 'lungo',
        ml: 55,
        label: { th: 'ลุงโกช็อต (1:3–1:4)', en: 'Lungo Shot (1:3–1:4)' },
      },
    ],
    baristaTip: {
      th: 'ปรับเบอร์บดให้หยาบกว่าเอสเปรสโซเล็กน้อย เพื่อไม่ให้น้ำไหลช้าจนสกัดเกิน',
      en: 'Grind slightly coarser than standard espresso so the longer extraction stays clean without astringency.',
    },
  },
  {
    id: 'doppio',
    name: { th: 'Doppio', en: 'Doppio (Double Espresso)' },
    category: 'espresso-base',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'เอสเปรสโซดับเบิลช็อตมาตรฐานร้านสเปเชียลตี้ เข้มเต็มคำและสมดุลดีที่สุด',
      en: 'The specialty café standard: two full shots with rich aroma and balanced depth.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 92, sweetness: 28, milkiness: 0, body: 90 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (2 ช็อต)', en: 'Double Espresso (2 Shots)' },
      },
    ],
    baristaTip: {
      th: 'อุ่นแก้วเดมิทาสส์ให้ร้อนก่อนสกัดเสมอ เพื่อรักษาอุณหภูมิและเนื้อครีมาให้นานขึ้น',
      en: 'Preheat the demitasse cup before pulling so the double shot holds its heat and crema.',
    },
  },
  {
    id: 'triple-espresso',
    name: { th: 'Triple Espresso', en: 'Triple Espresso' },
    category: 'espresso-base',
    origin: { th: 'อิตาลี / สหรัฐอเมริกา', en: 'Italy / United States' },
    tagline: {
      th: 'พลังเอสเปรสโซสามช็อตเต็มแก้ว สำหรับสายเข้มที่ต้องการคาเฟอีนจัดเต็ม',
      en: 'Three concentrated shots of espresso for maximum punch, body, and caffeine.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 192,
    baseFlavor: { intensity: 98, sweetness: 20, milkiness: 0, body: 95 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 90,
        label: { th: 'ทริปเปิลเอสเปรสโซ (3 ช็อต)', en: 'Triple Espresso (3 Shots)' },
      },
    ],
    baristaTip: {
      th: 'ใช้ตะกร้า 20–22g สกัดหรือรวมช็อตทันทีแล้วเสิร์ฟเลย เพราะเอสเปรสโซปริมาณมากจะเย็นตัวไว',
      en: 'Pull in a triple basket or combine shots immediately and serve hot before aromatics fade.',
    },
  },

  // 2. Black Coffee (8)
  {
    id: 'americano',
    name: { th: 'อเมริกาโน', en: 'Americano' },
    category: 'black-coffee',
    origin: { th: 'อิตาลี (ช่วงสงครามโลกครั้งที่ 2)', en: 'Italy (WWII era)' },
    tagline: {
      th: 'เอสเปรสโซด้านล่างแล้วเติมน้ำร้อนทับ ได้กาแฟดำรสกลมกล่อมดื่มง่าย',
      en: 'Espresso poured first and topped with hot water for a smooth, approachable black coffee.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 65, sweetness: 20, milkiness: 0, body: 45 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
        layerNote: {
          th: 'Americano สกัดช็อตลงแก้วก่อน แล้วค่อยรินน้ำร้อนทับทีหลัง',
          en: 'Americano starts with espresso in the cup before adding hot water.',
        },
      },
      {
        ingredientId: 'hot-water',
        ml: 120,
        label: { th: 'น้ำร้อนรินทับ', en: 'Hot Water (poured over)' },
        layerNote: {
          th: 'น้ำร้อนช่วยกระจายครีมาให้แตกตัว รสจึงนุ่มและดื่มง่ายขึ้น',
          en: 'Hot water disperses the crema for a smoother, rounder black coffee.',
        },
      },
    ],
    baristaTip: {
      th: 'รินน้ำร้อนลงบนช็อตเอสเปรสโซโดยตรง น้ำจะช่วยกระจายครีมาให้รสสัมผัสเนียนและไม่ขมแหลม',
      en: 'Pouring hot water directly over espresso disperses the crema for a rounder, mellower sip.',
    },
  },
  {
    id: 'long-black',
    name: { th: 'ลองแบล็ก', en: 'Long Black' },
    category: 'black-coffee',
    origin: { th: 'ออสเตรเลีย / นิวซีแลนด์', en: 'Australia / New Zealand' },
    tagline: {
      th: 'เติมน้ำร้อนก่อนแล้วสกัดเอสเปรสโซลงบนผิวน้ำ เก็บชั้นครีมาและกลิ่นหอมไว้เต็มที่',
      en: 'Hot water first, then espresso pulled onto the surface to preserve intact crema and aroma.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 76, sweetness: 22, milkiness: 0, body: 58 },
    layers: [
      {
        ingredientId: 'hot-water',
        ml: 100,
        label: { th: 'น้ำร้อน (รองก้นแก้ว)', en: 'Hot Water (base)' },
        layerNote: {
          th: 'Long Black เติมน้ำร้อนรองก้นแก้วก่อน เพื่อถนอมชั้นครีมาไว้ด้านบน',
          en: 'Long Black puts hot water first so the crema floats intact on top.',
        },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (สกัดทับด้านบน)', en: 'Double Espresso (pulled on top)' },
        layerNote: {
          th: 'ช็อตที่สกัดลงบนผิวน้ำช่วยคงกลิ่นหอมและเนื้อครีมาไว้ครบกว่า Americano',
          en: 'Pulling espresso onto water preserves vibrant aromatics and golden crema.',
        },
      },
    ],
    baristaTip: {
      th: 'ใช้น้ำร้อนน้อยกว่าอเมริกาโนและวางแก้วรับช็อตตรงใต้หัวชงเพื่อให้ครีมาลอยสวยไม่แตก',
      en: 'Use slightly less water than an Americano and pull the shot onto the water to keep crema intact.',
    },
  },
  {
    id: 'red-eye',
    name: { th: 'Red Eye', en: 'Red Eye' },
    category: 'black-coffee',
    origin: { th: 'สหรัฐอเมริกา', en: 'United States' },
    tagline: {
      th: 'กาแฟดริปร้อนเสริมพลังด้วยเอสเปรสโซ 1 ช็อต เอาอยู่ทุกไฟลท์บินข้ามคืน',
      en: 'Hot filter coffee boosted with a single shot of espresso for an extra caffeine kick.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 160,
    baseFlavor: { intensity: 82, sweetness: 15, milkiness: 0, body: 60 },
    layers: [
      {
        ingredientId: 'brewed-coffee',
        ml: 180,
        label: { th: 'กาแฟดริป/ฟิลเตอร์ร้อน', en: 'Hot Filter Coffee' },
      },
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซ 1 ช็อต', en: 'Single Espresso Shot' },
      },
    ],
    baristaTip: {
      th: 'เลือกกาแฟดริปคั่วกลางและเอสเปรสโซโทนถั่วช็อกโกแลต รสจะกลมกลืนไม่ตีกัน',
      en: 'Pair medium-roast drip with a nutty espresso shot so the two extractions blend smoothly.',
    },
  },
  {
    id: 'black-eye',
    name: { th: 'Black Eye', en: 'Black Eye' },
    category: 'black-coffee',
    origin: { th: 'สหรัฐอเมริกา', en: 'United States' },
    tagline: {
      th: 'อัปเกรดจากเรดอายด้วยดับเบิลช็อตเอสเปรสโซบนกาแฟดริป เข้มตาสว่างขั้นสุด',
      en: 'Drip coffee supercharged with a double espresso shot for heavy intensity and alertness.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 225,
    baseFlavor: { intensity: 92, sweetness: 12, milkiness: 0, body: 70 },
    layers: [
      {
        ingredientId: 'brewed-coffee',
        ml: 180,
        label: { th: 'กาแฟดริป/ฟิลเตอร์ร้อน', en: 'Hot Filter Coffee' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (2 ช็อต)', en: 'Double Espresso (2 Shots)' },
      },
    ],
    baristaTip: {
      th: 'เทช็อตเอสเปรสโซลงเป็นขั้นตอนสุดท้ายเพื่อคงกลิ่นคั่วหอมชัดตั้งแต่จิบแรก',
      en: 'Float the double espresso on top last so the roast aromatics greet the first sip.',
    },
  },
  {
    id: 'pour-over',
    name: { th: 'กาแฟดริป', en: 'Pour-Over (Drip)' },
    category: 'black-coffee',
    origin: { th: 'เยอรมนี / ญี่ปุ่น', en: 'Germany / Japan' },
    tagline: {
      th: 'ชงผ่านกระดาษกรองด้วยสายน้ำรินคุมจังหวะ ดึงความใสและกลิ่นดอกไม้ผลไม้ชัดเจน',
      en: 'Hand-poured through paper filter for crystal clarity, delicate aromatics, and tea-like elegance.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 120,
    baseFlavor: { intensity: 52, sweetness: 35, milkiness: 0, body: 35 },
    layers: [
      {
        ingredientId: 'brewed-coffee',
        ml: 220,
        label: { th: 'กาแฟดริปกรองกระดาษ (1:16)', en: 'Paper-Filtered Drip Coffee (1:16)' },
      },
    ],
    baristaTip: {
      th: 'บลูมกาแฟ 30–45 วินาทีด้วยน้ำ 2 เท่าของผงกาแฟ เพื่อไล่ก๊าซ CO2 ก่อนรินวน',
      en: 'Bloom for 30–45 seconds with 2× coffee weight in water to degas before spiral pours.',
    },
  },
  {
    id: 'french-press',
    name: { th: 'French Press', en: 'French Press' },
    category: 'black-coffee',
    origin: { th: 'ฝรั่งเศส / อิตาลี', en: 'France / Italy' },
    tagline: {
      th: 'แช่สกัดเต็มเวลาและกรองด้วยตะแกรงเหล็ก คงน้ำมันกาแฟและบอดี้แน่นนุ่มเต็มปาก',
      en: 'Full immersion steeped and pressed through metal mesh to preserve coffee oils and plush body.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 110,
    baseFlavor: { intensity: 68, sweetness: 30, milkiness: 0, body: 78 },
    layers: [
      {
        ingredientId: 'brewed-coffee',
        ml: 220,
        label: { th: 'กาแฟแช่สกัดกรองตะแกรงเหล็ก', en: 'Metal-Filtered Immersion Coffee' },
      },
    ],
    baristaTip: {
      th: 'หลังแช่ครบ 4 นาที ช้อนฟองหน้าออกแล้วรออีก 2–3 นาทีค่อยกดก้านช้าๆ กาแฟจะใสขึ้นมาก',
      en: 'Skim the crust at 4 minutes and rest 2–3 minutes before plunging gently for a cleaner cup.',
    },
  },
  {
    id: 'cold-brew',
    name: { th: 'Cold Brew', en: 'Cold Brew' },
    category: 'black-coffee',
    origin: { th: 'ญี่ปุ่น (เกียวโต) / สหรัฐอเมริกา', en: 'Japan (Kyoto) / United States' },
    tagline: {
      th: 'สกัดเย็นนาน 12–18 ชั่วโมง ได้กาแฟที่ความเปรี้ยวต่ำ หวานละมุนโทนช็อกโกแลต',
      en: 'Steeped cold for 12–18 hours for ultra-smooth, low-acidity chocolate sweetness.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 165,
    baseFlavor: { intensity: 72, sweetness: 38, milkiness: 0, body: 68 },
    layers: [
      {
        ingredientId: 'ice',
        ml: 90,
        label: { th: 'น้ำแข็งก้อนใหญ่', en: 'Large Ice Cubes' },
      },
      {
        ingredientId: 'cold-brew',
        ml: 180,
        label: { th: 'กาแฟสกัดเย็น (12–18 ชม.)', en: 'Cold Brew Coffee (12–18h)' },
      },
    ],
    baristaTip: {
      th: 'ใช้น้ำแข็งก้อนใหญ่จะละลายช้ากว่า ช่วยคงรสหวานเข้มของโคลด์บรูว์ได้จนหยดสุดท้าย',
      en: 'Serve over large clear ice cubes to slow dilution and protect its syrupy cocoa sweetness.',
    },
  },
  {
    id: 'nitro-cold-brew',
    name: { th: 'Nitro Cold Brew', en: 'Nitro Cold Brew' },
    category: 'black-coffee',
    origin: { th: 'สหรัฐอเมริกา (พอร์ตแลนด์ / ออสติน)', en: 'United States (Portland / Austin)' },
    tagline: {
      th: 'โคลด์บรูว์อัดก๊าซไนโตรเจนกดจากหัวแท็ป ฟองครีมเนียนนุ่มคล้ายเบียร์ดำโดยไม่ใส่นม',
      en: 'Nitrogen-infused cold brew poured on tap with a cascading, creamy stout-like head and zero dairy.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 195,
    baseFlavor: { intensity: 74, sweetness: 48, milkiness: 10, body: 88 },
    layers: [
      {
        ingredientId: 'cold-brew',
        ml: 180,
        label: { th: 'โคลด์บรูว์อัดไนโตรเจน', en: 'Nitrogen-Infused Cold Brew' },
      },
      {
        ingredientId: 'nitro-foam',
        ml: 40,
        label: { th: 'ฟองครีมไนโตรเนียนนุ่ม', en: 'Cascading Nitro Foam Head' },
      },
    ],
    baristaTip: {
      th: 'เสิร์ฟเย็นจัดโดยไม่ต้องใส่น้ำแข็ง เพื่อชมฟองไนโตรไหลย้อนขึ้นและสัมผัสเนื้อครีมเต็มๆ',
      en: 'Serve chilled without ice so the nitrogen cascade builds a dense, velvety micro-head.',
    },
  },

  // 3. Milk Coffee (8)
  {
    id: 'espresso-macchiato',
    name: { th: 'เอสเปรสโซ มัคคิอาโต', en: 'Espresso Macchiato' },
    category: 'milk-coffee',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'เอสเปรสโซช็อตเดี่ยวที่แต้มด้วยฟองนมเนียนๆ เพียงเล็กน้อยเพื่อตัดคมความเข้ม',
      en: 'A single espresso stained with a small spoon of silky foam to soften the sharp edge.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 64,
    baseFlavor: { intensity: 84, sweetness: 32, milkiness: 20, body: 82 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซ 1 ช็อต', en: 'Single Espresso' },
      },
      {
        ingredientId: 'milk-foam',
        ml: 15,
        label: { th: 'ฟองนมแต้มด้านบน', en: 'Dollop of Milk Foam' },
      },
    ],
    baristaTip: {
      th: 'ตักเฉพาะฟองนมเนียนละเอียดหยอดลงกลางครีมา อย่าเทนมเหลวเยอะจนกลายเป็นคอร์ตาโด',
      en: 'Spoon just a dollop of glossy foam onto the center of the crema, keeping liquid milk minimal.',
    },
  },
  {
    id: 'cortado',
    name: { th: 'Cortado', en: 'Cortado' },
    category: 'milk-coffee',
    origin: { th: 'สเปน (แคว้นบาสก์)', en: 'Spain (Basque Country)' },
    tagline: {
      th: 'เอสเปรสโซและนมร้อนอัตราส่วน 1:1 เป๊ะ ตัดความเข้มพอดีคำโดยไม่กลบรสกาแฟ',
      en: 'Equal parts espresso and warm silky milk (1:1), cutting acidity while keeping coffee in front.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 76, sweetness: 45, milkiness: 50, body: 78 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 55,
        label: { th: 'นมสตีมร้อน (1:1)', en: 'Warm Steamed Milk (1:1)' },
      },
      {
        ingredientId: 'microfoam',
        ml: 5,
        label: { th: 'ไมโครโฟมบางมาก', en: 'Thin Microfoam' },
      },
    ],
    baristaTip: {
      th: 'สตีมนมให้อุณหภูมิราว 55–60 °C และเติมอากาศน้อยมาก เพื่อให้ดื่มรวดเดียวได้สบายไม่ลวกปาก',
      en: 'Steam milk gently to 55–60 °C with minimal aeration so it drinks smooth and immediate.',
    },
  },
  {
    id: 'piccolo-latte',
    name: { th: 'Piccolo Latte', en: 'Piccolo Latte' },
    category: 'milk-coffee',
    origin: { th: 'ซิดนีย์, ออสเตรเลีย', en: 'Sydney, Australia' },
    tagline: {
      th: 'ลาเต้แก้วจิ๋วที่ใช้ริสเทรตโตช็อตกับนมสตีมเนียนๆ หวานเข้มชัดกว่าลาเต้ทั่วไป',
      en: 'A petite 100 ml latte built on a ristretto shot for punchy, sweet, silky balance.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 60,
    baseFlavor: { intensity: 72, sweetness: 52, milkiness: 58, body: 76 },
    layers: [
      {
        ingredientId: 'ristretto',
        ml: 20,
        label: { th: 'ริสเทรตโต 1 ช็อต', en: 'Single Ristretto' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 70,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 10,
        label: { th: 'ไมโครโฟมเนียน', en: 'Silky Microfoam' },
      },
    ],
    baristaTip: {
      th: 'ใช้ริสเทรตโตแทนเอสเปรสโซปกติ เพื่อดึงความหวานคาราเมลให้รับกับปริมาณนมที่น้อยลง',
      en: 'Pull a ristretto instead of a full shot so caramel sweetness shines through the small milk volume.',
    },
  },
  {
    id: 'flat-white',
    name: { th: 'Flat White', en: 'Flat White' },
    category: 'milk-coffee',
    origin: { th: 'ออสเตรเลีย / นิวซีแลนด์', en: 'Australia / New Zealand' },
    tagline: {
      th: 'ดับเบิลช็อตกับนมสตีมเนื้อไมโครโฟมบางเฉียบ เข้มข้นและเนียนกริบกว่าลาเต้',
      en: 'Double espresso folded into glossy, ultra-thin microfoam, bolder and silkier than a latte.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 70, sweetness: 48, milkiness: 62, body: 80 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 95,
        label: { th: 'นมสตีมเนียนเงา', en: 'Velvety Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 15,
        label: { th: 'ไมโครโฟมบาง (~0.5 ซม.)', en: 'Thin Microfoam (~0.5 cm)' },
      },
    ],
    baristaTip: {
      th: 'หมุนวนนมให้เงาเหมือนสีทาบ้านแล้วรินให้โฟมหนาไม่เกิน 5 มม.',
      en: 'Texturize milk to a wet-paint sheen and pour with no more than 5 mm of microfoam on top.',
    },
  },
  {
    id: 'cappuccino',
    name: { th: 'คาปูชิโน', en: 'Cappuccino' },
    category: 'milk-coffee',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'สมดุลสามส่วนเท่ากันระหว่างเอสเปรสโซ นมร้อน และฟองนมหนานุ่มละมุน',
      en: 'The classic 1:1:1 harmony of espresso, steamed milk, and a thick, pillowy foam cap.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 64, sweetness: 48, milkiness: 68, body: 74 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (1/3)', en: 'Double Espresso (1/3)' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 60,
        label: { th: 'นมสตีมร้อน (1/3)', en: 'Steamed Milk (1/3)' },
      },
      {
        ingredientId: 'milk-foam',
        ml: 60,
        label: { th: 'ฟองนมหนานุ่ม (1/3)', en: 'Thick Milk Foam (1/3)' },
      },
    ],
    baristaTip: {
      th: 'เติมอากาศตอนสตีมนมนานกว่าลาเต้เล็กน้อย เพื่อให้ได้ฟองนุ่มแน่นหนาประมาณ 1.5–2 ซม.',
      en: 'Stretch the milk slightly longer than for a latte to build a sweet, dense 1.5–2 cm foam crown.',
    },
  },
  {
    id: 'caffe-latte',
    name: { th: 'ลาเต้', en: 'Caffè Latte' },
    category: 'milk-coffee',
    origin: { th: 'อิตาลี / สหรัฐอเมริกา', en: 'Italy / United States' },
    tagline: {
      th: 'กาแฟนมยอดนิยมที่นมสตีมหวานละมุนเป็นพระเอก เคล้ากลิ่นเอสเปรสโซนุ่มนวล',
      en: 'Creamy, milk-forward comfort pairing double espresso with generous steamed milk and light foam.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 48, sweetness: 56, milkiness: 82, body: 70 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 160,
        label: { th: 'นมสตีมร้อนปริมาณมาก', en: 'Generous Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 20,
        label: { th: 'ไมโครโฟมบาง (~1 ซม.)', en: 'Light Microfoam (~1 cm)' },
      },
    ],
    baristaTip: {
      th: 'คุมอุณหภูมินมไม่ให้เกิน 65 °C เพื่อดึงความหวานธรรมชาติของแลคโตสโดยไม่เกิดกลิ่นนมไหม้',
      en: 'Keep steamed milk around 60–65 °C to unlock natural lactose sweetness without scalding.',
    },
  },
  {
    id: 'cafe-au-lait',
    name: { th: 'Café au Lait', en: 'Café au Lait' },
    category: 'milk-coffee',
    origin: { th: 'ฝรั่งเศส', en: 'France' },
    tagline: {
      th: 'กาแฟดริปหรือเฟรนช์เพรสผสานนมร้อนในอัตราส่วน 1:1 อบอุ่นเรียบง่ายสไตล์มื้อเช้าปารีส',
      en: 'Equal parts brewed filter coffee and hot steamed milk, a comforting Parisian morning ritual.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 95,
    baseFlavor: { intensity: 42, sweetness: 46, milkiness: 65, body: 55 },
    layers: [
      {
        ingredientId: 'brewed-coffee',
        ml: 120,
        label: { th: 'กาแฟดริป/เฟรนช์เพรส (1/2)', en: 'Brewed Filter Coffee (1/2)' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 120,
        label: { th: 'นมร้อนสตีม (1/2)', en: 'Hot Steamed Milk (1/2)' },
      },
    ],
    baristaTip: {
      th: 'ชงกาแฟดริปหรือเฟรนช์เพรสให้เข้มกว่าปกติเล็กน้อยราว 1:12 เพื่อไม่ให้นมกลบรสกาแฟ',
      en: 'Brew the filter coffee slightly stronger around 1:12 so it holds its character against equal milk.',
    },
  },
  {
    id: 'breve',
    name: { th: 'Breve', en: 'Breve' },
    category: 'milk-coffee',
    origin: { th: 'สหรัฐอเมริกา', en: 'United States' },
    tagline: {
      th: 'ลาเต้สูตรเข้มข้นพิเศษที่เปลี่ยนนมสดเป็นฮาล์ฟแอนด์ฮาล์ฟ หอมมันนุ่มดุจขนมหวาน',
      en: 'An indulgent American latte steamed with half-and-half for dessert-like velvety richness.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 52, sweetness: 62, milkiness: 92, body: 94 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'half-and-half',
        ml: 120,
        label: { th: 'ฮาล์ฟแอนด์ฮาล์ฟสตีมร้อน', en: 'Steamed Half-and-Half' },
      },
      {
        ingredientId: 'milk-foam',
        ml: 20,
        label: { th: 'ฟองครีมเนียนนุ่ม', en: 'Rich Cream Foam' },
      },
    ],
    baristaTip: {
      th: 'ฮาล์ฟแอนด์ฮาล์ฟมีไขมันสูง จึงสตีมเกิดเสียงเบาและเนียนเร็ว ระวังอย่าสตีมร้อนเกิน 60 °C',
      en: 'High butterfat thickens quickly and steams quietly, so stop near 60 °C to keep texture silky.',
    },
  },

  // 4. Sweet & Syrup (8)
  {
    id: 'caffe-mocha',
    name: { th: 'มอคค่า', en: 'Caffè Mocha' },
    category: 'sweet-syrup',
    origin: { th: 'อิตาลี / สหรัฐอเมริกา (ชื่อจากท่าเรือโมคา)', en: 'Italy / US (named for Mocha, Yemen)' },
    tagline: {
      th: 'เอสเปรสโซผสานซอสช็อกโกแลตเข้มข้นและนมสตีม กลมกล่อมลงตัวระหว่างกาแฟและโกโก้',
      en: 'Espresso melted with rich dark chocolate sauce and steamed milk where coffee meets cocoa.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 133,
    baseFlavor: { intensity: 58, sweetness: 72, milkiness: 72, body: 82 },
    layers: [
      {
        ingredientId: 'chocolate-sauce',
        ml: 25,
        label: { th: 'ซอสช็อกโกแลตเข้มข้น', en: 'Dark Chocolate Sauce' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 135,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 20,
        label: { th: 'ไมโครโฟมเนียน', en: 'Silky Microfoam' },
      },
    ],
    baristaTip: {
      th: 'สกัดเอสเปรสโซร้อนลงบนซอสช็อกโกแลตแล้วคนวนให้ละลายเป็นเนื้อเดียวกันก่อนเทนมสตีม',
      en: 'Pull hot espresso straight onto the chocolate sauce and swirl to emulsify before pouring milk.',
    },
  },
  {
    id: 'white-chocolate-mocha',
    name: { th: 'ไวท์มอคค่า', en: 'White Chocolate Mocha' },
    category: 'sweet-syrup',
    origin: { th: 'สหรัฐอเมริกา', en: 'United States' },
    tagline: {
      th: 'ซอสไวท์ช็อกโกแลตหอมเนยโกโก้ละลายกับเอสเปรสโซและนมร้อน ท็อปด้วยวิปครีมฟูนุ่ม',
      en: 'Sweet cocoa-butter white chocolate melted with espresso and steamed milk, crowned with whipped cream.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 46, sweetness: 86, milkiness: 84, body: 86 },
    layers: [
      {
        ingredientId: 'white-chocolate-sauce',
        ml: 25,
        label: { th: 'ซอสไวท์ช็อกโกแลต', en: 'White Chocolate Sauce' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 125,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'whipped-cream',
        ml: 30,
        label: { th: 'วิปครีมท็อปปิ้ง', en: 'Whipped Cream' },
      },
    ],
    baristaTip: {
      th: 'ใช้เอสเปรสโซคั่วกลางเข้มเพื่อบาลานซ์ความหวานมันของไวท์ช็อกโกแลตไม่ให้เลี่ยน',
      en: 'Choose a medium-dark espresso roast so its toasted bite balances the sweet cocoa butter.',
    },
  },
  {
    id: 'caramel-macchiato',
    name: { th: 'คาราเมล มัคคิอาโต', en: 'Caramel Macchiato' },
    category: 'sweet-syrup',
    origin: { th: 'ซีแอตเทิล, สหรัฐอเมริกา', en: 'Seattle, United States' },
    tagline: {
      th: 'นมสตีมกลิ่นวานิลลาที่แต้มด้วยเอสเปรสโซรินผ่านฟองนมและราดซอสคาราเมลหอมฉ่ำ',
      en: 'Vanilla steamed milk marked with espresso poured through the foam and finished with caramel drizzle.',
    },
    vessel: 'tall-latte-glass',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 54, sweetness: 78, milkiness: 76, body: 74 },
    layers: [
      {
        ingredientId: 'vanilla-syrup',
        ml: 15,
        label: { th: 'ไซรัปวานิลลา (รองก้น)', en: 'Vanilla Syrup (base)' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 150,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'milk-foam',
        ml: 30,
        label: { th: 'ฟองนม', en: 'Milk Foam' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'เอสเปรสโซรินผ่านฟองนม', en: 'Espresso (poured through foam)' },
      },
      {
        ingredientId: 'caramel-drizzle',
        ml: 10,
        label: { th: 'ซอสคาราเมลราดหน้า', en: 'Caramel Drizzle' },
      },
    ],
    baristaTip: {
      th: 'รินเอสเปรสโซช้าๆ ผ่านกลางฟองนมเป็นขั้นตอนเกือบสุดท้ายเพื่อให้เกิดชั้นแยกสีและจุดแต้มชัดเจน',
      en: 'Pour espresso slowly through the foam center just before drizzling caramel for a crisp mark.',
    },
  },
  {
    id: 'vanilla-latte',
    name: { th: 'วานิลลา ลาเต้', en: 'Vanilla Latte' },
    category: 'sweet-syrup',
    origin: { th: 'สหรัฐอเมริกา', en: 'United States' },
    tagline: {
      th: 'ลาเต้นมเนียนหอมกลิ่นฝักวานิลลาละมุน ดื่มง่ายและกลมกล่อมทุกช่วงเวลา',
      en: 'Classic silky latte gently sweetened with aromatic vanilla syrup.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 45, sweetness: 70, milkiness: 80, body: 70 },
    layers: [
      {
        ingredientId: 'vanilla-syrup',
        ml: 15,
        label: { th: 'ไซรัปวานิลลา', en: 'Vanilla Syrup' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 150,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 20,
        label: { th: 'ไมโครโฟมเนียน', en: 'Silky Microfoam' },
      },
    ],
    baristaTip: {
      th: 'ใส่ไซรัปลงก้นแก้วก่อนสกัดเอสเปรสโซ ความร้อนของช็อตจะช่วยปลุกกลิ่นวานิลลาให้หอมฟุ้งขึ้น',
      en: 'Dose vanilla syrup at the bottom before pulling the shot so heat blooms the aromatics.',
    },
  },
  {
    id: 'hazelnut-latte',
    name: { th: 'เฮเซลนัท ลาเต้', en: 'Hazelnut Latte' },
    category: 'sweet-syrup',
    origin: { th: 'อิตาลี / สหรัฐอเมริกา', en: 'Italy / United States' },
    tagline: {
      th: 'ลาเต้หอมกลิ่นถั่วเฮเซลนัทคั่วอบอุ่น เสริมมิติความมันและหวานนัวให้ช็อตเอสเปรสโซ',
      en: 'Steamed milk and espresso elevated with toasted hazelnut syrup for a warm, nutty finish.',
    },
    vessel: 'ceramic-mug',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 48, sweetness: 68, milkiness: 78, body: 72 },
    layers: [
      {
        ingredientId: 'hazelnut-syrup',
        ml: 15,
        label: { th: 'ไซรัปเฮเซลนัท', en: 'Hazelnut Syrup' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 150,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 20,
        label: { th: 'ไมโครโฟมเนียน', en: 'Silky Microfoam' },
      },
    ],
    baristaTip: {
      th: 'เมล็ดกาแฟโทนช็อกโกแลตหรือถั่วอย่างบราซิลหรือโคลอมเบีย เข้าคู่กับไซรัปเฮเซลนัทได้ลงตัวที่สุด',
      en: 'Nutty chocolate-forward beans like Brazil or Colombia amplify toasted hazelnut syrup naturally.',
    },
  },
  {
    id: 'dirty-coffee',
    name: { th: 'Dirty Coffee', en: 'Dirty Coffee' },
    category: 'sweet-syrup',
    origin: { th: 'โตเกียว, ญี่ปุ่น', en: 'Tokyo, Japan' },
    tagline: {
      th: 'ริสเทรตโตช็อตร้อนสกัดตรงลงบนผิวนมเย็นจัดไร้ก้อนน้ำแข็ง สัมผัสสองอุณหภูมิในจิบเดียว',
      en: 'Hot double ristretto pulled directly onto ice-cold milk with zero ice for hot-cold contrast.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 120,
    baseFlavor: { intensity: 78, sweetness: 58, milkiness: 74, body: 88 },
    layers: [
      {
        ingredientId: 'cold-milk',
        ml: 120,
        label: { th: 'นมเย็นจัด (ไม่ใส่น้ำแข็ง)', en: 'Chilled Milk (No Ice)' },
        layerNote: {
          th: 'Dirty Coffee ไม่ใส่น้ำแข็ง แต่ใช้นมแช่เย็นจัด 2–4 °C รองก้นแก้วแทน',
          en: 'Dirty Coffee skips ice, using ultra-chilled milk at 2–4 °C as the base.',
        },
      },
      {
        ingredientId: 'ristretto',
        ml: 40,
        label: { th: 'ดับเบิลริสเทรตโตสกัดทับด้านบน', en: 'Double Ristretto (pulled on top)' },
        layerNote: {
          th: 'Ristretto ร้อนเข้มจะค่อยๆ ไหลซึมลงชั้นนมเย็น เกิดความต่างสองอุณหภูมิในจิบเดียว',
          en: 'Hot syrupy ristretto cascades slowly through cold milk for hot-cold contrast.',
        },
      },
    ],
    baristaTip: {
      th: 'แช่แก้วและนมให้เย็นจัด 2–4 °C แล้วสกัดริสเทรตโตให้หัวชงชิดผิวนม ห้ามคนแล้วยกดื่มทันที',
      en: 'Chill glass and milk to 2–4 °C, pull ristretto close to the milk surface, and sip without stirring.',
    },
  },
  {
    id: 'spanish-latte',
    name: { th: 'Spanish Latte', en: 'Spanish Latte' },
    category: 'sweet-syrup',
    origin: { th: 'สเปน / ตะวันออกกลาง', en: 'Spain / Middle East' },
    tagline: {
      th: 'ลาเต้สูตรครีมมี่เข้มข้นที่เติมนมข้นหวานลงก้นแก้ว หวานมันนวลกว่าลาเต้ทั่วไป',
      en: 'A velvety, gently caramelized latte sweetened with condensed milk and steamed fresh milk.',
    },
    vessel: 'cappuccino-cup',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 56, sweetness: 78, milkiness: 84, body: 86 },
    layers: [
      {
        ingredientId: 'condensed-milk',
        ml: 25,
        label: { th: 'นมข้นหวาน', en: 'Sweetened Condensed Milk' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ', en: 'Double Espresso' },
      },
      {
        ingredientId: 'steamed-milk',
        ml: 120,
        label: { th: 'นมสตีมร้อน', en: 'Steamed Milk' },
      },
      {
        ingredientId: 'microfoam',
        ml: 15,
        label: { th: 'ไมโครโฟมเนียน', en: 'Silky Microfoam' },
      },
    ],
    baristaTip: {
      th: 'คนนมข้นหวานกับช็อตเอสเปรสโซร้อนให้ละลายเนียนก่อนรินนมสตีม เพื่อให้ทุกจิบหวานพอดีเท่ากัน',
      en: 'Dissolve condensed milk thoroughly into hot espresso before pouring steamed milk for even sweetness.',
    },
  },
  {
    id: 'affogato',
    name: { th: 'Affogato', en: 'Affogato' },
    category: 'sweet-syrup',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'เจลาโต้วานิลลาเย็นจัดจมอยู่ในช็อตเอสเปรสโซร้อน กึ่งเครื่องดื่มกึ่งของหวานอิตาเลียน',
      en: 'Cold vanilla gelato drowned in a hot shot of espresso as a classic Italian coffee dessert.',
    },
    vessel: 'dessert-glass',
    isIced: true,
    caffeineMg: 64,
    baseFlavor: { intensity: 66, sweetness: 82, milkiness: 76, body: 90 },
    layers: [
      {
        ingredientId: 'vanilla-gelato',
        ml: 80,
        label: { th: 'เจลาโต้วานิลลา 1 สกู๊ป', en: '1 Scoop Vanilla Gelato' },
      },
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซร้อนราดทับ', en: 'Hot Espresso (poured over)' },
      },
    ],
    baristaTip: {
      th: 'แช่แก้วให้เย็นก่อนตักเจลาโต้ และเสิร์ฟเอสเปรสโซแยกแก้วให้ราดเองตอนจะทานเพื่อไม่ให้ละลายเร็ว',
      en: 'Pre-chill the glass and pour hot espresso at the table so the gelato stays firm with molten edges.',
    },
  },

  // 5. Iced & Cold Specialties (4)
  {
    id: 'iced-americano',
    name: { th: 'อเมริกาโนเย็น', en: 'Iced Americano' },
    category: 'iced-cold',
    origin: { th: 'เกาหลีใต้ / ทั่วโลก', en: 'South Korea / Global' },
    tagline: {
      th: 'น้ำเย็นและน้ำแข็งราดทับด้วยดับเบิลเอสเปรสโซ สดชื่นคลีนและตื่นเต็มตา',
      en: 'Chilled water and ice crowned with double espresso for a crisp, clean refresh.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 128,
    baseFlavor: { intensity: 66, sweetness: 18, milkiness: 0, body: 40 },
    layers: [
      {
        ingredientId: 'ice',
        ml: 90,
        label: { th: 'น้ำแข็ง', en: 'Ice Cubes' },
      },
      {
        ingredientId: 'cold-water',
        ml: 120,
        label: { th: 'น้ำเย็นจัด', en: 'Cold Water' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (รินทับ)', en: 'Double Espresso (floated)' },
      },
    ],
    baristaTip: {
      th: 'ใส่น้ำเย็นก่อนแล้วค่อยรินช็อตเอสเปรสโซลงบนน้ำแข็งด้านบน จะไม่ช็อกความร้อนและได้เลเยอร์สวย',
      en: 'Pour cold water first, then float espresso over ice to prevent thermal shock and create crisp layers.',
    },
  },
  {
    id: 'iced-latte',
    name: { th: 'ลาเต้เย็น', en: 'Iced Latte' },
    category: 'iced-cold',
    origin: { th: 'สหรัฐอเมริกา / ทั่วโลก', en: 'United States / Global' },
    tagline: {
      th: 'นมสดเย็นบนน้ำแข็งท็อปด้วยช็อตเอสเปรสโซ แยกชั้นสวยงาม หอมมันสดชื่น',
      en: 'Cold milk over ice topped with espresso for clean contrast and smooth creaminess.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 128,
    baseFlavor: { intensity: 50, sweetness: 52, milkiness: 80, body: 64 },
    layers: [
      {
        ingredientId: 'ice',
        ml: 90,
        label: { th: 'น้ำแข็ง', en: 'Ice Cubes' },
      },
      {
        ingredientId: 'cold-milk',
        ml: 150,
        label: { th: 'นมสดเย็น', en: 'Cold Fresh Milk' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซ (รินทับ)', en: 'Double Espresso (floated)' },
      },
    ],
    baristaTip: {
      th: 'รินช็อตเอสเปรสโซลงบนก้อนน้ำแข็งที่โผล่พ้นนม จะช่วยชะลอแรงตกและแยกชั้นกาแฟกับนมได้คมกริบ',
      en: 'Pour espresso gently onto an ice cube sitting above the milk line to keep the two-tone split sharp.',
    },
  },
  {
    id: 'espresso-tonic',
    name: { th: 'เอสเปรสโซ โทนิค', en: 'Espresso Tonic' },
    category: 'iced-cold',
    origin: { th: 'เฮลซิงบอร์ก, สวีเดน', en: 'Helsingborg, Sweden' },
    tagline: {
      th: 'ความซ่าขมสดชื่นของโทนิคผสานเอสเปรสโซคั่วอ่อนโทนผลไม้ แยกชั้นสองสีราวค็อกเทล',
      en: 'Sparkling quinine tonic layered beneath bright light-roast espresso like a botanical mocktail.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 64,
    baseFlavor: { intensity: 62, sweetness: 48, milkiness: 0, body: 35 },
    layers: [
      {
        ingredientId: 'ice',
        ml: 90,
        label: { th: 'น้ำแข็งก้อนใส', en: 'Clear Ice Cubes' },
      },
      {
        ingredientId: 'tonic-water',
        ml: 120,
        label: { th: 'โทนิควอเตอร์แช่เย็นจัด', en: 'Chilled Tonic Water' },
      },
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซคั่วอ่อน (รินช้าๆ)', en: 'Light-Roast Espresso (floated)' },
      },
    ],
    baristaTip: {
      th: 'รินเอสเปรสโซลงบนก้อนน้ำแข็งอย่างเบามือเพื่อไม่ให้โทนิคฟู่ล้นแก้ว และบีบเปลือกส้มเพิ่มความหอม',
      en: 'Pour espresso slowly onto ice so carbonation stays calm, and express a twist of citrus peel on top.',
    },
  },
  {
    id: 'caffe-shakerato',
    name: { th: 'Caffè Shakerato', en: 'Caffè Shakerato' },
    category: 'iced-cold',
    origin: { th: 'อิตาลี', en: 'Italy' },
    tagline: {
      th: 'เอสเปรสโซและน้ำเชื่อมเขย่าแรงกับน้ำแข็งแล้วกรองเสิร์ฟในแก้วก้าน ได้ฟองครีมาเนียนหนาไร้ก้อนน้ำแข็ง',
      en: 'Espresso and syrup hard-shaken with ice and strained into a chilled coupe with thick crema foam.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 128,
    baseFlavor: { intensity: 76, sweetness: 56, milkiness: 0, body: 72 },
    layers: [
      {
        ingredientId: 'sugar-syrup',
        ml: 15,
        label: { th: 'น้ำเชื่อม (เขย่าผสาน)', en: 'Simple Syrup (shaken in)' },
      },
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซเย็น', en: 'Chilled Double Espresso' },
      },
      {
        ingredientId: 'espresso-foam',
        ml: 25,
        label: { th: 'ฟองครีมาเชคหนานุ่ม', en: 'Thick Shaken Crema Foam' },
      },
    ],
    baristaTip: {
      th: 'เขย่าแรงและเร็ว 10–12 วินาทีด้วยน้ำแข็งก้อนใหญ่ แล้วกรองสองชั้นลงแก้วมาร์ตินีแช่เย็นจัด',
      en: 'Hard-shake with large ice cubes for 10–12 seconds, then fine-strain into a chilled cocktail glass.',
    },
  },

  // 6. World Specialties (7)
  {
    id: 'ca-phe-sua-da',
    name: { th: 'กาแฟเวียดนามเย็น', en: 'Vietnamese Cà Phê Sữa Đá' },
    category: 'world-specialties',
    origin: { th: 'เวียดนาม', en: 'Vietnam' },
    tagline: {
      th: 'กาแฟโรบัสต้าคั่วเข้มดริปผ่านถ้วยฟิน หยดลงบนนมข้นหวานและน้ำแข็ง เข้มข้นหวานมันสะใจ',
      en: 'Dark-roast Robusta slow-dripped through a metal Phin over sweetened condensed milk and ice.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 110,
    baseFlavor: { intensity: 88, sweetness: 82, milkiness: 55, body: 84 },
    layers: [
      {
        ingredientId: 'condensed-milk',
        ml: 30,
        label: { th: 'นมข้นหวาน (รองก้น)', en: 'Sweetened Condensed Milk' },
      },
      {
        ingredientId: 'ice',
        ml: 90,
        label: { th: 'น้ำแข็ง', en: 'Ice Cubes' },
      },
      {
        ingredientId: 'phin-coffee',
        ml: 60,
        label: { th: 'กาแฟโรบัสต้าดริปฟิน', en: 'Phin-Dripped Robusta' },
      },
    ],
    baristaTip: {
      th: 'ดริปผ่านถ้วยฟินให้ใช้เวลา 4–5 นาทีต่อแก้ว แล้วคนนมข้นหวานด้านล่างให้เข้ากันก่อนดื่ม',
      en: 'Target a slow 4–5 minute Phin drip, then stir the dense condensed milk thoroughly before sipping.',
    },
  },
  {
    id: 'turkish-coffee',
    name: { th: 'กาแฟตุรกี', en: 'Turkish Coffee (Türk Kahvesi)' },
    category: 'world-specialties',
    origin: { th: 'ตุรกี', en: 'Turkey' },
    tagline: {
      th: 'ผงกาแฟบดละเอียดดุจแป้งต้มในหม้อเซซเวโดยไม่กรอง ได้บอดี้หนาและฟองเคอปุกหอมกรุ่น',
      en: 'Powder-fine coffee simmered unfiltered in a copper cezve, served with fine sediment and köpük foam.',
    },
    vessel: 'turkish-cup',
    isIced: false,
    caffeineMg: 65,
    baseFlavor: { intensity: 94, sweetness: 30, milkiness: 0, body: 98 },
    layers: [
      {
        ingredientId: 'coffee-grounds',
        ml: 10,
        label: { th: 'กากกาแฟบดละเอียด (นอนก้น)', en: 'Fine Coffee Sediment' },
      },
      {
        ingredientId: 'turkish-coffee',
        ml: 50,
        label: { th: 'น้ำกาแฟตุรกีไม่กรอง', en: 'Unfiltered Turkish Decoction' },
      },
      {
        ingredientId: 'turkish-foam',
        ml: 10,
        label: { th: 'ฟองเคอปุก (Köpük)', en: 'Köpük Foam' },
      },
    ],
    baristaTip: {
      th: 'ต้มไฟอ่อนห้ามให้เดือดพล่าน ยกขึ้นทันทีที่ฟองฟู และรอ 1 นาทีหลังเสิร์ฟให้กากนอนก้นก่อนจิบ',
      en: 'Simmer low without boiling, lift just as foam crests, and rest 1 minute so grounds settle.',
    },
  },
  {
    id: 'irish-coffee',
    name: { th: 'ไอริช คอฟฟี่', en: 'Irish Coffee' },
    category: 'world-specialties',
    origin: { th: 'ฟอยน์ส, ไอร์แลนด์', en: 'Foynes, Ireland' },
    tagline: {
      th: 'กาแฟดำร้อนผสมไอริชวิสกี้และน้ำตาลทรายแดง ปิดหน้าด้วยครีมเย็นตีเบาๆ จิบผ่านชั้นครีม',
      en: 'Hot brewed coffee, Irish whiskey, and brown sugar topped with a cool float of lightly whipped cream.',
    },
    vessel: 'tall-latte-glass',
    isIced: false,
    caffeineMg: 95,
    baseFlavor: { intensity: 74, sweetness: 64, milkiness: 35, body: 78 },
    layers: [
      {
        ingredientId: 'brown-sugar',
        ml: 10,
        label: { th: 'น้ำตาลทรายแดง', en: 'Brown Sugar' },
      },
      {
        ingredientId: 'brewed-coffee',
        ml: 120,
        label: { th: 'กาแฟดริปร้อน', en: 'Hot Brewed Coffee' },
      },
      {
        ingredientId: 'irish-whiskey',
        ml: 40,
        label: { th: 'ไอริชวิสกี้', en: 'Irish Whiskey' },
      },
      {
        ingredientId: 'heavy-cream',
        ml: 35,
        label: { th: 'ครีมเย็นลอยหน้า', en: 'Lightly Whipped Cold Cream' },
      },
    ],
    baristaTip: {
      th: 'รินครีมเย็นผ่านหลังช้อนให้ลอยเป็นชั้นสวย ห้ามคน แล้วจิบกาแฟร้อนผ่านความเย็นของครีม',
      en: 'Float chilled cream gently over the back of a spoon without stirring, sipping warm coffee through it.',
    },
  },
  {
    id: 'vienna-einspanner',
    name: { th: 'Vienna Einspänner', en: 'Vienna Einspänner' },
    category: 'world-specialties',
    origin: { th: 'เวียนนา, ออสเตรีย', en: 'Vienna, Austria' },
    tagline: {
      th: 'เอสเปรสโซเข้มข้นปิดหน้าด้วยวิปครีมเย็นหนาๆ สูตรดั้งเดิมของเวียนนาที่ช่วยเก็บความร้อน',
      en: 'Strong double espresso insulated under a thick crown of cold whipped cream.',
    },
    vessel: 'tall-latte-glass',
    isIced: false,
    caffeineMg: 128,
    baseFlavor: { intensity: 78, sweetness: 52, milkiness: 48, body: 84 },
    layers: [
      {
        ingredientId: 'espresso',
        ml: 60,
        label: { th: 'ดับเบิลเอสเปรสโซเข้มข้น', en: 'Strong Double Espresso' },
      },
      {
        ingredientId: 'whipped-cream',
        ml: 55,
        label: { th: 'วิปครีมเย็นพูนแก้ว', en: 'Thick Cold Whipped Cream' },
      },
    ],
    baristaTip: {
      th: 'ใช้วิปครีมสดไม่หวานจัดบีบปิดหน้าให้สนิทเพื่อกักความร้อน และดื่มผ่านชั้นครีมโดยไม่ใช้หลอด',
      en: 'Seal the surface with lightly sweetened whipped cream to trap heat and sip straight through.',
    },
  },
  {
    id: 'turin-bicerin',
    name: { th: 'Turin Bicerin', en: 'Turin Bicerin' },
    category: 'world-specialties',
    origin: { th: 'ตูริน, อิตาลี', en: 'Turin, Italy' },
    tagline: {
      th: 'สามชั้นแห่งความหรูหรา ช็อกโกแลตร้อนเข้มข้น เอสเปรสโซ และครีมเย็นลอยหน้า เสิร์ฟแบบไม่คน',
      en: 'Turin’s three-layer classic: thick drinking chocolate, hot espresso, and cool cream served unmixed.',
    },
    vessel: 'tall-latte-glass',
    isIced: false,
    caffeineMg: 74,
    baseFlavor: { intensity: 72, sweetness: 76, milkiness: 55, body: 92 },
    layers: [
      {
        ingredientId: 'hot-chocolate',
        ml: 50,
        label: { th: 'ช็อกโกแลตร้อนเข้มข้น (ชั้นล่าง)', en: 'Thick Drinking Chocolate (bottom)' },
      },
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซ (ชั้นกลาง)', en: 'Espresso (middle)' },
      },
      {
        ingredientId: 'heavy-cream',
        ml: 40,
        label: { th: 'ครีมเย็นลอยหน้า (ชั้นบน)', en: 'Cold Cream Float (top)' },
      },
    ],
    baristaTip: {
      th: 'รินแต่ละชั้นช้าๆ ตามความหนาแน่นและห้ามคน เพื่อให้ลิ้นรับรสครีมเย็น เอสเปรสโซ และช็อกโกแลตทีละชั้น',
      en: 'Layer gently by density without stirring so cold cream, hot espresso, and thick cocoa meet on the palate.',
    },
  },
  {
    id: 'cafe-bombon',
    name: { th: 'Café Bombón', en: 'Café Bombón' },
    category: 'world-specialties',
    origin: { th: 'บาเลนเซีย, สเปน', en: 'Valencia, Spain' },
    tagline: {
      th: 'เอสเปรสโซและนมข้นหวานอัตราส่วน 1:1 แยกชั้นขาว-ดำตัดกันคมชัดในแก้วใส',
      en: 'Equal parts espresso and sweetened condensed milk layered sharply in a clear glass.',
    },
    vessel: 'shot-glass',
    isIced: false,
    caffeineMg: 64,
    baseFlavor: { intensity: 80, sweetness: 92, milkiness: 52, body: 94 },
    layers: [
      {
        ingredientId: 'condensed-milk',
        ml: 30,
        label: { th: 'นมข้นหวาน (1/2)', en: 'Condensed Milk (1/2)' },
      },
      {
        ingredientId: 'espresso',
        ml: 30,
        label: { th: 'เอสเปรสโซ (1/2)', en: 'Espresso (1/2)' },
      },
    ],
    baristaTip: {
      th: 'ใส่นมข้นหวานก่อนแล้วสกัดเอสเปรสโซเบาๆ ทับด้านบนเพื่อโชว์สองชั้นตัดกัน ก่อนคนให้เข้ากันเมื่อดื่ม',
      en: 'Pour condensed milk first and pull espresso slowly on top for crisp visual contrast before stirring.',
    },
  },
  {
    id: 'thai-oliang',
    name: { th: 'โอเลี้ยง', en: 'Thai Oliang' },
    category: 'world-specialties',
    origin: { th: 'ไทย (สภากาแฟโบราณ)', en: 'Thailand' },
    tagline: {
      th: 'กาแฟโบราณคั่วผสมธัญพืชชงผ่านถุงกรองผ้า หวานหอมกลิ่นคั่วคาราเมลบนน้ำแข็งเย็นฉ่ำ',
      en: 'Traditional Thai sock-brewed coffee roasted with grains for caramelized aroma over ice.',
    },
    vessel: 'tall-latte-glass',
    isIced: true,
    caffeineMg: 75,
    baseFlavor: { intensity: 74, sweetness: 78, milkiness: 0, body: 66 },
    layers: [
      {
        ingredientId: 'sugar-syrup',
        ml: 25,
        label: { th: 'น้ำเชื่อมน้ำตาลทรายแดง', en: 'Brown Sugar Syrup' },
      },
      {
        ingredientId: 'ice',
        ml: 120,
        label: { th: 'น้ำแข็งบด/หลอด', en: 'Crushed / Tube Ice' },
      },
      {
        ingredientId: 'oliang-coffee',
        ml: 100,
        label: { th: 'กาแฟโอเลี้ยงชงถุงกรอง', en: 'Sock-Brewed Oliang' },
      },
    ],
    baristaTip: {
      th: 'ชงผ่านถุงกรองผ้าสลับเทไปมา 2–3 รอบเพื่อดึงความหอมคั่วเข้ม แล้วเทลงแก้วน้ำแข็งเต็มพูน',
      en: 'Pull the brew back and forth through the cloth sock 2–3 times for deep aroma before pouring over ice.',
    },
  },
];

export const DRINK_BY_ID: Record<string, DrinkRecipe> = Object.fromEntries(
  DRINKS_CATALOG.map((drink) => [drink.id, drink])
);
