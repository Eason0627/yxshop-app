import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { getToken } from '../api';
import { userApi } from '../api/user';
import type { AppProductVo, ID, TargetVo } from '../types/backend';

export interface FavoriteItem {
  id: ID;
  name: string;
  price: number;
  originalPrice?: number;
  mainImage?: string;
  categoryId?: ID;
  sales?: number;
  rating?: number;
}

interface FavoritesContextType {
  favorites: FavoriteItem[];
  loading: boolean;
  refreshFavorites: () => Promise<void>;
  isFavorite: (productId: ID) => boolean;
  toggleFavorite: (product: FavoriteItem | AppProductVo) => Promise<void>;
  removeFavorite: (productId: ID) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

function parseFavorite(item: TargetVo): FavoriteItem | null {
  if (!item.targetSnapshot) return null;
  try {
    const snapshot = JSON.parse(item.targetSnapshot) as Partial<AppProductVo>;
    return {
      id: item.targetId,
      name: snapshot.name || '',
      price: Number(snapshot.price || 0),
      originalPrice: snapshot.originalPrice === undefined ? undefined : Number(snapshot.originalPrice),
      mainImage: snapshot.mainImage,
      categoryId: snapshot.categoryId,
      sales: snapshot.sales,
      rating: snapshot.rating,
    };
  } catch {
    return null;
  }
}

function toSnapshot(product: FavoriteItem | AppProductVo) {
  return JSON.stringify({
    id: product.id,
    name: product.name,
    price: product.price,
    originalPrice: product.originalPrice,
    mainImage: 'mainImage' in product ? product.mainImage : undefined,
    categoryId: product.categoryId,
    sales: product.sales,
    rating: product.rating,
  });
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshFavorites = async () => {
    if (!getToken()) {
      setFavorites([]);
      return;
    }
    setLoading(true);
    try {
      const rows = await userApi.favorites('Product');
      setFavorites(rows.map(parseFavorite).filter(Boolean) as FavoriteItem[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshFavorites();
  }, []);

  const isFavorite = (productId: ID) => {
    return favorites.some((item) => String(item.id) === String(productId));
  };

  const removeFavorite = async (productId: ID) => {
    await userApi.deleteFavorite('Product', productId);
    setFavorites((prev) => prev.filter((item) => String(item.id) !== String(productId)));
  };

  const toggleFavorite = async (product: FavoriteItem | AppProductVo) => {
    if (isFavorite(product.id)) {
      await removeFavorite(product.id);
      return;
    }
    await userApi.addFavorite({
      targetType: 'Product',
      targetId: product.id,
      targetSnapshot: toSnapshot(product),
    });
    await refreshFavorites();
  };

  return (
    <FavoritesContext.Provider value={{ favorites, loading, refreshFavorites, isFavorite, toggleFavorite, removeFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
