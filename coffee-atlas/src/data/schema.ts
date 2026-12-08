export type Locale = 'th' | 'en';

export type CounterMode = 'guided' | 'free';

export interface BilingualText {
  readonly th: string;
  readonly en: string;
}

export type BeanSpeciesId = 'arabica' | 'robusta' | 'liberica' | 'excelsa';
export type ProcessMethodId = 'washed' | 'natural' | 'honey' | 'anaerobic';
export type RoastLevelId = 'light' | 'medium' | 'medium-dark' | 'dark';

export interface BeanSelection {
  speciesId: BeanSpeciesId;
  processId: ProcessMethodId;
  roastId: RoastLevelId;
}

export interface SensoryProfile {
  /** 0..100 */
  readonly acidity: number;
  readonly sweetness: number;
  readonly body: number;
  readonly bitterness: number;
  readonly caffeine: number;
  readonly clarity: number;
}

export type BeanShapeKind =
  | 'oval-elongated'
  | 'round-compact'
  | 'almond-asymmetrical'
  | 'teardrop-irregular';

export interface BeanSpeciesSpec {
  readonly id: BeanSpeciesId;
  readonly scientificName: string;
  readonly name: BilingualText;
  readonly originAndAltitude: BilingualText;
  readonly altitudeMeters: readonly [number, number];
  readonly caffeinePercentRange: readonly [number, number];
  readonly shape: BeanShapeKind;
  readonly aspectRatio: { readonly rx: number; readonly ry: number; readonly scale: number };
  readonly centerCutPath: string;
  readonly visualNote: BilingualText;
  readonly flavorNotes: { readonly th: readonly string[]; readonly en: readonly string[] };
  readonly summary: BilingualText;
  readonly baseSensory: SensoryProfile;
  readonly recommendedDrinkIds: readonly string[];
}

export interface ProcessMethodSpec {
  readonly id: ProcessMethodId;
  readonly name: BilingualText;
  readonly shortName: BilingualText;
  readonly description: BilingualText;
  readonly sensoryDelta: {
    readonly acidity: number;
    readonly sweetness: number;
    readonly body: number;
    readonly bitterness: number;
    readonly clarity: number;
  };
  readonly aromaNotes: { readonly th: readonly string[]; readonly en: readonly string[] };
}

export interface RoastLevelSpec {
  readonly id: RoastLevelId;
  readonly name: BilingualText;
  readonly tradeNames: string;
  readonly tempRangeC: readonly [number, number];
  readonly beanFillHex: string;
  readonly beanHighlightHex: string;
  readonly creaseHex: string;
  readonly oilSheenOpacity: number;
  readonly beanScaleBoost: number;
  readonly liquidColorHex: string;
  readonly cremaColorHex: string;
  readonly crackCue: BilingualText;
  readonly sensoryDelta: {
    readonly acidity: number;
    readonly sweetness: number;
    readonly body: number;
    readonly bitterness: number;
    readonly caffeine: number;
  };
  readonly bestForDrinkIds: readonly string[];
}

export type DrinkCategoryId =
  | 'espresso-base'
  | 'black-coffee'
  | 'milk-coffee'
  | 'sweet-syrup'
  | 'iced-cold'
  | 'world-specialties';

export type VesselType =
  | 'shot-glass'
  | 'cappuccino-cup'
  | 'ceramic-mug'
  | 'tall-latte-glass'
  | 'turkish-cup'
  | 'dessert-glass';

export type IngredientGroup = 'coffee' | 'water' | 'milk' | 'syrup' | 'extra';

export type IngredientId =
  | 'espresso'
  | 'ristretto'
  | 'lungo'
  | 'brewed-coffee'
  | 'cold-brew'
  | 'phin-coffee'
  | 'turkish-coffee'
  | 'oliang-coffee'
  | 'hot-water'
  | 'cold-water'
  | 'tonic-water'
  | 'steamed-milk'
  | 'cold-milk'
  | 'microfoam'
  | 'milk-foam'
  | 'half-and-half'
  | 'heavy-cream'
  | 'whipped-cream'
  | 'condensed-milk'
  | 'chocolate-sauce'
  | 'white-chocolate-sauce'
  | 'hot-chocolate'
  | 'vanilla-syrup'
  | 'hazelnut-syrup'
  | 'caramel-drizzle'
  | 'sugar-syrup'
  | 'brown-sugar'
  | 'ice'
  | 'vanilla-gelato'
  | 'irish-whiskey'
  | 'nitro-foam'
  | 'espresso-foam'
  | 'turkish-foam'
  | 'coffee-grounds';

