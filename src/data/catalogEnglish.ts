/**
 * English display copy for catalog rows.
 *
 * Product records stay Arabic-first (the showroom's working language); this map
 * supplies natural English for the `en` UI instead of mixing Arabic sentences
 * into an LTR layout. Keys are catalog ids; anything missing falls back to the
 * Arabic value with `dir="auto"` so bidi still renders correctly.
 *
 * Nothing here adds or upgrades a claim: each line is a translation of the
 * Arabic record, which itself remains illustrative and pending owner sign-off.
 */
export interface CatalogEnglish {
  subtitle: string;
  description: string;
  age?: string;
  weight?: string;
  diet?: string;
  availability: string;
  location: string;
  galleryLabels?: string[];
  badgeText?: string;
  tags?: string[];
}

export const CATALOG_EN: Record<string, CatalogEnglish> = {
  'ksk-2024-09': {
    subtitle: 'Pure Congo bloodline • 11 months old • Clear speech',
    description:
      'Talking parrot, fully hand-tame, trained on greeting words and different voice tones. Speaks clearly: "As-salamu alaykum", "Sabahak Allah bil khair", "Masha Allah".',
    age: '11 months',
    weight: '518 g (Super Jumbo)',
    diet: 'NutriBird G14 pellets + nuts and dried fruit',
    availability: 'Available at Al-Hofuf branch',
    location: 'Royal Showroom — Al-Hofuf',
    galleryLabels: ['Front angle', 'During taming', 'Metal leg band', 'DNA test document'],
    badgeText: 'Most requested',
    tags: ['Official 2024 band', 'DNA male certificate', 'Health screening available'],
  },
  'mcw-bg-88': {
    subtitle: 'Fully hand-fed • 9 months old • Very social',
    description:
      'Fully hand-fed, exceptional size, energetic and highly social; loves family interaction and is used to free flight indoors.',
    age: '9 months',
    weight: '1,120 g',
    diet: 'NutriBird P15 pellets + walnuts and macadamia',
    availability: 'Instant reservation available',
    location: 'Al-Hofuf branch — Rare Wing',
    badgeText: 'Rare & distinctive',
    tags: ['Hand-fed', 'Full health screening', 'Very tame'],
  },
  'ckt-wh-04': {
    subtitle: 'Fully tamed • 14 months old • Locally bred in Al-Ahsa',
    description:
      'Tame and affectionate, bright plumage and excellent health with a recorded diet and vitamin schedule; trained to shake hands and dance.',
    age: '14 months',
    weight: '640 g',
    diet: "Harrison's pellets + fresh seasonal fruit",
    availability: 'Available for viewing',
    location: 'Al-Hofuf Gallery — Display Wing',
    badgeText: 'Locally bred',
    tags: ['Al-Ahsa lineage', 'DNA screening certificate', 'Very tame'],
  },
  'cnr-sn-12': {
    subtitle: 'Fiery bright colours • 5 months old • Ready for delivery',
    description:
      'Cheerful, high-energy bird with fiery bright colours, used to perching on the shoulder and to play and family interaction.',
    age: '5 months',
    weight: '125 g',
    diet: 'NutriBird B14 pellets + mixed seeds',
    availability: 'Ready for delivery',
    location: 'Al-Hofuf Main Gallery',
    badgeText: 'Vivid colours',
    tags: ['Fiery plumage', '5 months old', 'Active & social'],
  },
  'mcw-sc-89': {
    subtitle: 'Gold laser leg band • 10 months old • Original bloodline',
    description:
      'Rare original bloodline, full glossy plumage, fully tame and fully weaned, hand-fed with European supplements, an early talker with a clear tone.',
    age: '10 months',
    weight: '1,180 g',
    diet: 'NutriBird P15 Tropical + natural nuts',
    availability: 'Confirmed reservation (Riyadh VIP transfer)',
    location: 'Al-Hofuf Main Gallery',
    badgeText: 'Very rare • VIP',
    tags: ['Rare VIP bloodline', 'Gold laser leg band', 'Written terms on request'],
  },
  'ag-nl-44': {
    subtitle: 'Knows 30+ phrases • 1.5 years old • Broad jumbo frame',
    description:
      'Knows more than 30 phrases plus the call to prayer and praises, fully tamed and accepts stroking over the whole body without fear.',
    age: '1.5 years',
    weight: '495 g',
    diet: 'Versele-Laga Prestige + NutriBird G14',
    availability: 'Available for pickup',
    location: 'Al-Hofuf Gallery',
    badgeText: 'Fluent speaker',
    tags: ['Family training', 'Broad jumbo frame', 'DNA female'],
  },
  'pair-cn-01': {
    subtitle: 'Three successful clutches • Cage and nest box included',
    description:
      'A bonded pair that has bred successfully twice, excellent health, full plumage; includes the breeding cage and an original pine nest box.',
    age: '2 years',
    diet: 'P15 pellets + calcium-fortified breeding mix',
    availability: 'Ready to lay',
    location: 'Breeding Section — Al-Hofuf',
    badgeText: 'Productive & screened pair',
    tags: ['DNA male & female', 'Cage & nest box included', 'Breeding-ready'],
  },
  'nutribird-p15': {
    subtitle: 'Complete nutrition enriched with vitamins and tropical fruit',
    description:
      'Original Belgian complete daily diet for large parrots such as African Greys, Macaws and Cockatoos, with a balanced formula for digestion and immunity.',
    weight: '10 kg',
    availability: 'Low stock: 8 bags',
    location: 'Al-Hofuf chilled warehouse',
    badgeText: 'Save 15%',
    tags: ['Original Belgian', 'Daily maintenance feed', 'Recent expiry date'],
  },
  'versele-prestige-15': {
    subtitle: 'Rich mix with dried fruit seeds and VAM grains',
    description:
      'Formula rich in VAM grains enriched with vitamins, minerals and Florastimul for digestive health and glossy plumage.',
    weight: '15 kg',
    availability: 'In stock at warehouse',
    location: 'Al-Hofuf warehouse',
    badgeText: 'Original Belgian',
    tags: ['15 kg bag', 'VAM grain enriched', 'Original Belgian'],
  },
  'italian-cage-vip': {
    subtitle: 'Stainless steel 304 • 110×85×185 cm',
    description:
      'Fitted with seed guards, silent chrome-plated castors, upper play tops for free play, and double-locking safety doors for large birds.',
    weight: '42 kg',
    availability: 'Only 3 units available',
    location: 'Al-Hofuf Main Gallery',
    badgeText: 'Free shipping',
    tags: ['304 stainless steel', 'Written warranty terms on request', 'Delivery & setup included'],
  },
  'ferplast-cage-1290': {
    subtitle: 'With wheeled stand and double safety doors',
    description:
      'Non-toxic lead-free coating, four stainless steel bowls and easy-clean pull-out trays; ideal for African Greys and Amazons.',
    availability: 'In stock',
    location: 'Al-Hofuf Gallery',
    badgeText: 'Free shipping',
    tags: ['Italian manufacture', 'Double safety doors', 'Lead-free coating'],
  },
  'omnivit-200g': {
    subtitle: '14 vitamins and amino acids to support immunity',
    description:
      'Water-soluble vitamin supplement supporting healthy growth, feather sheen and stronger immunity during moulting.',
    availability: 'In stock',
    location: 'Al-Hofuf clinic & pharmacy',
    badgeText: 'In stock',
    tags: ['Immunity support', 'Feather sheen', 'Original Belgian'],
  },
  'calcium-d3-500': {
    subtitle: 'Made in Germany • Treats up to 100 litres of water',
    description:
      'Helps prevent egg binding, strengthens eggshells and supports chicks in building strong bones and even, silky plumage.',
    availability: 'Available (45 bottles)',
    location: 'Al-Hofuf sanctuary pharmacy',
    badgeText: 'Approved for vet use',
    tags: ['Made in Germany', 'Fast absorption', 'Breeding & feather health'],
  },
  'java-playstand-lg': {
    subtitle: 'Solid java wood that resists chewing, with stainless bowls',
    description:
      'Handmade from sterilised natural wood to strengthen leg muscles and the beak and to channel mental energy.',
    availability: 'In stock',
    location: 'Al-Hofuf Gallery',
    badgeText: 'Natural wood',
    tags: ['Handcrafted', 'Solid java wood', 'Stainless bowls'],
  },
  'royal-starter-bundle': {
    subtitle: 'Italian Ferplast cage + 6 months of P15 food and vitamins + one year of advice',
    description:
      'Includes an Italian corrosion-resistant luxury cage with castors, six months of complete NutriBird nutrition, and the veterinary consultations and check-ups described in the package terms.',
    availability: 'Limited seasonal offer',
    location: 'Includes chilled shipping across Al-Ahsa and the Kingdom',
    badgeText: 'Save 25%',
    tags: ['Seasonal offer — 25% off', 'Vitamins included', '14-day written terms on request'],
  },
  'smart-incubator-pro': {
    subtitle: '0.1°C control accuracy • HEPA air filter • Quiet night light',
    description:
      'Precise Italian incubator for controlling temperature, humidity and oxygen levels for rare parrot chicks during hand-feeding and weaning.',
    availability: 'Available (5 units)',
    location: 'Breeding Equipment Section — Al-Hofuf',
    badgeText: 'Top breeder pick',
    tags: ['ICU incubator', 'Automatic humidity control', 'Written warranty terms on request'],
  },
};
