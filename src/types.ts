export type PageRoute =
  | 'home'
  | 'rare-birds'
  | 'food-and-nutrition'
  | 'cages-and-accessories'
  | 'special-offers'
  | 'avian-care-and-dna'
  | 'al-hofuf-branch'
  | 'contact-us'
  | 'catalog'
  | 'product-details'
  | 'wishlist'
  | 'cart'
  | 'admin';

export type ItemCategory = 'parrots' | 'food' | 'cages' | 'toys' | 'incubators' | 'care';

export interface GalleryImage {
  url: string;
  label: string;
  alt: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  dateLabel: string;
  orderNumber: string;
}

export interface CatalogItem {
  id: string;
  code: string;
  ringNumber?: string;
  segment: 'parrot' | 'supply';
  category: ItemCategory;
  speciesGroup?: 'macaw' | 'african-grey' | 'cockatoo' | 'conure' | 'amazon';
  brand?: string;
  tamingLevel?: 'hand-fed' | 'fluent-speaker' | 'weaning' | 'breeding-pair';
  title: string;
  titleEn: string;
  scientificName?: string;
  subtitle: string;
  description: string;
  price: number;
  originalPrice?: number;
  badgeText?: string;
  badgeStyle?: 'primary' | 'secondary' | 'surface' | 'container';
  availabilityText: string;
  locationText: string;
  age?: string;
  gender?: string;
  weight?: string;
  diet?: string;
  dnaCertified: boolean;
  ringCertified: boolean;
  vetChecked: boolean;
  hofufPickup: boolean;
  vipShipping: boolean;
  isSpecialOffer?: boolean;
  rating: number;
  reviewsCount: number;
  stockCount: number;
  minStock?: number;
  image: string;
  imageAlt: string;
  gallery?: GalleryImage[];
  tags: string[];
  speechPhrases?: string[];
  quarantineStatus?: 'clear' | 'quarantine' | 'reserved';
  dnaCertId?: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface DnaCertificate {
  certId: string;
  ringNumber: string;
  speciesAr: string;
  speciesLatin: string;
  ringType: string;
  testDate: string;
  labName: string;
  genderAr: string;
  chromosomeNote: string;
  isMale: boolean;
  pbfdStatus: string;
  apvStatus: string;
  chlamydiaStatus: string;
  doctorName: string;
  qrAuth: string;
}

export interface BookingInquiry {
  id: string;
  type: 'visit' | 'dna-booking' | 'rare-alert' | 'order';
  customerName: string;
  phone: string;
  details: string;
  createdAt: string;
  status: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}
