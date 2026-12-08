import { DRINK_BY_ID, DRINKS_CATALOG } from '../data/drinks';
import { INGREDIENT_BY_ID } from '../data/ingredients';
import type {
  BeanSelection,
  BilingualText,
  DrinkFlavorProfile,
  DrinkRecipe,
  IngredientId,
  MixerLayer,
  MixerMatchResult,
  VesselType,
} from '../data/schema';
import { clampScore, computeAdjustedCaffeine, computeBeanProfile } from './beanSolver';

interface ExtractedFeatures {
  layers: MixerLayer[];
  vol: (id: IngredientId) => number;
  has: (id: IngredientId) => boolean;
  firstIdx: (id: IngredientId) => number;
  hasOnly: (allowed: IngredientId[]) => boolean;
  espressoMl: number;
  hotMilkMl: number;
  coldMilkMl: number;
  foamMl: number;
  dairyMl: number;
  hasIce: boolean;
  totalMl: number;
}

function extractFeatures(layers: MixerLayer[]): ExtractedFeatures {
  const volumeMap = new Map<IngredientId, number>();
  const indexMap = new Map<IngredientId, number>();
  let totalMl = 0;

  layers.forEach((layer, idx) => {
    volumeMap.set(layer.ingredientId, (volumeMap.get(layer.ingredientId) ?? 0) + layer.ml);
    if (!indexMap.has(layer.ingredientId)) {
      indexMap.set(layer.ingredientId, idx);
    }
    totalMl += layer.ml;
  });

  const vol = (id: IngredientId) => volumeMap.get(id) ?? 0;
  const has = (id: IngredientId) => vol(id) > 0;
  const firstIdx = (id: IngredientId) => indexMap.get(id) ?? -1;
  const hasOnly = (allowed: IngredientId[]) => {
    const allowedSet = new Set<IngredientId>(allowed);
    return layers.length > 0 && layers.every((layer) => allowedSet.has(layer.ingredientId));
  };

  const espressoMl = vol('espresso') + vol('ristretto') + vol('lungo');
  const hotMilkMl = vol('steamed-milk');
  const coldMilkMl = vol('cold-milk');
  const foamMl = vol('microfoam') + vol('milk-foam');
  const dairyMl = hotMilkMl + coldMilkMl + foamMl;
  const hasIce = has('ice');

  return {
    layers,
    vol,
    has,
    firstIdx,
    hasOnly,
    espressoMl,
    hotMilkMl,
    coldMilkMl,
    foamMl,
    dairyMl,
    hasIce,
    totalMl,
  };
}

function firstEspressoIndex(f: ExtractedFeatures): number {
  const candidates = [f.firstIdx('espresso'), f.firstIdx('ristretto'), f.firstIdx('lungo')].filter(
    (idx) => idx >= 0
  );
  return candidates.length > 0 ? Math.min(...candidates) : -1;
}

function firstDairyIndex(f: ExtractedFeatures): number {
  const candidates = [f.firstIdx('steamed-milk'), f.firstIdx('cold-milk')].filter(
    (idx) => idx >= 0
  );
  return candidates.length > 0 ? Math.min(...candidates) : -1;
}

