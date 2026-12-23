import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api';
import { isLiveBirdProduct, PREP_STYLE_OPTIONS } from '../lib/constants';
import { calculatePrice, formatWeight } from '../lib/format';
import { useStore } from './StoreContext';

const CartContext = createContext(null);

const STORAGE_KEY = 'lc_cart_v2';

export function CartProvider({ children }) {
  const { settings } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter(
            (i) =>
              i &&
              i.productId &&
              i.weightGrams > 0 &&
              PREP_STYLE_OPTIONS.includes(i.prepStyle)
          )
        : [];
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, weightGrams, quantity = 1, prepStyle, meta = {}) => {
    if (!PREP_STYLE_OPTIONS.includes(prepStyle)) {
      return false;
    }
    const weightRangeLabel = meta.weightRangeLabel || '';
    const expectedDressedLabel = meta.expectedDressedLabel || '';
    const key = `${product._id}-${weightGrams}-${prepStyle}-${weightRangeLabel}`;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(50, next[idx].quantity + quantity),
          pricePerKg: product.pricePerKg,
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          slug: product.slug,
          name: product.name,
          image: product.images?.[0] || '/images/cat-curry-cut.jpg',
          pricePerKg: product.pricePerKg,
          weightGrams: Number(weightGrams),
          weightRangeLabel,
          expectedDressedLabel,
          prepStyle,
          availableWeightsGrams: product.availableWeightsGrams || [250, 500, 750, 1000, 1500, 2000],
          quantity: Number(quantity),
        },
      ];
    });
    setIsOpen(true);
    return true;
  };

  const updateQuantity = (key, quantity) => {
    const qty = Number(quantity);
    if (qty <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(50, qty) } : item))
    );
  };

  const updateWeight = (key, newWeightGrams) => {
    const grams = Number(newWeightGrams);
    setItems((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const newKey = `${target.productId}-${grams}-${target.prepStyle}`;
      if (newKey === key) return prev;
      const existing = prev.find((i) => i.key === newKey);
      if (existing) {
        return prev
          .filter((i) => i.key !== key)
          .map((i) =>
            i.key === newKey
              ? { ...i, quantity: Math.min(50, i.quantity + target.quantity) }
              : i
          );
      }
      return prev.map((i) =>
        i.key === key ? { ...i, key: newKey, weightGrams: grams } : i
      );
    });
  };

  const updatePrepStyle = (key, newPrepStyle) => {
    if (!PREP_STYLE_OPTIONS.includes(newPrepStyle)) return;
    setItems((prev) => {
      const target = prev.find((i) => i.key === key);
      if (!target) return prev;
      const newKey = `${target.productId}-${target.weightGrams}-${newPrepStyle}`;
      if (newKey === key) return prev;
      const existing = prev.find((i) => i.key === newKey);
      if (existing) {
        return prev
          .filter((i) => i.key !== key)
          .map((i) =>
            i.key === newKey
              ? { ...i, quantity: Math.min(50, i.quantity + target.quantity) }
              : i
          );
      }
      return prev.map((i) =>
        i.key === key ? { ...i, key: newKey, prepStyle: newPrepStyle } : i
      );
    });
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const syncCartWithServer = useCallback(async () => {
    if (items.length === 0) return;
    try {
      const quote = await apiRequest('/api/orders/quote', {
        method: 'POST',
        body: {
          items: items.map((i) => ({
            productId: i.productId,
            weightGrams: i.weightGrams,
            weightRangeLabel: i.weightRangeLabel || '',
            expectedDressedLabel: i.expectedDressedLabel || '',
            prepStyle: i.prepStyle,
            quantity: i.quantity,
          })),
        },
      });
      if (Array.isArray(quote.items)) {
        setItems((prev) =>
          prev.map((item) => {
            const match = quote.items.find(
              (q) =>
                String(q.product) === String(item.productId) &&
                Number(q.weightGrams) === Number(item.weightGrams) &&
                q.prepStyle === item.prepStyle
            );
            return match ? { ...item, pricePerKg: match.pricePerKg } : item;
          })
        );
      }
    } catch {
      // Ignore silent background sync errors
    }
  }, [items]);

  useEffect(() => {
    if (isOpen && items.length > 0) {
      syncCartWithServer();
    }
  }, [isOpen]);

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    let subtotal = 0;
    let totalCount = 0;
    let totalWeightGrams = 0;

    const enriched = items.map((item) => {
      const unitPrice = calculatePrice(item.pricePerKg, item.weightGrams);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      totalCount += item.quantity;
      totalWeightGrams += item.weightGrams * item.quantity;
      return {
        ...item,
        isLiveBird: isLiveBirdProduct(item),
        unitPrice,
        lineTotal,
        weightLabel: formatWeight(item.weightGrams),
      };
    });

    const hasLiveBird = enriched.some((i) => i.isLiveBird);

    const threshold = Number(settings.freeDeliveryThreshold || 0);
    const deliveryCharge =
      enriched.length === 0
        ? 0
        : threshold > 0 && subtotal >= threshold
          ? 0
          : Number(settings.deliveryCharge || 0);

    const amountForFreeDelivery = threshold > 0 ? Math.max(0, threshold - subtotal) : 0;

    return {
      items: enriched,
      hasLiveBird,
      totalCount,
      totalWeightGrams,
      subtotal,
      deliveryCharge,
      totalAmount: subtotal + deliveryCharge,
      amountForFreeDelivery,
      freeDeliveryThreshold: threshold,
    };
  }, [items, settings.deliveryCharge, settings.freeDeliveryThreshold]);

  return (
    <CartContext.Provider
      value={{
        ...summary,
        isOpen,
        setIsOpen,
        addItem,
        updateQuantity,
        updateWeight,
        updatePrepStyle,
        removeItem,
        clearCart,
        syncCartWithServer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
