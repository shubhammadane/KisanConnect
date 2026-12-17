import type { Category, Lang } from '../types';

export interface CatalogItem {
  key: string;
  category: Category;
  emoji: string;
  hue: [string, string]; // gradient colours for generated product artwork
  names: Record<Lang, string>;
}

// Standard Maharashtra produce catalogue. Listing.productKey refers to these keys.
export const CATALOG: CatalogItem[] = [
  { key: 'onion', category: 'vegetables', emoji: '🧅', hue: ['#F6D5E0', '#C9577F'], names: { en: 'Onion', mr: 'कांदा', hi: 'प्याज' } },
  { key: 'tomato', category: 'vegetables', emoji: '🍅', hue: ['#FFD9D2', '#E04B35'], names: { en: 'Tomato', mr: 'टोमॅटो', hi: 'टमाटर' } },
  { key: 'potato', category: 'vegetables', emoji: '🥔', hue: ['#F4E6CC', '#B98B4E'], names: { en: 'Potato', mr: 'बटाटा', hi: 'आलू' } },
  { key: 'greenChilli', category: 'vegetables', emoji: '🌶️', hue: ['#DDF3D2', '#3E9B3A'], names: { en: 'Green Chilli', mr: 'हिरवी मिरची', hi: 'हरी मिर्च' } },
  { key: 'cauliflower', category: 'vegetables', emoji: '🥦', hue: ['#EEF6E4', '#7FAF5A'], names: { en: 'Cauliflower', mr: 'फुलकोबी', hi: 'फूलगोभी' } },
  { key: 'cabbage', category: 'vegetables', emoji: '🥬', hue: ['#E3F5DC', '#5DA34A'], names: { en: 'Cabbage', mr: 'पत्ताकोबी', hi: 'पत्तागोभी' } },
  { key: 'grapes', category: 'fruits', emoji: '🍇', hue: ['#E8DDF5', '#7B4FB0'], names: { en: 'Grapes', mr: 'द्राक्षे', hi: 'अंगूर' } },
  { key: 'pomegranate', category: 'fruits', emoji: '🍎', hue: ['#FAD9DC', '#B8323F'], names: { en: 'Pomegranate', mr: 'डाळिंब', hi: 'अनार' } },
  { key: 'banana', category: 'fruits', emoji: '🍌', hue: ['#FFF4C8', '#E0B522'], names: { en: 'Banana', mr: 'केळी', hi: 'केला' } },
  { key: 'orange', category: 'fruits', emoji: '🍊', hue: ['#FFE6C8', '#F08A1E'], names: { en: 'Orange (Santra)', mr: 'संत्रा', hi: 'संतरा' } },
  { key: 'sweetLime', category: 'fruits', emoji: '🍋', hue: ['#F1F7CF', '#9DB82C'], names: { en: 'Sweet Lime (Mosambi)', mr: 'मोसंबी', hi: 'मौसमी' } },
  { key: 'mango', category: 'fruits', emoji: '🥭', hue: ['#FFEBC2', '#F2A11F'], names: { en: 'Mango (Alphonso/Kesar)', mr: 'आंबा', hi: 'आम' } },
  { key: 'wheat', category: 'grains', emoji: '🌾', hue: ['#F7EBCB', '#C79A3A'], names: { en: 'Wheat', mr: 'गहू', hi: 'गेहूं' } },
  { key: 'rice', category: 'grains', emoji: '🍚', hue: ['#F3F1EA', '#A89F86'], names: { en: 'Rice', mr: 'तांदूळ', hi: 'चावल' } },
  { key: 'jowar', category: 'grains', emoji: '🌾', hue: ['#F4E8D4', '#B4884F'], names: { en: 'Jowar (Sorghum)', mr: 'ज्वारी', hi: 'ज्वार' } },
  { key: 'bajra', category: 'grains', emoji: '🌾', hue: ['#ECE6D6', '#8F8160'], names: { en: 'Bajra (Pearl Millet)', mr: 'बाजरी', hi: 'बाजरा' } },
  { key: 'turDal', category: 'pulses', emoji: '🫘', hue: ['#FFF0C9', '#D6A21E'], names: { en: 'Tur Dal (Pigeon Pea)', mr: 'तूर डाळ', hi: 'अरहर दाल' } },
  { key: 'gram', category: 'pulses', emoji: '🫘', hue: ['#F6E7CF', '#B98845'], names: { en: 'Gram (Chana)', mr: 'हरभरा', hi: 'चना' } },
  { key: 'soybean', category: 'oilseeds', emoji: '🫛', hue: ['#F2EED2', '#A3A04A'], names: { en: 'Soybean', mr: 'सोयाबीन', hi: 'सोयाबीन' } },
  { key: 'groundnut', category: 'oilseeds', emoji: '🥜', hue: ['#F7E4CC', '#B07A3C'], names: { en: 'Groundnut', mr: 'भुईमूग', hi: 'मूंगफली' } },
  { key: 'turmeric', category: 'spices', emoji: '🫚', hue: ['#FFEFC2', '#E3A40C'], names: { en: 'Turmeric', mr: 'हळद', hi: 'हल्दी' } },
  { key: 'cotton', category: 'cashCrops', emoji: '☁️', hue: ['#EEF2F6', '#8AA0B6'], names: { en: 'Cotton', mr: 'कापूस', hi: 'कपास' } },
  { key: 'other', category: 'vegetables', emoji: '🧺', hue: ['#EAF5ED', '#21845B'], names: { en: 'Other produce', mr: 'इतर उत्पादन', hi: 'अन्य उपज' } },
];

export const CATEGORIES: Category[] = ['vegetables', 'fruits', 'grains', 'pulses', 'oilseeds', 'spices', 'cashCrops'];

export const getCatalogItem = (key: string): CatalogItem =>
  CATALOG.find((c) => c.key === key) ?? CATALOG[CATALOG.length - 1];

export const productName = (key: string, lang: Lang, customName?: string): string => {
  if (key === 'other' && customName) return customName;
  return getCatalogItem(key).names[lang];
};
