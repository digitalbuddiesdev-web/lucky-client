export const PREP_STYLE_OPTIONS = [
  'Chamdi nikal ke ( Without Skin)',
  'bhunj ke chicken ( Roasted Chicken)',
];

export const LIVE_BIRD_SLUGS = ['cockerel', 'hyderabadi', 'layer', 'broiler', 'parent', 'gavrani'];

export const LIVE_BIRD_WEIGHT_RANGES = [
  { id: '800-1000', grams: 900, label: '800 g – 1 KG', dressedYield: '~650g – 800g after cut' },
  { id: '1000-1200', grams: 1100, label: '1 KG – 1.2 KG', dressedYield: '~800g – 960g after cut' },
  { id: '1200-1400', grams: 1300, label: '1.2 KG – 1.4 KG', dressedYield: '~960g – 1.15 KG after cut' },
  { id: '1400-1600', grams: 1500, label: '1.4 KG – 1.6 KG', dressedYield: '~1.15 KG – 1.35 KG after cut' },
  { id: '1600-1800', grams: 1700, label: '1.6 KG – 1.8 KG', dressedYield: '~1.35 KG – 1.5 KG after cut' },
  { id: '1800-2000', grams: 1900, label: '1.8 KG – 2 KG', dressedYield: '~1.5 KG – 1.7 KG after cut' },
];

export const WEIGHT_OPTIONS = [
  { grams: 250, label: '250 g' },
  { grams: 500, label: '500 g' },
  { grams: 750, label: '750 g' },
  { grams: 1000, label: '1 KG' },
  { grams: 1500, label: '1.5 KG' },
  { grams: 2000, label: '2 KG' },
  { grams: 3000, label: '3 KG' },
];

export const ORDER_STATUS_STEPS = [
  'Awaiting Corner Approval',
  'Order Confirmed',
  'Preparing Your Order',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [
  'Awaiting Corner Approval',
  'Order Placed',
  'Order Confirmed',
  'Preparing Your Order',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const PAYMENT_METHODS = [
  {
    id: 'COD',
    title: 'Cash on Delivery',
    subtitle: 'Pay cleanly with cash or UPI at your doorstep once your fresh chicken arrives.',
  },
  {
    id: 'UPI',
    title: 'UPI Payment',
    subtitle: 'Pay directly via PhonePe, GPay, Paytm, or BHIM and share your reference number.',
  },
  {
    id: 'RAZORPAY',
    title: 'Online Payment (Razorpay)',
    subtitle: 'Cards, NetBanking, Wallets & UPI with instant server-side verification.',
  },
];

export function isLiveBirdProduct(product) {
  if (!product) return false;
  const catSlug = String(product.category?.slug || '').toLowerCase();
  if (LIVE_BIRD_SLUGS.includes(catSlug)) return true;
  if (String(product.badge || '').toLowerCase() === 'live bird') return true;
  const text = `${product.slug || ''} ${product.name || ''}`.toLowerCase();
  if (text.includes('dressed')) return false;
  return LIVE_BIRD_SLUGS.some((s) => text.includes(s));
}
