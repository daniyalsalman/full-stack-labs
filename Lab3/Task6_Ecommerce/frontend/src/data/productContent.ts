export type ProductArtKind =
  | 'headphones'
  | 'watch'
  | 'shoes'
  | 'backpack'
  | 'sunglasses'
  | 'lamp'
  | 'generic';

export interface ProductContent {
  category: string;
  tagline: string;
  description: string;
  highlights: string[];
  art: ProductArtKind;
}

const PRODUCT_CONTENT: Record<string, ProductContent> = {
  headphones: {
    category: 'Audio',
    tagline: 'Quiet the room. Keep the detail.',
    description:
      'Comfortable over-ear headphones for focused work, long commutes, and everything in between.',
    highlights: ['Soft over-ear cushions', 'Clear, balanced sound', 'Folds flat for travel'],
    art: 'headphones',
  },
  watch: {
    category: 'Wearables',
    tagline: 'Your day, at a glance.',
    description:
      'An everyday smart watch that keeps the useful things close without asking for your full attention.',
    highlights: ['Glanceable notifications', 'Comfort-fit strap', 'Simple, readable display'],
    art: 'watch',
  },
  shoes: {
    category: 'Footwear',
    tagline: 'Built for the long way home.',
    description:
      'Lightweight running shoes with a cushioned ride for daily miles, errands, and travel days.',
    highlights: ['Lightweight upper', 'Cushioned sole', 'Grippy everyday outsole'],
    art: 'shoes',
  },
  backpack: {
    category: 'Bags',
    tagline: 'Carry the essentials, not the clutter.',
    description:
      'A clean, practical backpack with room for a laptop, a water bottle, and the rest of your day.',
    highlights: ['Padded laptop sleeve', 'Water-resistant finish', 'Adjustable shoulder straps'],
    art: 'backpack',
  },
  sunglasses: {
    category: 'Accessories',
    tagline: 'Sharp lines. Softer light.',
    description:
      'Everyday sunglasses with a timeless shape and lightweight frame that slips easily into a bag.',
    highlights: ['UV protection', 'Lightweight frame', 'Everyday unisex shape'],
    art: 'sunglasses',
  },
  lamp: {
    category: 'Home',
    tagline: 'A warmer corner to work in.',
    description:
      'A compact desk lamp with warm task lighting and an adjustable neck for late projects.',
    highlights: ['Warm task lighting', 'Adjustable neck', 'Compact footprint'],
    art: 'lamp',
  },
};

const FALLBACK_CONTENT: ProductContent = {
  category: 'ShopEase',
  tagline: 'A straightforward everyday essential.',
  description:
    'Part of the ShopEase collection, chosen for useful design and fair value.',
  highlights: ['Everyday essential', 'Fair price', 'Shipped by ShopEase'],
  art: 'generic',
};

export function getProductContent(productId: string): ProductContent {
  return PRODUCT_CONTENT[productId] ?? FALLBACK_CONTENT;
}
