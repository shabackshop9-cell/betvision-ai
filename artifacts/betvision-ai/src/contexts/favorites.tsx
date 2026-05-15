import React, { createContext, useContext, useState, useCallback } from "react";

interface FavoritesContextValue {
  favorites: number[];
  toggle: (matchId: number) => void;
  isFavorite: (matchId: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem("bv_favorites");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggle = useCallback((matchId: number) => {
    setFavorites((prev) => {
      const next = prev.includes(matchId) ? prev.filter((id) => id !== matchId) : [...prev, matchId];
      try { localStorage.setItem("bv_favorites", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const isFavorite = useCallback((matchId: number) => favorites.includes(matchId), [favorites]);

  return (
    <FavoritesContext.Provider value={{ favorites, toggle, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}
