export const PREP_STYLE_OPTIONS = ['Chamdi nikal ke', 'Bhuna Hua Chicken'];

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
  'Order Placed',
  'Order Confirmed',
  'Preparing Your Order',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [
  ...ORDER_STATUS_STEPS,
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
