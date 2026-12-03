"use client";
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useMemo,
  ReactNode,
} from "react";
import { products } from "@/data/products";

export interface BackendWishlistItem {
  wishlist_id: number;
  added_at: string;
  id: number;
  title: string;
  slug: string;
  description: string;
  price: string;
  compare_at_price: string | null;
  gender: string;
  is_featured: number;
  is_drop: number;
  stock_quantity: number;
  category_name: string;
  category_slug: string;
  thumbnail_url: string;
}

interface WishlistState {
  ids: string[];
}

type WishlistAction =
  | { type: "TOGGLE"; payload: string }
  | { type: "ADD_MULTIPLE"; payload: string[] }
  | { type: "REMOVE_MULTIPLE"; payload: string[] }
  | { type: "HYDRATE"; payload: string[] };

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

function wishlistReducer(state: WishlistState, action: WishlistAction): WishlistState {
  switch (action.type) {
    case "TOGGLE":
      return {
        ids: state.ids.includes(action.payload)
          ? state.ids.filter((id) => id !== action.payload)
          : [...state.ids, action.payload],
      };
    case "ADD_MULTIPLE": {
      const set = new Set([...state.ids, ...action.payload]);
      return { ids: Array.from(set) };
    }
    case "REMOVE_MULTIPLE": {
      const toRemove = new Set(action.payload);
      return { ids: state.ids.filter((id) => !toRemove.has(id)) };
    }
    case "HYDRATE":
      return { ids: Array.from(new Set(action.payload)) };
    default:
      return state;
  }
}

interface WishlistContextValue extends WishlistState {
  backendItems: BackendWishlistItem[];
  toggle: (productId: string | number) => Promise<void>;
  isWishlisted: (productId: string | number) => boolean;
  refreshWishlist: () => Promise<void>;
  clearWishlist: () => Promise<void>;
  count: number;
  loading: boolean;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wishlistReducer, { ids: [] });
  const [backendItems, setBackendItems] = useState<BackendWishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load initial cached IDs from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("klub-wishlist");
      if (stored) {
        dispatch({ type: "HYDRATE", payload: JSON.parse(stored) });
      }
    } catch {}
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("klub-wishlist", JSON.stringify(state.ids));
    } catch {}
  }, [state.ids]);

  // Fetch wishlist from backend via GET http://localhost:5000/api/v1/wishlist
  const fetchBackendWishlist = async (tokenOverride?: string) => {
    const token = tokenOverride || (typeof window !== "undefined" ? localStorage.getItem("klub_token") : null);
    if (!token) return;

    try {
      setLoading(true);
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
      const res = await fetch(`${backendUrl}/api/v1/wishlist`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data?.success && Array.isArray(data?.data?.items)) {
        setBackendItems(data.data.items);
        const resolvedIds: string[] = [];

        data.data.items.forEach((item: BackendWishlistItem) => {
          resolvedIds.push(String(item.id));
          const matched = products.find(
            (p) => p.slug === item.slug || toNumericId(p.id) === item.id
          );
          if (matched) {
            resolvedIds.push(matched.id);
          }
        });

        dispatch({
          type: "HYDRATE",
          payload: Array.from(new Set([...state.ids, ...resolvedIds])),
        });
      }
    } catch (err) {
      console.warn("Backend wishlist fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Sync with backend on initial mount and on auth change
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    if (token) {
      fetchBackendWishlist(token);
    }

    const handleAuthChange = () => {
      const currentToken = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
      if (currentToken) {
        fetchBackendWishlist(currentToken);
      } else {
        setBackendItems([]);
      }
    };

    window.addEventListener("auth-change", handleAuthChange);
    return () => {
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, []);

  const isWishlisted = (productId: string | number): boolean => {
    const strId = String(productId);
    const numId = toNumericId(productId);
    const matched = products.find(
      (p) => p.id === strId || (numId !== null && toNumericId(p.id) === numId)
    );
    if (matched && state.ids.includes(matched.id)) return true;
    if (state.ids.includes(strId)) return true;
    if (numId !== null && state.ids.includes(String(numId))) return true;
    return false;
  };

  const toggle = async (productId: string | number) => {
    const strId = String(productId);
    const numId = toNumericId(productId);
    const currentlyWishlisted = isWishlisted(strId);

    const idsToToggle = new Set<string>([strId]);
    if (numId !== null) idsToToggle.add(String(numId));

    const matched = products.find((p) => p.id === strId || toNumericId(p.id) === numId);
    if (matched) {
      idsToToggle.add(matched.id);
      const mNum = toNumericId(matched.id);
      if (mNum !== null) idsToToggle.add(String(mNum));
    }

    if (currentlyWishlisted) {
      dispatch({ type: "REMOVE_MULTIPLE", payload: Array.from(idsToToggle) });
    } else {
      dispatch({ type: "ADD_MULTIPLE", payload: Array.from(idsToToggle) });
    }

    // Backend synchronization
    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    const targetNumericId = numId || (matched ? toNumericId(matched.id) : null);

    if (token && targetNumericId) {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
      try {
        if (currentlyWishlisted) {
          // DELETE http://localhost:5000/api/v1/wishlist/:productId
          await fetch(`${backendUrl}/api/v1/wishlist/${targetNumericId}`, {
            method: "DELETE",
            headers: {
              "Authorization": `Bearer ${token}`,
            },
          });
        } else {
          // POST http://localhost:5000/api/v1/wishlist
          await fetch(`${backendUrl}/api/v1/wishlist`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ productId: targetNumericId }),
          });
        }
        await fetchBackendWishlist(token);
      } catch (err) {
        console.warn("Backend wishlist sync error:", err);
      }
    }
  };

  const clearWishlist = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("klub_token") : null;
    const currentIds = [...state.ids];
    dispatch({ type: "HYDRATE", payload: [] });
    try {
      localStorage.removeItem("klub-wishlist");
    } catch {}

    if (token) {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
      const processed = new Set<number>();
      for (const id of currentIds) {
        const numId = toNumericId(id);
        if (numId && !processed.has(numId)) {
          processed.add(numId);
          try {
            await fetch(`${backendUrl}/api/v1/wishlist/${numId}`, {
              method: "DELETE",
              headers: { "Authorization": `Bearer ${token}` },
            });
          } catch {}
        }
      }
      fetchBackendWishlist(token);
    }
  };

  const refreshWishlist = async () => {
    await fetchBackendWishlist();
  };

  // Compute unique product count without duplicates
  const uniqueCount = useMemo(() => {
    const seen = new Set<string>();
    state.ids.forEach((id) => {
      const matched = products.find((p) => p.id === id || toNumericId(p.id) === toNumericId(id));
      if (matched) {
        seen.add(matched.id);
      } else {
        seen.add(id);
      }
    });
    return seen.size;
  }, [state.ids]);

  return (
    <WishlistContext.Provider
      value={{
        ...state,
        backendItems,
        toggle,
        isWishlisted,
        refreshWishlist,
        clearWishlist,
        count: uniqueCount,
        loading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
