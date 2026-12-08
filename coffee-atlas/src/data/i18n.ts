import type { BilingualText, DrinkCategoryId, IngredientGroup, Locale } from './schema';

export type I18nKey =
  | 'app.title'
  | 'app.lang.toggle'
  | 'nav.menu'
  | 'nav.guided'
  | 'nav.free'
  | 'nav.soundOn'
  | 'nav.soundOff'
  | 'counter.holdToPour'
  | 'counter.tapToAdd'
  | 'counter.stepComplete'
  | 'counter.readyToServe'
  | 'counter.serve'
  | 'counter.reset'
  | 'counter.undo'
  | 'counter.flip'
  | 'counter.brewAgain'
  | 'counter.nextDrink'
  | 'counter.prevDrink'
  | 'counter.freeEmpty'
  | 'counter.freeMatch'
  | 'counter.freeCustom'
  | 'counter.targetLabel'
  | 'counter.stepProgress'
  | 'counter.cupFull'
  | 'counter.ratio'
  | 'counter.volumeLabel'
  | 'counter.caffeineLabel'
  | 'counter.accuracy'
  | 'counter.stackTitle'
  | 'counter.receiptTitle'
  | 'counter.freeSearchPlaceholder'
  | 'counter.allGroups'
  | 'counter.intensity'
  | 'counter.acidity'
  | 'counter.kbHint'
  | 'counter.selectFirst'
  | 'custom.myRecipes'
  | 'custom.namePlaceholder'
  | 'custom.saveBtn'
  | 'custom.saved'
  | 'custom.empty'
  | 'custom.delete'
  | 'serve.accuracy'
  | 'serve.stars3'
  | 'serve.stars2'
  | 'serve.stars1'
  | 'serve.volume'
  | 'serve.caffeine'
  | 'bean.hopperLabel'
  | 'bean.species'
  | 'bean.process'
  | 'bean.roast'
  | 'bean.sensory'
  | 'bean.notes'
  | 'bean.close'
  | 'axis.acidity'
  | 'axis.sweetness'
  | 'axis.body'
  | 'axis.bitterness'
  | 'menu.title'
  | 'menu.search.placeholder'
  | 'menu.search.clear'
  | 'menu.count'
  | 'menu.empty'
  | 'menu.close';

