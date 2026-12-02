import "server-only";

import { cookies } from "next/headers";
import { cartCookie, mutateCart, readCart } from "@/lib/store/cart";
import { shop } from "@/lib/store/client";

export async function changeCart(form: FormData): Promise<{ error?: string; notice?: string }> {
  const operation = form.get("operation");
  if (operation === "discount") return changeDiscount(form.get("removeCode") === "1" ? "" : form.get("code"));
  const id = form.get("id");
  const quantity = operation === "remove" ? 1 : Number(form.get("quantity") ?? 1);
  if (typeof id !== "string" || id.length > 500 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return { error: "Revisa la variante y la cantidad." };
  }
  if (operation === "add" ? !/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id) :
      !["update", "remove"].includes(String(operation)) || !id.startsWith("gid://shopify/CartLine/")) {
    return { error: "La selección no es válida." };
  }
  let warning = false;
  try {
    const jar = await cookies();
    const cartId = jar.get(cartCookie)?.value;
    const existing = cartId ? await readCart() : null;
    if (operation !== "add" && !existing) return { error: "El carrito venció. Vuelve a añadir el producto." };
    if (operation === "add" && existing && existing.lines.nodes.length >= 40 &&
      !existing.lines.nodes.some(line => line.merchandise.id === id)) {
      return { error: "El carrito admite hasta 40 artículos distintos." };
    }
    const lines = [{ merchandiseId: id, quantity }];
    const result = operation === "add"
      ? existing
        ? await mutateCart("cartLinesAdd", { cartId, lines })
        : await mutateCart("cartCreate", { input: { lines, buyerIdentity: { countryCode: "CO" } } })
      : operation === "update"
        ? await mutateCart("cartLinesUpdate", { cartId, lines: [{ id, quantity }] })
        : await mutateCart("cartLinesRemove", { cartId, lineIds: [id] });
    if (!result.cart || result.userErrors.length) return { error: "Shopify no pudo cambiar el carrito. Revisa disponibilidad y cantidad." };
    warning = Boolean(result.warnings?.length);
    jar.set(cartCookie, result.cart.id, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/store",
      maxAge: 60 * 60 * 24 * 14,
    });
  } catch {
    return { error: "No pudimos actualizar el carrito. Intenta de nuevo." };
  }
  return warning ? { notice: "availability" } : {};
}

async function changeDiscount(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || value.trim().length > 100) return { error: "Revisa el código." };
  try {
    const cart = await readCart();
    if (!cart?.totalQuantity) return { error: "Añade un artículo antes de aplicar un código." };
    const code = value.trim();
    const result = await mutateCart("cartDiscountCodesUpdate", { cartId: cart.id, discountCodes: code ? [code] : [] });
    if (!result.cart || result.userErrors.length) return { error: "Shopify no pudo actualizar el descuento." };
    return {};
  } catch {
    return { error: "No pudimos actualizar el descuento. Intenta de nuevo." };
  }
}
export async function checkout(): Promise<URL | null> {
  let destination: URL | undefined;
  try {
    const cart = await readCart();
    if (cart?.totalQuantity) destination = new URL(cart.checkoutUrl);
  } catch {
    // Surface a generic error without leaking the checkout URL.
  }
  if (!destination || destination.protocol !== "https:" ||
      ![shop, "store.megapesca.co", "checkout.shopify.com", "shop.app"].includes(destination.host)) {
    return null;
  }
  return destination;
}
