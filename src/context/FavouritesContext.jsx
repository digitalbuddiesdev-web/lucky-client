import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const FavouritesContext = createContext(null);
const STORAGE_KEY = 'lc_favourites_v1';

export function FavouritesProvider({ children }) {
  const [favourites, setFavourites] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((p) => p && p._id) : [];
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
  }, [favourites]);

  const isFavourite = useCallback(
    (productId) => favourites.some((p) => String(p._id) === String(productId)),
    [favourites]
  );

  const toggleFavourite = useCallback((product) => {
    if (!product?._id) return false;
    let added = false;
    setFavourites((prev) => {
      const exists = prev.some((p) => String(p._id) === String(product._id));
      if (exists) {
        added = false;
        return prev.filter((p) => String(p._id) !== String(product._id));
      }
      added = true;
      return [product, ...prev];
    });
    return added;
  }, []);

  const clearFavourites = useCallback(() => setFavourites([]), []);

  return (
    <FavouritesContext.Provider
      value={{
        favourites,
        favouritesCount: favourites.length,
        isFavourite,
        toggleFavourite,
        clearFavourites,
      }}
    >
      {children}
    </FavouritesContext.Provider>
  );
}

export function useFavourites() {
  const ctx = useContext(FavouritesContext);
  if (!ctx) throw new Error('useFavourites must be used inside FavouritesProvider');
  return ctx;
}
