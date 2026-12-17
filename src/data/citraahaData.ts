export interface PourSizeOption {
  label: string;
  volumeMl: number;
  orangesCount: number;
  caloriesKcal: number;
  vitaminCPct: number;
  pressSeconds: number;
}

export interface SignaturePour {
  id: string;
  name: string;
  category: 'glass' | 'travel';
  subtitle: string;
  texture: string;
  varietal: string;
  brixRange: string;
  servingTemp: string;
  summary: string;
  tastingNote: string;
  hygieneNote: string;
  image: string;
  imageAlt: string;
  sizes: PourSizeOption[];
}

export interface SourcingStage {
  index: string;
  id: string;
  title: string;
  shortTitle: string;
  metricLabel: string;
  metricValue: string;
  headline: string;
  description: string;
  checks: string[];
}

export interface HygieneSpecCategory {
  id: string;
  label: string;
  headline: string;
  description: string;
  specs: {
    parameter: string;
    standard: string;
    verification: string;
  }[];
}

export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${relativePath.replace(/^\/+/, '')}`;
}

export const BRAND_LOGO = {
  src: assetUrl('assets/aistudio/citraaha-logo.png'),
  alt: 'Citraaha: Fresh Orange Juice',
};

export const HERO_IMAGE = {
  src: assetUrl('assets/aistudio/IMG_0750_copy_318ff414.jpg'),
  alt: 'Illuminated Citraaha: teardrop-shaped fresh orange juice kiosk featuring an automatic whole-orange juicer pressing live',
};

export const HERO_POUR_IMAGE = {
  src: assetUrl('src/assets/images/hero_citraaha_orange_pour_1797533447164.jpg'),
  alt: 'Freshly squeezed glass of pure Citraaha: orange juice beside fresh Valencia oranges and green leaves',
};

export const ORCHARD_IMAGE = {
  src: assetUrl('src/assets/images/sourcing_orange_orchard_1797533450312.jpg'),
  alt: 'Sun-ripened Valencia oranges growing among glossy dark green botanical leaves in a morning citrus orchard',
};

export interface KioskShowcasePhoto {
  id: string;
  src: string;
  alt: string;
  index: string;
  title: string;
  caption: string;
  objectPosition?: string;
}

export const GMR_KIOSK_GALLERY: KioskShowcasePhoto[] = [
  {
    id: 'live-extraction',
    src: assetUrl('assets/aistudio/IMG_0750_copy_318ff414.jpg'),
    alt: 'Front view of the Citraaha: teardrop fresh orange juice kiosk with glowing signage and automatic juicer stocked with fresh oranges',
    index: '01',
    title: 'Live Transparent Extraction',
    caption: 'Automatic whole-orange press framed inside our signature illuminated droplet arch.',
    objectPosition: 'object-center',
  },
  {
    id: 'architectural-integration',
    src: assetUrl('assets/aistudio/IMG_0774_140a8053.jpeg'),
    alt: 'Citraaha: illuminated droplet kiosk installed outside a modern glass and concrete architectural building with vertical greenery',
    index: '02',
    title: 'Modular Concourse Footprint',
    caption: 'Zero-exhaust standalone teardrop kiosk built to anchor contemporary terminals and promenades.',
    objectPosition: 'object-bottom',
  },
  {
    id: 'signature-concept',
    src: assetUrl('assets/aistudio/Gemini_Generated_Image_wlmu9iwlmu9iwlmu_b98201ba.png'),
    alt: 'Citraaha illuminated wooden teardrop kiosk concept at twilight with automatic juicer, chilled juice dispensers, and bottled orange juice display',
    index: '03',
    title: 'Illuminated Hospitality Concept',
    caption: 'Warm contoured LED architecture with refrigerated dispensers and sealed bottle display.',
    objectPosition: 'object-bottom',
  },
];

export const PURE_STANDARDS = [
  {
    value: '100%',
    label: 'Pure whole-fruit orange juice',
    detail: 'Single ingredient — freshly squeezed to order',
  },
  {
    value: '0 g',
    label: 'Added sugar, water, or ice',
    detail: 'No concentrates, preservatives, or syrups',
  },
  {
    value: '< 45 s',
    label: 'Whole orange to sealed cup',
    detail: 'Pressed live behind spotless viewing glass',
  },
  {
    value: '4°C',
    label: 'Continuous cold-chain control',
    detail: 'Orchard chill room to terminal hopper',
  },
];

export const SIGNATURE_POURS: SignaturePour[] = [
  {
    id: 'classic-velvet',
    name: 'Classic Velvet Press',
    category: 'glass',
    subtitle: 'Fine-strained · Silky pure Valencia',
    texture: 'Smooth & fine-strained',
    varietal: 'Grade-A Sweet Valencia',
    brixRange: '12.0 – 13.2° Brix',
    servingTemp: '4 – 6°C chilled naturally',
    summary:
      'Cold-washed sweet Valencia oranges pressed through a precision peel-free extractor and fine-mesh stainless sieve for a clean, bright, effortless pour.',
    tastingNote:
      'Crisp citrus brightness upfront with clean natural sweetness and zero bitter rind aftertaste.',
    hygieneNote:
      'Zero bare-hand fruit contact; pressed directly into a food-grade chilled cup on order.',
    image: assetUrl('src/assets/images/menu_classic_velvet_1797533447179.jpg'),
    imageAlt:
      'Clear glass of smooth freshly squeezed Citraaha Classic Velvet orange juice with condensation beside a fresh orange wedge and citrus leaf',
    sizes: [
      { label: '250 ml', volumeMl: 250, orangesCount: 3, caloriesKcal: 112, vitaminCPct: 138, pressSeconds: 28 },
      { label: '350 ml', volumeMl: 350, orangesCount: 4, caloriesKcal: 158, vitaminCPct: 194, pressSeconds: 36 },
      { label: '500 ml', volumeMl: 500, orangesCount: 6, caloriesKcal: 225, vitaminCPct: 276, pressSeconds: 44 },
    ],
  },
  {
    id: 'orchard-pulp',
    name: 'Orchard Pulp Press',
    category: 'glass',
    subtitle: 'Unstrained · Natural citrus vesicles',
    texture: 'Full-bodied with tender pulp',
    varietal: 'Valencia & Seasonal Nagpur Blend',
    brixRange: '11.8 – 13.5° Brix',
    servingTemp: '4 – 6°C chilled naturally',
    summary:
      'Left gently unstrained to retain delicate natural juice sacs and dietary fiber—capturing the full aroma and fresh-squeezed richness of hand-halved orchard oranges.',
    tastingNote:
      'Lush, fragrant citrus body with tender natural pulp and balanced sweet-tart orchard depth.',
    hygieneNote:
      'Extracted inside a sealed SS-316 chamber and served immediately with a leak-proof hygiene lid.',
    image: assetUrl('src/assets/images/menu_orchard_pulp_1797533447347.jpg'),
    imageAlt:
      'Clear glass of pulpy freshly squeezed Citraaha Orchard Pulp orange juice beside freshly halved oranges on white marble',
    sizes: [
      { label: '250 ml', volumeMl: 250, orangesCount: 3, caloriesKcal: 116, vitaminCPct: 142, pressSeconds: 30 },
      { label: '350 ml', volumeMl: 350, orangesCount: 5, caloriesKcal: 162, vitaminCPct: 198, pressSeconds: 38 },
      { label: '500 ml', volumeMl: 500, orangesCount: 7, caloriesKcal: 232, vitaminCPct: 282, pressSeconds: 45 },
    ],
  },
  {
    id: 'cabin-carafe',
    name: 'Chilled Cabin Carafe',
    category: 'travel',
    subtitle: 'Tamper-evident · Gate-to-seat bottle',
    texture: 'Smooth press · Sealed for flight',
    varietal: 'Late-Harvest Sweet Valencia',
    brixRange: '12.2 – 13.4° Brix',
    servingTemp: '3 – 5°C pre-chilled fruit',
    summary:
      'Engineered specifically for GMR Airport air travelers. Freshly squeezed to order and induction-sealed in a crystal-clear, spill-proof bottle ready for boarding gates and cabin trays.',
    tastingNote:
      'Naturally cool, hydrating pure orange juice calibrated to stay vibrant throughout short-haul boarding.',
    hygieneNote:
      'Tamper-evident matte seal locked immediately after filling; printed with exact press timestamp.',
    image: assetUrl('src/assets/images/menu_travel_carafe_1797533448723.jpg'),
    imageAlt:
      'Sleek clear 500ml Citraaha travel bottle filled with fresh-squeezed orange juice and matte white tamper-evident cap next to whole oranges',
    sizes: [
      { label: '350 ml Bottle', volumeMl: 350, orangesCount: 4, caloriesKcal: 158, vitaminCPct: 194, pressSeconds: 36 },
      { label: '500 ml Carafe', volumeMl: 500, orangesCount: 6, caloriesKcal: 225, vitaminCPct: 276, pressSeconds: 44 },
    ],
  },
];

export const SOURCING_STAGES: SourcingStage[] = [
  {
    index: '01',
    id: 'orchard',
    title: '01. Orchard Selection & Brix Testing',
    shortTitle: 'Orchard Selection',
    metricLabel: 'Target natural sweetness',
    metricValue: '12.0°+ Brix',
    headline: 'Only tree-ripened, thin-skinned juicing oranges make the cut.',
    description:
      'Because Citraaha serves only fresh orange juice, the fruit itself is the entire recipe. Every harvest lot is vetted at partnered orchards for natural sugar-to-acid ratio, juice yield, and zero post-harvest wax coatings.',
    checks: [
      'Refractometer Brix verification on every incoming lot before dispatch',
      'Wax-free, thin-peel Valencia and seasonal Indian citrus selection',
      'Sized uniformly (65–78 mm diameter) for zero-bruise precision pressing',
    ],
  },
  {
    index: '02',
    id: 'cold-chain',
    title: '02. Unbroken 4°C Cold-Chain Transit',
    shortTitle: 'Cold-Chain Transit',
    metricLabel: 'Storage temperature',
    metricValue: '4.0°C ± 0.5°',
    headline: 'Naturally cold juice without a single cube of diluting ice.',
    description:
      'Oranges travel from pre-cooling stations straight to airport airside holding in temperature-monitored crates. Keeping whole fruit chilled at 4°C preserves Vitamin C and delivers refreshingly cold juice naturally.',
    checks: [
      'Continuous digital temperature logging from dispatch to airport bay',
      'First-in, first-out daily batch rotation with 72-hour maximum dwell',
      'Zero ice dilution needed—pure chilled fruit equals pure chilled juice',
    ],
  },
  {
    index: '03',
    id: 'ozone-wash',
    title: '03. Automated Ozone & RO Triple Rinse',
    shortTitle: 'Ozone Sanitization',
    metricLabel: 'Surface wash cycle',
    metricValue: '3-Stage Wash',
    headline: 'Hospital-grade fruit exterior cleansing before any orange enters the kiosk.',
    description:
      'Before oranges ever reach the transparent kiosk hopper, each whole fruit undergoes a food-grade ozonated water bath, soft brush agitation, and final potable RO rinse inside our dedicated prep bay.',
    checks: [
      'Removes 99.9% of surface dust, orchard microbes, and field residue',
      'Food-safe ozonated rinse leaves zero chemical odor or flavor trace',
      'Air-dried in positive-pressure clean crates prior to sealed hopper loading',
    ],
  },
  {
    index: '04',
    id: 'extraction',
    title: '04. Peel-Free On-Demand Extraction',
    shortTitle: 'Live Extraction',
    metricLabel: 'Juice oxidation window',
    metricValue: '< 45 sec',
    headline: 'Squeezed only when you step up—never pre-bottled hours ahead.',
    description:
      'Our enclosed vertical press slices and gently compresses each half without crushing the outer albedo or rind. Bitter peel oils stay locked out while golden juice flows directly into your sealed cup.',
    checks: [
      'Non-contact peel separation eliminates bitter limonene rind oils',
      'Zero pre-squeezed batch tanks—every pour is pressed to order live',
      'Automatic peel ejection into sealed odor-locked under-counter bins',
    ],
  },
];

export const GMR_HYGIENE_PILLARS = [
  {
    index: '01',
    title: 'Touch-Free Enclosed Extraction',
    metric: '0 bare-hand contacts',
    span: 'lg:col-span-7',
    description:
      'Designed specifically for GMR Airport concourse standards: washed whole oranges load directly from sanitized crates into an enclosed glass refrigerated hopper and press automatically into the cup. Staff never touch exposed fruit flesh or juice.',
  },
  {
    index: '02',
    title: '3-Hour CIP Thermal Sanitization',
    metric: 'Every 180 min',
    span: 'lg:col-span-5',
    description:
      'Food-contact pressing kits swap out every 3 hours for high-temperature thermal sanitization, with time-stamped digital logs ready for GMR and FSSAI hygiene audits at any moment.',
  },
  {
    index: '03',
    title: 'Zero-Odor Sealed Waste Architecture',
    metric: '100% closed peel chute',
    span: 'lg:col-span-5',
    description:
      'Spent orange peels drop directly through an airtight chute into chilled, odor-sealed compostable liners beneath the counter—keeping the surrounding airport concourse spotless, dry, and fresh-smelling.',
  },
  {
    index: '04',
    title: 'Radical Visual Transparency for Travelers',
    metric: '360° glass showcase',
    span: 'lg:col-span-7',
    description:
      'Travelers trust what they can see. Citraaha’s crisp white architectural kiosk wraps the stainless-steel juicers in spotless low-iron glass so every passenger watches whole oranges transform into pure sealed juice in under 45 seconds.',
  },
];

export const HYGIENE_SPEC_CATEGORIES: HygieneSpecCategory[] = [
  {
    id: 'materials',
    label: 'Food Contact',
    headline: 'Surgical-grade materials across every surface juice touches.',
    description:
      'Every internal component in the Citraaha extraction path meets international food-safety standards for acidic citrus juices.',
    specs: [
      {
        parameter: 'Extraction assembly',
        standard: 'AISI SS-316 food-grade stainless steel & BPA-free Tritan',
        verification: 'Non-reactive to citric acid (pH 3.3–4.1)',
      },
      {
        parameter: 'Fruit hopper enclosure',
        standard: 'Refrigerated 4°C sealed low-iron tempered glass',
        verification: 'Dust-proof, positive-airflow concourse shield',
      },
      {
        parameter: 'Countertop & cladding',
        standard: 'Seamless non-porous solid white acrylic mineral surface',
        verification: 'Zero grout joints for effortless wipe-down',
      },
    ],
  },
  {
    id: 'sanitization',
    label: 'Sanitization',
    headline: 'Scheduled swap-and-sanitize cycles built for 24/7 airport traffic.',
    description:
      'High-volume GMR Airport terminals operate around the clock; our dual-kit protocol guarantees zero downtime without ever skipping a cleaning cycle.',
    specs: [
      {
        parameter: 'Press-kit rotation',
        standard: 'Complete food-contact kit swap every 3 hours',
        verification: '8 verified cycles per 24-hour terminal day',
      },
      {
        parameter: 'Thermal rinse protocol',
        standard: '82°C commercial sanitizer wash & air-dry rack',
        verification: 'Aligned with FSSAI & HACCP airport food code',
      },
      {
        parameter: 'Staff hygiene compliance',
        standard: 'Food-grade nitrile gloves, hair nets, and touchless POS',
        verification: 'Hourly ATP surface swab & shift checklist log',
      },
    ],
  },
  {
    id: 'packaging',
    label: 'Packaging',
    headline: 'Sealed, spill-proof, and eco-conscious for airside boarding.',
    description:
      'Designed so passengers can carry fresh orange juice seamlessly from concourse kiosk through boarding gates without spills or contamination.',
    specs: [
      {
        parameter: 'Cup & bottle sealing',
        standard: 'Tamper-evident hygiene seal or snap-lock travel cap',
        verification: 'Leak-tested for cabin trays and carry-on pockets',
      },
      {
        parameter: 'Packaging substrates',
        standard: '100% recyclable rPET / plant-based compostable cups',
        verification: 'Aligned with GMR green-airport plastic targets',
      },
      {
        parameter: 'Freshness timestamp',
        standard: 'Pressed-at time printed on every Cabin Carafe seal',
        verification: 'Best-enjoyed within 4 hours chilled guarantee',
      },
    ],
  },
  {
    id: 'terminal',
    label: 'Terminal Ops',
    headline: 'Compact, quiet, and plug-and-play for GMR Airport concourses.',
    description:
      'Engineered as a low-footprint, low-noise modular island that elevates terminal aesthetics without heavy kitchen exhaust or grease traps.',
    specs: [
      {
        parameter: 'Modular kiosk footprint',
        standard: '6 – 12 sq.m. flexible island or inline concourse unit',
        verification: 'Zero open-flame cooking, zero exhaust ducting',
      },
      {
        parameter: 'Service throughput',
        standard: 'Up to 90 freshly squeezed cups per hour per extractor',
        verification: 'Under 45 seconds order-to-handover latency',
      },
      {
        parameter: 'Acoustic & odor profile',
        standard: '< 58 dB enclosed quiet-drive motor & sealed peel bin',
        verification: 'Clean fresh citrus aroma with zero wet-waste odor',
      },
    ],
  },
];