function detectMatch(f: ExtractedFeatures): {
  drink: DrinkRecipe | null;
  note: BilingualText | null;
} {
  if (f.layers.length === 0) {
    return { drink: null, note: null };
  }

  // Step 1 — Signature World & Specialty Matches
  if (
    f.has('hot-chocolate') &&
    f.espressoMl > 0 &&
    (f.has('heavy-cream') || f.has('whipped-cream'))
  ) {
    return {
      drink: DRINK_BY_ID['turin-bicerin'] ?? null,
      note: {
        th: 'ชั้นช็อกโกแลตร้อน เอสเปรสโซ และครีมเย็นตรงตามสูตรตูรินดั้งเดิม',
        en: 'Layers of hot chocolate, espresso, and cool cream match classic Turin Bicerin.',
      },
    };
  }

  if (f.has('brewed-coffee') && f.has('irish-whiskey')) {
    return {
      drink: DRINK_BY_ID['irish-coffee'] ?? null,
      note: f.has('heavy-cream')
        ? {
            th: 'กาแฟดำ ไอริชวิสกี้ และครีมเย็นลอยหน้าครบสูตร',
            en: 'Complete Irish Coffee with brewed coffee, whiskey, and cold cream float.',
          }
        : {
            th: 'มีกาแฟดำและไอริชวิสกี้แล้ว เติมครีมเย็นลอยหน้าเพื่อปิดท้ายแบบต้นตำรับ',
            en: 'Add lightly whipped cold cream on top for the traditional finish.',
          },
    };
  }

  if (f.has('phin-coffee') && f.has('condensed-milk')) {
    return { drink: DRINK_BY_ID['ca-phe-sua-da'] ?? null, note: null };
  }

  if (f.has('turkish-coffee')) {
    return { drink: DRINK_BY_ID['turkish-coffee'] ?? null, note: null };
  }

  if (f.has('oliang-coffee')) {
    return { drink: DRINK_BY_ID['thai-oliang'] ?? null, note: null };
  }

  if (f.has('vanilla-gelato') && f.espressoMl > 0) {
    return { drink: DRINK_BY_ID['affogato'] ?? null, note: null };
  }

  if (f.has('tonic-water') && f.espressoMl > 0) {
    return { drink: DRINK_BY_ID['espresso-tonic'] ?? null, note: null };
  }

  if (f.has('espresso') && f.has('espresso-foam') && !f.hasIce && f.dairyMl === 0) {
    return { drink: DRINK_BY_ID['caffe-shakerato'] ?? null, note: null };
  }

  if (f.has('caramel-drizzle') && f.espressoMl > 0 && (f.hotMilkMl > 0 || f.coldMilkMl > 0)) {
    const dairyIdx = firstDairyIndex(f);
    const espIdx = firstEspressoIndex(f);
    const correctMacchiatoOrder =
      f.has('vanilla-syrup') && dairyIdx >= 0 && espIdx > dairyIdx && f.firstIdx('caramel-drizzle') > espIdx;

    return {
      drink: DRINK_BY_ID['caramel-macchiato'] ?? null,
      note: correctMacchiatoOrder
        ? {
            th: 'ลำดับเทถูกต้อง: วานิลลา นม ช็อตเอสเปรสโซผ่านฟอง และซอสคาราเมลบนสุด',
            en: 'Textbook pour order: vanilla base, milk, espresso marked through foam, caramel on top.',
          }
        : {
            th: 'ลองเรียงจากวานิลลา นม ฟองนม แล้วรินเอสเปรสโซตามด้วยคาราเมลบนสุดเพื่อให้แยกชั้นชัด',
            en: 'For classic layering, order vanilla, milk, foam, espresso, then caramel drizzle on top.',
          },
    };
  }

  if (f.hasOnly(['condensed-milk', 'espresso', 'ristretto']) && f.has('condensed-milk') && f.espressoMl > 0) {
    return { drink: DRINK_BY_ID['cafe-bombon'] ?? null, note: null };
  }

  if (f.hasOnly(['espresso', 'ristretto', 'lungo', 'whipped-cream']) && f.espressoMl > 0 && f.has('whipped-cream')) {
    return { drink: DRINK_BY_ID['vienna-einspanner'] ?? null, note: null };
  }

  if (f.has('cold-brew') && f.has('nitro-foam')) {
    return { drink: DRINK_BY_ID['nitro-cold-brew'] ?? null, note: null };
  }

  // Step 2 — Sweet & Flavored Milk Drinks
  if (f.has('white-chocolate-sauce') && f.espressoMl > 0 && f.dairyMl > 0) {
    return { drink: DRINK_BY_ID['white-chocolate-mocha'] ?? null, note: null };
  }

  if ((f.has('chocolate-sauce') || f.has('hot-chocolate')) && f.espressoMl > 0 && f.dairyMl > 0) {
    return { drink: DRINK_BY_ID['caffe-mocha'] ?? null, note: null };
  }

  if (f.has('condensed-milk') && f.espressoMl > 0 && (f.hotMilkMl > 0 || f.coldMilkMl > 0)) {
    return { drink: DRINK_BY_ID['spanish-latte'] ?? null, note: null };
  }

  if (f.has('vanilla-syrup') && f.espressoMl > 0 && (f.hotMilkMl > 0 || f.coldMilkMl > 0) && !f.has('caramel-drizzle')) {
    return { drink: DRINK_BY_ID['vanilla-latte'] ?? null, note: null };
  }

  if (f.has('hazelnut-syrup') && f.espressoMl > 0 && (f.hotMilkMl > 0 || f.coldMilkMl > 0)) {
    return { drink: DRINK_BY_ID['hazelnut-latte'] ?? null, note: null };
  }

  // Step 3 — Water + Espresso (Pour-Order Sensitive)
  if (
    f.hasOnly(['ice', 'cold-water', 'hot-water', 'espresso', 'ristretto']) &&
    f.hasIce &&
    (f.has('cold-water') || f.has('hot-water')) &&
    f.espressoMl > 0
  ) {
    return { drink: DRINK_BY_ID['iced-americano'] ?? null, note: null };
  }

  if (f.hasOnly(['hot-water', 'espresso', 'ristretto']) && f.has('hot-water') && f.espressoMl > 0) {
    const waterIdx = f.firstIdx('hot-water');
    const espIdx = firstEspressoIndex(f);
    if (waterIdx >= 0 && espIdx >= 0 && waterIdx < espIdx) {
      return {
        drink: DRINK_BY_ID['long-black'] ?? null,
        note: {
          th: 'ใส่น้ำร้อนก่อนแล้วสกัดเอสเปรสโซลงด้านบน จึงรักษาชั้นครีมาไว้ได้แบบ Long Black',
          en: 'Hot water first with espresso pulled on top preserves intact crema — this is Long Black.',
        },
      };
    }
    return {
      drink: DRINK_BY_ID['americano'] ?? null,
      note: {
        th: 'สกัดเอสเปรสโซก่อนแล้วรินน้ำร้อนทับ ทำให้ครีมากระจายตัวกลมกล่อมแบบ Americano',
        en: 'Espresso first with hot water poured over integrates the crema — this is Americano.',
      },
    };
  }

  // Step 4 — Cold Milk + Espresso (Ice & Pour-Order Sensitive)
  if (f.hasOnly(['cold-milk', 'ice', 'espresso', 'ristretto']) && f.coldMilkMl > 0 && f.espressoMl > 0) {
    const milkIdx = f.firstIdx('cold-milk');
    const espIdx = firstEspressoIndex(f);
    if (!f.hasIce && milkIdx >= 0 && espIdx >= 0 && milkIdx < espIdx) {
      return {
        drink: DRINK_BY_ID['dirty-coffee'] ?? null,
        note: {
          th: 'นมเย็นจัดด้านล่างไร้ก้อนน้ำแข็ง แล้วสกัดช็อตทับด้านบนตรงตามสูตร Dirty Coffee',
          en: 'Chilled milk with zero ice topped directly by espresso matches Dirty Coffee.',
        },
      };
    }
    return {
      drink: DRINK_BY_ID['iced-latte'] ?? null,
      note: !f.hasIce
        ? {
            th: 'สลับให้นมเย็นอยู่ล่างและช็อตอยู่บน หรือเติมน้ำแข็งเพื่อแยกเป็น Iced Latte เต็มสูตร',
            en: 'Put chilled milk below espresso for Dirty Coffee, or add ice for a crisp Iced Latte.',
          }
        : null,
    };
  }

  // Step 5 — Hot Milk & Foam Ratio Matches
  if (f.has('half-and-half') && f.espressoMl > 0) {
    return { drink: DRINK_BY_ID['breve'] ?? null, note: null };
  }

  if (f.has('brewed-coffee') && f.hotMilkMl > 0 && f.espressoMl === 0) {
    return { drink: DRINK_BY_ID['cafe-au-lait'] ?? null, note: null };
  }

  if (
    f.hasOnly(['espresso', 'ristretto', 'steamed-milk', 'microfoam', 'milk-foam']) &&
    f.espressoMl > 0 &&
    f.dairyMl > 0
  ) {
    const milkRatio = f.dairyMl / f.espressoMl;
    const foamShare = f.foamMl / f.dairyMl;

    if (f.hotMilkMl === 0 && f.foamMl > 0) {
      return { drink: DRINK_BY_ID['espresso-macchiato'] ?? null, note: null };
    }
    if (foamShare >= 0.75 && f.dairyMl <= 35) {
      return { drink: DRINK_BY_ID['espresso-macchiato'] ?? null, note: null };
    }
    if (f.vol('ristretto') > 0 && f.vol('espresso') === 0 && f.dairyMl <= 100) {
      return { drink: DRINK_BY_ID['piccolo-latte'] ?? null, note: null };
    }
    if (foamShare >= 0.32) {
      return {
        drink: DRINK_BY_ID['cappuccino'] ?? null,
        note: {
          th: 'สัดส่วนฟองนมหนาราว 1/3 ของแก้วตรงตามมาตรฐานคาปูชิโน',
          en: 'High foam share matches the classic 1:1:1 Cappuccino balance.',
        },
      };
    }
    if (milkRatio <= 1.35 && foamShare < 0.25) {
      return {
        drink: DRINK_BY_ID['cortado'] ?? null,
        note: {
          th: 'นมสตีมใกล้เคียงอัตราส่วน 1:1 กับช็อตกาแฟ ตรงตามสูตร Cortado',
          en: 'Near 1:1 espresso-to-warm-milk ratio defines Cortado.',
        },
      };
    }
    if (milkRatio <= 2.25) {
      return { drink: DRINK_BY_ID['flat-white'] ?? null, note: null };
    }
    return { drink: DRINK_BY_ID['caffe-latte'] ?? null, note: null };
  }

  // Step 6 — Black Coffee & Pure Espresso Shots
  if (f.has('brewed-coffee') && f.vol('espresso') >= 50) {
    return { drink: DRINK_BY_ID['black-eye'] ?? null, note: null };
  }

  if (f.has('brewed-coffee') && f.vol('espresso') > 0 && f.vol('espresso') < 50) {
    return { drink: DRINK_BY_ID['red-eye'] ?? null, note: null };
  }

  if (f.hasOnly(['cold-brew', 'ice', 'cold-water']) && f.has('cold-brew')) {
    return { drink: DRINK_BY_ID['cold-brew'] ?? null, note: null };
  }

  if (f.hasOnly(['brewed-coffee'])) {
    return { drink: DRINK_BY_ID['pour-over'] ?? null, note: null };
  }

  if (f.hasOnly(['ristretto'])) {
    return { drink: DRINK_BY_ID['ristretto'] ?? null, note: null };
  }

  if (f.hasOnly(['lungo'])) {
    return { drink: DRINK_BY_ID['lungo'] ?? null, note: null };
  }

  if (f.hasOnly(['espresso'])) {
    const espMl = f.vol('espresso');
    if (espMl <= 40) return { drink: DRINK_BY_ID['espresso-single'] ?? null, note: null };
    if (espMl <= 75) return { drink: DRINK_BY_ID['doppio'] ?? null, note: null };
    return { drink: DRINK_BY_ID['triple-espresso'] ?? null, note: null };
  }

  return { drink: null, note: null };
}

