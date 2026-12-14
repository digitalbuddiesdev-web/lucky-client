import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';

const StoreContext = createContext(null);

const DEFAULT_SETTINGS = {
  businessName: 'Lucky Chicken',
  deliveryCharge: 40,
  freeDeliveryThreshold: 599,
  estimatedDeliveryTime: '60 – 90 Minutes',
  upiId: 'luckychicken@upi',
  upiDisplayName: 'Lucky Chicken Fresh Retail',
  razorpayEnabled: false,
  phone: '+91 98200 12345',
  whatsapp: '919820012345',
  email: 'hello@luckychicken.in',
  address: 'Sitabuldi Main Road, Nagpur, Maharashtra 440012',
  mapsEmbedUrl: 'https://www.google.com/maps?q=Nagpur,Maharashtra&output=embed',
  mapsLink: 'https://maps.google.com/?q=Nagpur,Maharashtra',
  operatingHours: 'Daily: 7:00 AM – 9:30 PM',
  announcementText:
    'Fresh farm-cut chicken delivered to your doorstep in 60–90 mins · Free delivery above ₹599',
};

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [savedPincode, setSavedPincode] = useState(() => localStorage.getItem('lc_pincode') || '');

  const refreshSettings = async () => {
    try {
      const data = await apiRequest('/api/delivery/settings');
      if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    } catch {
      // Fallback gracefully to default display values
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  const updatePincode = (pin) => {
    setSavedPincode(pin);
    if (pin) localStorage.setItem('lc_pincode', pin);
    else localStorage.removeItem('lc_pincode');
  };

  return (
    <StoreContext.Provider value={{ settings, refreshSettings, savedPincode, updatePincode }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
