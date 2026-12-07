import type { TranslationDict } from './th';

/**
 * English Dictionary
 * Clear, approachable barista explanations matching th.ts keys 1:1.
 */
export const en: TranslationDict = {
  // App & Header
  'app.title': 'V bar',
  'app.lang.toggle': 'Switch language',
  'cam.autofocus': 'Auto-Focus',
  'cam.reset': 'Reset View',

  // Dock & Controls
  'controls.play': 'Play brew animation',
  'controls.pause': 'Pause brew animation',
  'controls.scrubber': 'Brew timeline scrubber',
  'controls.cutaway': 'Cutaway',
  'controls.explode': 'Explode',
  'controls.callouts': 'Labels',
  'controls.reset': 'Reset defaults',
  'controls.step': 'Step',
  'cam.default': 'Default',
  'cam.top': 'Top',
  'cam.side': 'Side',
  'cam.closeup': 'Close-up',

  // Inspector Sections
  'inspector.crossSection': '2D Cross-Section',
  'inspector.stepGuide': 'Current Step',
  'inspector.techniqueTip': 'Barista Tip',
  'inspector.partFocus': 'Selected Part',
  'inspector.whatIf': 'What-if Parameters',
  'inspector.metrics': 'Cup Profile',
  'inspector.extraction': 'Extraction',
  'inspector.strength': 'Strength',
  'inspector.waterRatio': 'Dose & Water',

  // What-if Parameters
  'param.grind': 'Grind Size',
  'param.tempC': 'Water Temp',
  'param.timeSec': 'Brew Time',
  'param.ratio': 'Brew Ratio',
  'param.grind.1': 'Fine',
  'param.grind.2': 'Medium-Fine',
  'param.grind.3': 'Medium',
  'param.grind.4': 'Medium-Coarse',
  'param.grind.5': 'Coarse',

  // Strength & Balance
  'strength.light': 'Light',
  'strength.medium': 'Medium',
  'strength.strong': 'Strong',
  'strength.intense': 'Intense',
  'balance.under': 'Under-extracted · Bright & Thin',
  'balance.balanced': 'Balanced · Sweet & Clean',
  'balance.over': 'Over-extracted · Bitter & Dry',

  // Solver Diagnostics
  'solver.summary.under': 'Not enough sweetness has dissolved yet, leaving a sharp, sour, thin cup.',
  'solver.summary.balanced': 'Sweetness, acidity, and body sit in harmony with a clean finish.',
  'solver.summary.over': 'Too many bitter compounds extracted, drying out the finish and muting aroma.',
  'solver.tip.balanced': 'Right in the sweet spot. Nudge temperature by 1–2 °C to fine-tune the aroma.',
  'solver.tip.grindFiner': 'Try grinding one step finer or extending brew time to pull out more sweetness.',
  'solver.tip.grindCoarser': 'Try grinding one step coarser or shortening brew time to trim bitterness.',
  'solver.tip.hotter': 'Water is a bit cool — raise the temperature so soluble sugars extract evenly.',
  'solver.tip.cooler': 'Water is very hot — lower it slightly for a softer, less astringent finish.',
  'solver.tip.longer': 'Contact time is short — give the brew a little longer to build body.',
  'solver.tip.shorter': 'Contact time ran long — shorten the brew to avoid dry, papery notes.',

  // =========================================================================
  // Moka Pot
  // =========================================================================
  'equip.moka-pot.name': 'Moka Pot',
  'equip.moka-pot.subtitle': 'Steam-pressurized stovetop brewer with rich body',

  'equip.moka-pot.part.boiler.label': 'Lower Boiler',
  'equip.moka-pot.part.boiler.desc': 'Holds water and builds steam pressure as it heats on the stove.',
  'equip.moka-pot.part.valve.label': 'Safety Valve',
  'equip.moka-pot.part.valve.desc': 'Brass valve that vents excess pressure and marks the maximum water fill line.',
  'equip.moka-pot.part.funnel.label': 'Funnel Basket',
  'equip.moka-pot.part.funnel.desc': 'Channels pressurized hot water up the stem and through the coffee bed.',
  'equip.moka-pot.part.grounds.label': 'Coffee Bed',
  'equip.moka-pot.part.grounds.desc': 'Medium-fine grounds leveled evenly to the rim without tamping.',
  'equip.moka-pot.part.gasket.label': 'Gasket & Filter',
  'equip.moka-pot.part.gasket.desc': 'Seals the chambers tightly to hold pressure while keeping grounds out of the cup.',
  'equip.moka-pot.part.upper.label': 'Upper Chamber',
  'equip.moka-pot.part.upper.desc': 'Octagonal collector with a center chimney where brewed coffee rises.',
  'equip.moka-pot.part.handle.label': 'Heat-Safe Handle',
  'equip.moka-pot.part.handle.desc': 'Bakelite handle stays cool enough for steady pouring.',
  'equip.moka-pot.part.lid.label': 'Hinged Lid',
  'equip.moka-pot.part.lid.desc': 'Prevents splatter and traps aroma; flip open to watch the flow.',

  'equip.moka-pot.step.1.title': 'Fill Below Valve',
  'equip.moka-pot.step.1.desc': 'Fill the lower boiler with hot water just below the brass safety valve, leaving an air pocket for steam pressure.',
  'equip.moka-pot.step.1.tip': 'Starting with pre-heated water shortens stove time and prevents baking the grounds.',

  'equip.moka-pot.step.2.title': 'Dose Without Tamping',
  'equip.moka-pot.step.2.desc': 'Fill the funnel basket with medium-fine grounds and level the surface gently. Never tamp like espresso.',
  'equip.moka-pot.step.2.tip': 'Over-packed grounds restrict flow, spiking pressure and pushing bitter flavors into the cup.',

  'equip.moka-pot.step.3.title': 'Steam Pressure Rises',
  'equip.moka-pot.step.3.desc': 'Screw the chambers tightly and set over low heat. Expanding steam presses hot water steadily up the funnel stem.',
  'equip.moka-pot.step.3.tip': 'Keep the flame gentle so extraction stays smooth instead of violently boiling.',

  'equip.moka-pot.step.4.title': 'Extract with Crema',
  'equip.moka-pot.step.4.desc': 'Rich honey-toned coffee flows smoothly from the chimney with a thin crema layer. Remove from heat as soon as it turns pale and sputters.',
  'equip.moka-pot.step.4.tip': 'Cool the base with a damp towel or cold water immediately to halt extraction cleanly.',

  // =========================================================================
  // French Press
  // =========================================================================
  'equip.french-press.name': 'French Press',
  'equip.french-press.subtitle': 'Full immersion brewing for syrupy body and rich oils',

  'equip.french-press.part.carafe.label': 'Borosilicate Carafe',
  'equip.french-press.part.carafe.desc': 'Heat-resistant glass cylinder lets you watch the crust form and settle.',
  'equip.french-press.part.frame.label': 'Stainless Frame',
  'equip.french-press.part.frame.desc': 'Protects the glass carafe and insulates the base from the table.',
  'equip.french-press.part.handle.label': 'Handle',
  'equip.french-press.part.handle.desc': 'Ergonomic grip for steady plunging and pouring.',
  'equip.french-press.part.lid.label': 'Domed Lid',
  'equip.french-press.part.lid.desc': 'Retains heat during steeping and keeps the plunger rod aligned.',
  'equip.french-press.part.plunger.label': 'Plunger & Mesh Filter',
  'equip.french-press.part.plunger.desc': 'Fine stainless mesh traps coarse grounds while letting aromatic coffee oils through.',
  'equip.french-press.part.grounds.label': 'Coarse Grounds',
  'equip.french-press.part.grounds.desc': 'Sea-salt coarse grind keeps sediment low and prevents bitter over-extraction.',

  'equip.french-press.step.1.title': 'Dose Coarse Grounds',
  'equip.french-press.step.1.desc': 'Add coarsely ground coffee to a pre-warmed carafe. Larger particles filter cleanly and extract at a steady pace.',
  'equip.french-press.step.1.tip': 'Rinse the carafe with hot water first so brew temperature stays steady.',

  'equip.french-press.step.2.title': 'Steep & Form Crust',
  'equip.french-press.step.2.desc': 'Pour 92–95 °C water evenly over the grounds. A fragrant foam crust rises on top as the coffee steeps for about 4 minutes.',
  'equip.french-press.step.2.tip': 'Give the crust a gentle stir after 1 minute so every particle steeps evenly.',

  'equip.french-press.step.3.title': 'Plunge Slowly',
  'equip.french-press.step.3.desc': 'Place the lid on and press the plunger straight down slowly. Gentle pressure separates the grounds without kicking up silt.',
  'equip.french-press.step.3.tip': 'If you feel strong resistance, lift slightly and press again — never force it.',

  'equip.french-press.step.4.title': 'Pour Full-Bodied Cup',
  'equip.french-press.step.4.desc': 'Decant the coffee right away to enjoy a velvety, full-bodied cup rich in natural coffee oils.',
  'equip.french-press.step.4.tip': 'Pour everything out after plunging; leaving coffee on the grounds keeps it extracting bitter.',

  // =========================================================================
  // V60 Drip
  // =========================================================================
  'equip.v60-drip.name': 'V60 Drip',
  'equip.v60-drip.subtitle': '60-degree pour-over cone for crisp clarity and bright aromatics',

  'equip.v60-drip.part.server.label': 'Glass Range Server',
  'equip.v60-drip.part.server.desc': 'Collects the brewed coffee while showcasing its amber clarity and volume.',
  'equip.v60-drip.part.dripper.label': 'Ceramic V60 Dripper',
  'equip.v60-drip.part.dripper.desc': '60-degree cone with interior spiral ribs that let air escape for smooth drawdown.',
  'equip.v60-drip.part.filter.label': 'Conical Paper Filter',
  'equip.v60-drip.part.filter.desc': 'Traps fine silt and heavy oils, delivering a tea-like, crisp cup.',
  'equip.v60-drip.part.grounds.label': 'Coffee Bed',
  'equip.v60-drip.part.grounds.desc': 'Medium-fine grounds leveled flat so water flows evenly through every layer.',
  'equip.v60-drip.part.kettle.label': 'Gooseneck Kettle',
  'equip.v60-drip.part.kettle.desc': 'Narrow curved spout gives pinpoint control for slow spiral pouring.',

  'equip.v60-drip.step.1.title': 'Rinse Filter & Preheat',
  'equip.v60-drip.step.1.desc': 'Fold the paper seam, seat it in the V60 cone, and rinse thoroughly with hot water to remove papery taste and warm the server. Discard the rinse water.',
  'equip.v60-drip.step.1.tip': 'Wet paper seals neatly against the spiral ribs so water cannot bypass the coffee bed.',

  'equip.v60-drip.step.2.title': 'Bloom 30–45s',
  'equip.v60-drip.step.2.desc': 'Add medium-fine grounds and level the bed. Pour hot water at about twice the coffee weight to saturate evenly, then wait 30–45 seconds as CO₂ degasses and the bed swells.',
  'equip.v60-drip.step.2.tip': 'Skipping the bloom lets trapped gas repel water, causing uneven, sour extraction.',

  'equip.v60-drip.step.3.title': 'First Spiral Pour',
  'equip.v60-drip.step.3.desc': 'Pour a steady thin stream in slow concentric circles from the center outward, keeping off the paper walls so water flows through the coffee.',
  'equip.v60-drip.step.3.tip': 'Hold the gooseneck spout close to the water surface to avoid digging craters in the bed.',

  'equip.v60-drip.step.4.title': 'Pulse Pour & Ratio',
  'equip.v60-drip.step.4.desc': 'Add water in 2–3 calm pulses as the level gently drops until you reach a 1:15 to 1:17 ratio. Pulsing keeps temperature steady and builds sweetness.',
  'equip.v60-drip.step.4.tip': 'Keep the slurry level consistent between pours without letting the bed run dry.',

  'equip.v60-drip.step.5.title': 'Drawdown & Flat Bed',
  'equip.v60-drip.step.5.desc': 'Let the brew finish draining around 2:30–3:30. One gentle swirl near the end settles the grounds into an even flat bed, confirming uniform extraction.',
  'equip.v60-drip.step.5.tip': 'High grounds stuck on the walls signal uneven flow — tighten your spiral next brew.',
};