function findClosestDrink(layers: MixerLayer[]): DrinkRecipe | null {
  if (layers.length === 0) return null;
  const userIds = new Set(layers.map((l) => l.ingredientId));

  let bestDrink: DrinkRecipe | null = null;
  let bestScore = -1;

  for (const drink of DRINKS_CATALOG) {
    const drinkIds = new Set(drink.layers.map((l) => l.ingredientId));
    let intersection = 0;
    for (const id of userIds) {
      if (drinkIds.has(id)) intersection++;
    }
    const union = new Set([...userIds, ...drinkIds]).size;
    const jaccard = union > 0 ? intersection / union : 0;
    if (jaccard > bestScore) {
      bestScore = jaccard;
      bestDrink = drink;
    }
  }

  return bestScore > 0 ? bestDrink : null;
}

function computeMixerFlavor(layers: MixerLayer[], beanSelection: BeanSelection): DrinkFlavorProfile {
  if (layers.length === 0) {
    return { intensity: 0, sweetness: 0, milkiness: 0, body: 0 };
  }

  let totalWeight = 0;
  let intensitySum = 0;
  let sweetnessSum = 0;
  let milkinessSum = 0;
  let bodySum = 0;

  for (const layer of layers) {
    const spec = INGREDIENT_BY_ID[layer.ingredientId];
    // Syrups punch far above their ml weight for sweetness
    const weight = spec.group === 'syrup' ? Math.max(layer.ml * 2.4, 30) : layer.ml;
    totalWeight += weight;
    intensitySum += spec.flavorImpact.intensity * weight;
    sweetnessSum += spec.flavorImpact.sweetness * weight;
    milkinessSum += spec.flavorImpact.milkiness * weight;
    bodySum += spec.flavorImpact.body * weight;
  }

  const bean = computeBeanProfile(beanSelection);
  const hasCoffee = layers.some((l) => INGREDIENT_BY_ID[l.ingredientId].group === 'coffee');
  const roastShift = hasCoffee ? (bean.sensory.bitterness - 50) * 0.16 : 0;

  return {
    intensity: clampScore(intensitySum / totalWeight + roastShift),
    sweetness: clampScore(sweetnessSum / totalWeight),
    milkiness: clampScore(milkinessSum / totalWeight),
    body: clampScore(bodySum / totalWeight),
  };
}

