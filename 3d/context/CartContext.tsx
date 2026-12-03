"use client";
import React, { createContext, useContext, useReducer, useEffect, ReactNode, useState, useCallback } from "react";
import { Product, products } from "@/data/products";

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
  cartId: string; // unique per size+color combo
  backendCartItemId?: number;
}

export interface BackendCartItem {
  id: number;
  user_id: number;
  product_id: number;
  variant_id: number | null;
  quantity: number;
  created_at: string;
  updated_at: string;
  title: string;
  slug: string;
  price: number;
  compare_at_price: string | null;
  sku: string;
  product_stock: number;
  variant_size: string | null;
  variant_color: string | null;
  variant_stock: number | null;
  thumbnail_url: string;
  itemSubtotal: number;
  isOutOfStock: boolean;
  availableStock: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
}

type CartAction =
  | { type: "ADD_ITEM"; payload: CartItem }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { cartId: string; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "OPEN_CART" }
  | { type: "CLOSE_CART" }
  | { type: "TOGGLE_CART" }
  | { type: "HYDRATE"; payload: CartItem[] };

export function toNumericId(productId: string | number): number | null {
  if (typeof productId === "number") return productId;
  const num = parseInt(productId, 10);
  if (!isNaN(num) && String(num) === productId.trim()) return num;
  const digits = productId.replace(/\D/g, "");
  if (digits) {
    const parsed = parseInt(digits, 10);
    if (productId.toLowerCase().startsWith("w")) {
      return 6 + parsed;
    }
    return parsed;
  }
  return null;
}

function mapBackendCartItemToCartItem(item: BackendCartItem): CartItem {
  const matched = products.find(
    (p) => p.slug === item.slug || toNumericId(p.id) === item.product_id
  );
  const size = item.variant_size || (matched?.sizes?.[0] ?? "M");
  const color = item.variant_color || (matched?.colors?.[0]?.name ?? "Default");

  const product: Product = matched || {
    id: String(item.product_id),
    slug: item.slug || `product-${item.product_id}`,
    name: item.title,
    category: "men",
    subcategory: "jackets",
    price: Number(item.price),
    salePrice: item.compare_at_price ? Number(item.price) : undefined,
    images: [item.thumbnail_url || "/images/men-tee.jpg"],
    colors: [{ name: color, hex: "#0a0a0a" }],
    sizes: [size],
    description: item.title,
    details: [],
    tags: [],
    inStock: !item.isOutOfStock,
    rating: 4.8,
    reviews: 10,
  };

  return {
    product,
    size,
    color,
    quantity: item.quantity,
    cartId: `${product.id}-${size}-${color}`,
    backendCartItemId: item.id,
  };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.cartId === action.payload.cartId);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.cartId === action.payload.cartId
              ? {
                  ...i,
                  quantity: i.quantity + action.payload.quantity,
                  backendCartItemId: action.payload.backendCartItemId || i.backendCartItemId,
                }
              : i
          ),
          isOpen: true,
        };
      }
      return { ...state, items: [...state.items, action.payload], isOpen: true };
    }
    case "REMOVE_ITEM":
      return { ...state, items: state.items.filter((i) => i.cartId !== action.payload) };
    case "UPDATE_QUANTITY":
      if (action.payload.quantity <= 0) {
        return { ...state, items: state.items.filter((i) => i.cartId !== action.payload.cartId) };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.cartId === action.payload.cartId ? { ...i, quantity: action.payload.quantity } : i
        ),
      };
    case "CLEAR_CART":
      return { ...state, items: [] };
    case "OPEN_CART":
      return { ...state, isOpen: true };
    case "CLOSE_CART":
      return { ...state, isOpen: false };
    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen };
    case "HYDRATE":
      return { ...state, items: action.payload };
    default:
      return state;
  }
}