export type LayerTextureKind =
  | 'espresso'
  | 'liquid'
  | 'water'
  | 'sparkling'
  | 'milk'
  | 'foam'
  | 'whipped'
  | 'syrup'
  | 'ice'
  | 'gelato'
  | 'sediment';

export type PourMode = 'hold' | 'tap';

export interface IngredientSpec {
  readonly id: IngredientId;
  readonly group: IngredientGroup;
  readonly label: BilingualText;
  readonly defaultMl: number;
  readonly pourMode: PourMode;
  readonly pourRateMlPerSec: number;
  readonly caffeinePerPour: number;
  readonly fillHex: string;
  readonly highlightHex: string;
  readonly texture: LayerTextureKind;
  readonly isRoastTinted?: boolean;
  readonly flavorImpact: {
    readonly intensity: number;
    readonly sweetness: number;
    readonly milkiness: number;
    readonly body: number;
  };
}

export interface DrinkLayer {
  readonly ingredientId: IngredientId;
  readonly ml: number;
  readonly label: BilingualText;
  readonly layerNote?: BilingualText;
}

export interface DrinkFlavorProfile {
  readonly intensity: number;
  readonly sweetness: number;
  readonly milkiness: number;
  readonly body: number;
}

export interface DrinkRecipe {
  readonly id: string;
  readonly name: BilingualText;
  readonly category: DrinkCategoryId;
  readonly origin: BilingualText;
  readonly tagline: BilingualText;
  readonly vessel: VesselType;
  readonly isIced: boolean;
  readonly layers: readonly DrinkLayer[];
  readonly caffeineMg: number;
  readonly baseFlavor: DrinkFlavorProfile;
  readonly baristaTip: BilingualText;
}

export interface MixerLayer {
  readonly uid: string;
  readonly ingredientId: IngredientId;
  readonly ml: number;
}

export interface MixerMatchResult {
  readonly matchedDrink: DrinkRecipe | null;
  readonly customTitle: BilingualText;
  readonly note: BilingualText | null;
  readonly closestDrink: DrinkRecipe | null;
  readonly closestReason: BilingualText | null;
  readonly totalMl: number;
  readonly caffeineMg: number;
  readonly suggestedVessel: VesselType;
  readonly flavor: DrinkFlavorProfile;
}

export interface ComputedBeanProfile {
  readonly selection: BeanSelection;
  readonly species: BeanSpeciesSpec;
  readonly process: ProcessMethodSpec;
  readonly roast: RoastLevelSpec;
  readonly sensory: SensoryProfile;
  readonly mergedNotes: readonly string[];
  readonly liquidColorHex: string;
  readonly cremaColorHex: string;
  readonly caffeineFactor: number;
}

export interface ServeResult {
  readonly stars: 1 | 2 | 3;
  readonly accuracyPercent: number;
  readonly orderMatched: boolean;
  readonly title: BilingualText;
  readonly origin: BilingualText | null;
  readonly tip: BilingualText;
  readonly totalMl: number;
  readonly caffeineMg: number;
  readonly matchedDrinkId: string | null;
}

export interface CustomRecipe {
  readonly id: string;
  readonly name: string;
  readonly layers: readonly MixerLayer[];
  readonly beanSelection: BeanSelection;
  readonly totalMl: number;
  readonly caffeineMg: number;
  readonly ratioText: string;
  readonly createdAt: number;
}

export interface AppState {
  locale: Locale;
  mode: CounterMode;
  beanSelection: BeanSelection;
  selectedCategory: DrinkCategoryId | 'all' | 'my-recipes';
  searchQuery: string;
  selectedDrinkId: string;
  freeCategory: IngredientGroup | 'all';
  freeSearchQuery: string;
  cupLayers: MixerLayer[];
  activePourId: IngredientId | null;
  lastTapEffect: { id: IngredientId; seq: number } | null;
  selectedTrayIndex: number;
  isMenuOpen: boolean;
  isBeanPopoverOpen: boolean;
  isMuted: boolean;
  toastText: BilingualText | null;
  serveResult: ServeResult | null;
  customRecipes: CustomRecipe[];
  customRecipeSavedId: string | null;
}
