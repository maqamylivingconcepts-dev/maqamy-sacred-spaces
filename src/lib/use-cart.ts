import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { tr } from "@/lib/i18n";
import { collectionDisplayName } from "@/lib/maqamy-products";

import { supabase } from "@/integrations/supabase/client";

export type CartItem = {
  id: string;
  collection: string;
  package: string;
  quantity: number;
  unit_price: number;
};

/*
 * Guests can build a cart before signing in. It lives on this device and is
 * moved into their account the moment they sign in or register; checkout
 * still requires an account and always re-prices from the products table.
 */
const GUEST_KEY = "maqamy-guest-cart";
const GUEST_EVENT = "maqamy-guest-cart-change";
const MAX_QTY = 10;

function readGuest(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY);
    const list = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(list) ? list.filter((i) => i && typeof i.collection === "string" && typeof i.package === "string" && i.quantity > 0) : [];
  } catch { return []; }
}
function writeGuest(items: CartItem[]) {
  try {
    if (items.length) window.localStorage.setItem(GUEST_KEY, JSON.stringify(items));
    else window.localStorage.removeItem(GUEST_KEY);
  } catch { /* storage unavailable */ }
  window.dispatchEvent(new Event(GUEST_EVENT));
}

/** Move a guest cart into the signed-in customer's saved cart, then clear it. */
async function mergeGuestCart(userId: string) {
  const guest = readGuest();
  if (!guest.length) return;
  const { data: saved } = await supabase.from("cart_items").select("collection, package, quantity").eq("user_id", userId);
  for (const item of guest) {
    const existing = saved?.find((s) => s.collection === item.collection && s.package === item.package);
    const { error } = await supabase.from("cart_items").upsert({
      user_id: userId,
      collection: item.collection,
      package: item.package,
      quantity: Math.min((existing?.quantity ?? 0) + item.quantity, MAX_QTY),
      unit_price: item.unit_price,
    }, { onConflict: "user_id,collection,package" });
    if (error) return; // keep the guest cart so nothing is lost; try again next sign-in
  }
  writeGuest([]);
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCart = useCallback(async (id: string) => {
    await mergeGuestCart(id);
    const { data, error } = await supabase
      .from("cart_items")
      .select("id, collection, package, quantity, unit_price")
      .eq("user_id", id)
      .order("created_at", { ascending: true });
    if (error) {
      toast.error(tr("Your cart could not be loaded.", "Troli anda tidak dapat dimuatkan."));
      return;
    }
    setCart((data ?? []) as CartItem[]);
  }, []);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setUserId(data.user?.id ?? null);
      if (data.user) await loadCart(data.user.id);
      else setCart(readGuest());
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUserEmail(session?.user.email ?? null);
      setUserId(session?.user.id ?? null);
      if (session?.user) void loadCart(session.user.id);
      else setCart(readGuest());
    });
    return () => listener.subscription.unsubscribe();
  }, [loadCart]);

  // Keep every cart on the page (e.g. the header count) in step with guest changes.
  useEffect(() => {
    if (userId) return;
    const sync = () => setCart(readGuest());
    window.addEventListener(GUEST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(GUEST_EVENT, sync); window.removeEventListener("storage", sync); };
  }, [userId]);

  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.unit_price * item.quantity, 0), [cart]);

  const addToCart = useCallback(async (collection: string, packageName: string) => {
    const { data: selected } = await supabase.from("products").select("price, stock").eq("collection", collection).eq("package", packageName).eq("active", true).maybeSingle();
    if (!selected || selected.stock < 1) { toast.error(tr("This product is currently out of stock.", "Produk ini kehabisan stok buat masa ini.")); return false; }
    const existing = cart.find((item) => item.collection === collection && item.package === packageName);
    const quantity = Math.min((existing?.quantity ?? 0) + 1, selected.stock, MAX_QTY);
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const { error } = await supabase.from("cart_items").upsert({
        user_id: data.user.id,
        collection,
        package: packageName,
        quantity,
        unit_price: selected.price,
      }, { onConflict: "user_id,collection,package" });
      if (error) {
        toast.error(tr("This item could not be added.", "Item ini tidak dapat ditambah."));
        return false;
      }
      await loadCart(data.user.id);
    } else {
      const guest = readGuest();
      const next = guest.some((i) => i.collection === collection && i.package === packageName)
        ? guest.map((i) => i.collection === collection && i.package === packageName ? { ...i, quantity, unit_price: selected.price } : i)
        : [...guest, { id: `guest-${collection}-${packageName}`, collection, package: packageName, quantity, unit_price: selected.price }];
      writeGuest(next);
      setCart(next);
    }
    toast.success(tr(`${collectionDisplayName(collection)} ${packageName} added to cart.`, `${collectionDisplayName(collection)} ${packageName} ditambah ke troli.`));
    return true;
  }, [cart, loadCart]);

  const updateQuantity = useCallback(async (item: CartItem, quantity: number) => {
    if (!userId) {
      const next = quantity < 1
        ? readGuest().filter((i) => i.id !== item.id)
        : readGuest().map((i) => i.id === item.id ? { ...i, quantity: Math.min(quantity, MAX_QTY) } : i);
      writeGuest(next);
      setCart(next);
      return;
    }
    if (quantity < 1) {
      const { error } = await supabase.from("cart_items").delete().eq("id", item.id);
      if (error) {
        toast.error(tr("This item could not be removed.", "Item ini tidak dapat dibuang."));
        return;
      }
      setCart((items) => items.filter((current) => current.id !== item.id));
      return;
    }
    const nextQuantity = Math.min(quantity, MAX_QTY);
    const { error } = await supabase.from("cart_items").update({ quantity: nextQuantity }).eq("id", item.id);
    if (error) {
      toast.error(tr("Cart quantity could not be updated.", "Kuantiti troli tidak dapat dikemas kini."));
      return;
    }
    setCart((items) => items.map((current) => current.id === item.id ? { ...current, quantity: nextQuantity } : current));
  }, [userId]);

  const removeItem = useCallback(async (id: string) => {
    if (!userId) {
      const next = readGuest().filter((i) => i.id !== id);
      writeGuest(next);
      setCart(next);
      return;
    }
    const { error } = await supabase.from("cart_items").delete().eq("id", id);
    if (error) {
      toast.error(tr("This item could not be removed.", "Item ini tidak dapat dibuang."));
      return;
    }
    setCart((items) => items.filter((item) => item.id !== id));
  }, [userId]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setUserId(null);
    setCart([]);
    toast.success(tr("Signed out.", "Telah log keluar."));
  }, []);

  const reload = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) await loadCart(data.user.id);
  }, [loadCart]);

  return { cart, userEmail, loading, itemCount, total, addToCart, updateQuantity, removeItem, signOut, reload };
}
