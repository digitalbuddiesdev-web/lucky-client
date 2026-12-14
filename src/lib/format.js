export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function formatWeight(grams) {
  const g = Number(grams || 0);
  if (g >= 1000) {
    const kg = g / 1000;
    return Number.isInteger(kg) ? `${kg} KG` : `${kg.toFixed(2).replace(/\.?0+$/, '')} KG`;
  }
  return `${g} g`;
}

export function calculatePrice(pricePerKg, weightGrams) {
  return Math.round((Number(pricePerKg || 0) * Number(weightGrams || 0)) / 1000);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function resolveImageUrl(url) {
  if (!url) return '/images/cat-curry-cut.jpg';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads/')) {
    const base = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
    return `${base}${url}`;
  }
  return url;
}