interface CartContextValue extends CartState {
  addItem: (product: Product, size: string, color: string, quantity?: number, variantId?: number) => Promise<void>;
  removeItem: (cartId: string) => Promise<void>;
  updateQuantity: (cartId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  itemCount: number;
  subtotal: number;
  loading: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [], isOpen: false });
  const [loading, setLoading] = useState(false);

  // Fetch Cart from backend via GET http://localhost:5000/api/v1/cart
  const fetchBackendCart = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride || (typeof window !== "undefined" ? localStorage.getItem("klub_token") : null);
    if (!token) return;

    try {
      setLoading(true);
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
      const res = await fetch(`${backendUrl}/api/v1/cart`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data?.success && Array.isArray(data?.data?.items)) {
        const mappedItems: CartItem[] = data.data.items.map((it: BackendCartItem) =>
          mapBackendCartItemToCartItem(it)
        );

        dispatch({ type: "HYDRATE", payload: mappedItems });
      }
    } catch (err) {
      console.warn("Backend cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Hydrate from localStorage on initial client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("klub-cart");
      if (stored) {
        const items = JSON.parse(stored) as CartItem[];
        dispatch({ type: "HYDRATE", payload: items });
      }
    } catch {}
  }, []);

  // Sync with backend on initial mount if authenticated
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    if (token) {
      fetchBackendCart(token);
    }

    const handleAuthChange = () => {
      const currentToken = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
      if (currentToken) {
        fetchBackendCart(currentToken);
      }
    };

    window.addEventListener("auth-change", handleAuthChange);
    return () => {
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, [fetchBackendCart]);

  // Persist state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("klub-cart", JSON.stringify(state.items));
    } catch {}
  }, [state.items]);

  // POST http://localhost:5000/api/v1/cart
  const addItem = async (product: Product, size: string, color: string, quantity = 1, variantId?: number) => {
    const cartId = `${product.id}-${size}-${color}`;
    // Optimistic local add
    dispatch({ type: "ADD_ITEM", payload: { product, size, color, quantity, cartId } });

    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    const numProductId = toNumericId(product.id) || 1;

    if (token) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
        const body: Record<string, any> = {
          productId: numProductId,
          quantity,
        };
        if (variantId) {
          body.variantId = variantId;
        }

        const res = await fetch(`${backendUrl}/api/v1/cart`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify(body),
        });

        const data = await res.json();
        if (data?.success && Array.isArray(data?.data?.items)) {
          const mappedItems: CartItem[] = data.data.items.map((it: BackendCartItem) =>
            mapBackendCartItemToCartItem(it)
          );
          dispatch({ type: "HYDRATE", payload: mappedItems });
        }
      } catch (err) {
        console.warn("Backend cart addItem error:", err);
      }
    }
  };

  // PUT http://localhost:5000/api/v1/cart/:cartItemId
  const updateQuantity = async (cartId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(cartId);
      return;
    }

    const item = state.items.find((i) => i.cartId === cartId);
    dispatch({ type: "UPDATE_QUANTITY", payload: { cartId, quantity } });

    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    if (token && item) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
        const cartItemId = item.backendCartItemId || toNumericId(item.product.id) || 1;

        const res = await fetch(`${backendUrl}/api/v1/cart/${cartItemId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({ quantity }),
        });

        const data = await res.json();
        if (data?.success && Array.isArray(data?.data?.items)) {
          const mappedItems: CartItem[] = data.data.items.map((it: BackendCartItem) =>
            mapBackendCartItemToCartItem(it)
          );
          dispatch({ type: "HYDRATE", payload: mappedItems });
        }
      } catch (err) {
        console.warn("Backend cart updateQuantity error:", err);
      }
    }
  };

  // DELETE http://localhost:5000/api/v1/cart/:cartItemId
  const removeItem = async (cartId: string) => {
    const item = state.items.find((i) => i.cartId === cartId);
    dispatch({ type: "REMOVE_ITEM", payload: cartId });

    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    if (token && item) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
        const cartItemId = item.backendCartItemId || toNumericId(item.product.id) || 1;

        const res = await fetch(`${backendUrl}/api/v1/cart/${cartItemId}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (data?.success && Array.isArray(data?.data?.items)) {
          const mappedItems: CartItem[] = data.data.items.map((it: BackendCartItem) =>
            mapBackendCartItemToCartItem(it)
          );
          dispatch({ type: "HYDRATE", payload: mappedItems });
        }
      } catch (err) {
        console.warn("Backend cart removeItem error:", err);
      }
    }
  };

  // DELETE http://localhost:5000/api/v1/cart
  const clearCart = async () => {
    dispatch({ type: "CLEAR_CART" });
    try {
      localStorage.removeItem("klub-cart");
    } catch {}

    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    if (token) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
        await fetch(`${backendUrl}/api/v1/cart`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.warn("Backend cart clear error:", err);
      }
    }
  };

  const refreshCart = async () => {
    await fetchBackendCart();
  };

  const openCart = () => dispatch({ type: "OPEN_CART" });
  const closeCart = () => dispatch({ type: "CLOSE_CART" });
  const toggleCart = () => dispatch({ type: "TOGGLE_CART" });

  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = state.items.reduce(
    (sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        refreshCart,
        openCart,
        closeCart,
        toggleCart,
        itemCount,
        subtotal,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
