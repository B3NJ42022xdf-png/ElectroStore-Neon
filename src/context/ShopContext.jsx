import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [compare, setCompare] = useState([]);

  const loadCart = useCallback(async () => {
    if (!user) { setCart(null); return; }
    try { const { data } = await api.get("/cart"); setCart(data.cart); } catch { setCart(null); }
  }, [user]);

  const loadFavorites = useCallback(async () => {
    if (!user) { setFavorites([]); return; }
    try { const { data } = await api.get("/favorites"); setFavorites(data.items || []); } catch { setFavorites([]); }
  }, [user]);

  useEffect(() => { loadCart(); loadFavorites(); }, [loadCart, loadFavorites]);

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post("/cart/items", { productId, quantity });
    setCart(data.cart);
  };
  const updateCartItem = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
    setCart(data.cart);
  };
  const removeCartItem = async (itemId) => {
    const { data } = await api.delete(`/cart/items/${itemId}`);
    setCart(data.cart);
  };
  const clearCart = async () => { const { data } = await api.delete("/cart"); setCart(data.cart); };

  const toggleFavorite = async (productId) => {
    const { data } = await api.post("/favorites/toggle", { productId });
    await loadFavorites();
    return data.liked;
  };
  const isFavorite = (productId) => favorites.some((f) => f.productId === productId || f.product?.id === productId);

  const toggleCompare = (product) => {
    setCompare((prev) => {
      if (prev.find((p) => p.id === product.id)) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 4) return prev;
      return [...prev, product];
    });
  };
  const removeCompare = (id) => setCompare((p) => p.filter((x) => x.id !== id));
  const clearCompare = () => setCompare([]);

  const cartCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) || 0;

  return (
    <ShopContext.Provider value={{ cart, cartCount, loadCart, addToCart, updateCartItem, removeCartItem, clearCart, favorites, loadFavorites, toggleFavorite, isFavorite, compare, toggleCompare, removeCompare, clearCompare }}>
      {children}
    </ShopContext.Provider>
  );
}

export const useShop = () => useContext(ShopContext);