const DICTIONARY: Record<I18nKey, BilingualText> = {
  'app.title': { th: 'Coffee Atlas', en: 'Coffee Atlas' },
  'app.lang.toggle': { th: 'สลับภาษาเป็นอังกฤษ', en: 'Switch language to Thai' },
  'nav.menu': { th: 'เมนู 40 ชนิด', en: 'Menu (40)' },
  'nav.guided': { th: 'ชงตามสูตร', en: 'Guided' },
  'nav.free': { th: 'ชงอิสระ', en: 'Free Pour' },
  'nav.soundOn': { th: 'เปิดเสียงประกอบ', en: 'Sound on' },
  'nav.soundOff': { th: 'ปิดเสียงประกอบ', en: 'Sound muted' },

  'counter.holdToPour': { th: 'กดค้างเพื่อเท', en: 'Hold to pour' },
  'counter.tapToAdd': { th: 'แตะเพื่อใส่', en: 'Tap to add' },
  'counter.stepComplete': { th: 'ครบชั้นนี้แล้ว', en: 'Layer ready' },
  'counter.readyToServe': { th: 'พร้อมเสิร์ฟ', en: 'Ready to serve' },
  'counter.serve': { th: 'เสิร์ฟแก้วนี้', en: 'Serve' },
  'counter.reset': { th: 'ล้างแก้ว', en: 'Reset' },
  'counter.undo': { th: 'ย้อนกลับ', en: 'Undo' },
  'counter.flip': { th: 'สลับลำดับ', en: 'Flip' },
  'counter.brewAgain': { th: 'ชงอีกครั้ง', en: 'Brew Again' },
  'counter.nextDrink': { th: 'เมนูถัดไป', en: 'Next Drink' },
  'counter.prevDrink': { th: 'เมนูก่อนหน้า', en: 'Previous drink' },
  'counter.freeEmpty': { th: 'กดค้างที่ของเหลวหรือแตะท็อปปิ้งด้านล่าง เพื่อเริ่มชงในแบบของคุณ', en: 'Hold a liquid or tap an extra below to craft your drink.' },
  'counter.freeMatch': { th: 'ตรงกับเมนู', en: 'Matched' },
  'counter.freeCustom': { th: 'สูตรเฉพาะของคุณ', en: 'Custom Mix' },
  'counter.targetLabel': { th: 'ขีดเป้าหมาย', en: 'Target' },
  'counter.stepProgress': { th: 'ขั้นตอน', en: 'Step' },
  'counter.cupFull': { th: 'เต็มแก้วแล้ว ล้างแก้วเพื่อชงใหม่', en: 'Cup full — Reset to brew again' },
  'counter.ratio': { th: 'สัดส่วน', en: 'Ratio' },
  'counter.volumeLabel': { th: 'ปริมาณ', en: 'Volume' },
  'counter.caffeineLabel': { th: 'คาเฟอีน', en: 'Caffeine' },
  'counter.accuracy': { th: 'แม่นยำ', en: 'Accuracy' },
  'counter.stackTitle': { th: 'Stack ที่ชง', en: 'Brew Stack' },
  'counter.receiptTitle': { th: 'ใบสูตรบาร์', en: 'Bar Receipt' },
  'counter.freeSearchPlaceholder': { th: 'ค้นหาส่วนผสม...', en: 'Search ingredient...' },
  'counter.allGroups': { th: 'ทั้งหมด', en: 'All' },
  'counter.intensity': { th: 'ความเข้ม', en: 'Intensity' },
  'counter.acidity': { th: 'ความเปรี้ยว', en: 'Acidity' },
  'counter.kbHint': {
    th: '1–9 เลือก · Space ค้างริน · Enter เสิร์ฟ · Esc ล้างแก้ว',
    en: '1–9 Select · Hold Space Pour · Enter Serve · Esc Reset',
  },
  'counter.selectFirst': { th: 'กดเพื่อเลือก', en: 'Tap to select' },
  'custom.myRecipes': { th: 'สูตรของฉัน', en: 'My Recipes' },
  'custom.namePlaceholder': { th: 'ตั้งชื่อสูตรของคุณ...', en: 'Name your recipe...' },
  'custom.saveBtn': { th: 'บันทึกสูตรของฉัน', en: 'Save Recipe' },
  'custom.saved': { th: 'บันทึกแล้ว', en: 'Saved' },
  'custom.empty': {
    th: 'ยังไม่มีสูตรที่บันทึกไว้ ลองชงในหน้าชงอิสระแล้วกดเสิร์ฟเพื่อบันทึก',
    en: 'No saved recipes yet. Brew in Free Pour and serve to save.',
  },
  'custom.delete': { th: 'ลบสูตร', en: 'Delete recipe' },

  'serve.accuracy': { th: 'ความแม่นยำ', en: 'Accuracy' },
  'serve.stars3': { th: 'เป๊ะระดับบาริสต้า', en: 'Barista Precision' },
  'serve.stars2': { th: 'บาลานซ์กำลังดี', en: 'Great Balance' },
  'serve.stars1': { th: 'รสชาติเข้มสไตล์คุณ', en: 'Boldly Yours' },
  'serve.volume': { th: 'ปริมาณต่อแก้ว', en: 'Volume' },
  'serve.caffeine': { th: 'คาเฟอีน', en: 'Caffeine' },

  'bean.hopperLabel': { th: 'โถเมล็ดกาแฟ', en: 'Bean Hopper' },
  'bean.species': { th: 'สายพันธุ์', en: 'Species' },
  'bean.process': { th: 'Process', en: 'Process' },
  'bean.roast': { th: 'ระดับการคั่ว', en: 'Roast Level' },
  'bean.sensory': { th: 'รสชาติและเนื้อสัมผัส', en: 'Sensory Profile' },
  'bean.notes': { th: 'โทนกลิ่นรส', en: 'Tasting Notes' },
  'bean.close': { th: 'ปิดหน้าต่างเมล็ดกาแฟ', en: 'Close bean selector' },

  'axis.acidity': { th: 'ความเปรี้ยว', en: 'Acidity' },
  'axis.sweetness': { th: 'ความหวาน', en: 'Sweetness' },
  'axis.body': { th: 'Body', en: 'Body' },
  'axis.bitterness': { th: 'ความขมคั่ว', en: 'Bitterness' },

  'menu.title': { th: 'เมนูกาแฟทั่วโลก', en: 'Global Coffee Menu' },
  'menu.search.placeholder': { th: 'ค้นหาชื่อเมนู ต้นกำเนิด หรือส่วนผสม...', en: 'Search drinks, origin, or ingredients...' },
  'menu.search.clear': { th: 'ล้างคำค้นหา', en: 'Clear search' },
  'menu.count': { th: 'เมนู', en: 'drinks' },
  'menu.empty': { th: 'ไม่พบเมนูที่ตรงกับคำค้นหา ลองเปลี่ยนหมวดหมู่ดูครับ', en: 'No drinks match that search.' },
  'menu.close': { th: 'ปิดกระดานเมนู', en: 'Close menu' },
};

export const CATEGORY_LABELS: Record<DrinkCategoryId | 'all', BilingualText> = {
  all: { th: 'ทั้งหมด', en: 'All' },
  'espresso-base': { th: 'Espresso Base', en: 'Espresso Base' },
  'black-coffee': { th: 'กาแฟดำ', en: 'Black' },
  'milk-coffee': { th: 'กาแฟนม', en: 'Milk' },
  'sweet-syrup': { th: 'เมนูหวานและไซรัป', en: 'Sweet & Syrup' },
  'iced-cold': { th: 'เมนูเย็น', en: 'Iced & Cold' },
  'world-specialties': { th: 'เมนูดังทั่วโลก', en: 'World Specialties' },
};

export const GROUP_LABELS: Record<IngredientGroup, BilingualText> = {
  coffee: { th: 'ฐานกาแฟ', en: 'Coffee' },
  water: { th: 'น้ำและโทนิค', en: 'Water' },
  milk: { th: 'นมและครีม', en: 'Milk & Cream' },
  syrup: { th: 'ซอสและไซรัป', en: 'Syrup' },
  extra: { th: 'ท็อปปิ้ง', en: 'Extras' },
};

export function t(key: I18nKey, locale: Locale): string {
  return DICTIONARY[key][locale];
}

export function pickText(text: BilingualText, locale: Locale): string {
  return text[locale];
}