function inferVessel(f: ExtractedFeatures, matched: DrinkRecipe | null): VesselType {
  if (matched) return matched.vessel;
  if (f.has('turkish-coffee')) return 'turkish-cup';
  if (f.has('vanilla-gelato')) return 'dessert-glass';
  if (f.hasIce || f.has('tonic-water') || f.has('cold-brew') || f.totalMl > 210) {
    return 'tall-latte-glass';
  }
  if (f.totalMl > 155) return 'ceramic-mug';
  if (f.totalMl > 85) return 'cappuccino-cup';
  return 'shot-glass';
}

export function matchMixerRecipe(
  layers: MixerLayer[],
  beanSelection: BeanSelection
): MixerMatchResult {
  const f = extractFeatures(layers);
  const { drink, note } = detectMatch(f);

  const rawCaffeine = layers.reduce((sum, layer) => {
    const spec = INGREDIENT_BY_ID[layer.ingredientId];
    const ratio = spec.defaultMl > 0 ? layer.ml / spec.defaultMl : 1;
    return sum + spec.caffeinePerPour * ratio;
  }, 0);

  const caffeineMg = computeAdjustedCaffeine(rawCaffeine, beanSelection);
  const flavor = computeMixerFlavor(layers, beanSelection);
  const closestDrink = drink ? null : findClosestDrink(layers);

  const closestReason: BilingualText | null = closestDrink
    ? {
        th: `ใกล้เคียง ${closestDrink.name.th} (${closestDrink.name.en})`,
        en: `Closest to ${closestDrink.name.en}`,
      }
    : null;

  return {
    matchedDrink: drink,
    customTitle: { th: 'สูตรพิเศษของคุณ', en: 'Your Custom Creation' },
    note,
    closestDrink,
    closestReason,
    totalMl: f.totalMl,
    caffeineMg,
    suggestedVessel: inferVessel(f, drink),
    flavor,
  };
}
