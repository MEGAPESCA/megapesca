"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { money } from "@/lib/store/types";
import { useStoreCart } from "../cart-state";
import { DiscountForm, LineForm, Submit } from "../forms";
import { ProductImage } from "../catalog-ui";

export default function Cart() {
  return <section className="commerce-inner commerce-section"><Suspense fallback={<p role="status">Cargando carrito…</p>}><CartContent /></Suspense></section>;
}

function CartContent() {
  const notice = useSearchParams().get("notice");
  const { cart, pending, failed, reload } = useStoreCart();
  return (
    <>
      <h1 className="commerce-heading mb-8">Carrito</h1>
      {notice === "checkout" && <p role="alert">No pudimos abrir el checkout. Revisa el carrito e intenta de nuevo.</p>}
      {notice === "availability" && <p role="status">Shopify ajustó el carrito. Revisa las cantidades y el total.</p>}
      {pending ? <p role="status">Cargando carrito…</p> : failed ? (
        <div><p role="alert">No pudimos cargar el carrito.</p><button className="theme-outline-button" onClick={reload}>Reintentar</button></div>
      ) : !cart?.totalQuantity ? <p>Tu carrito está vacío. <Link className="underline" href="/store">Ver productos</Link></p> : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(310px,1fr)]">
          <section aria-label="Artículos">
            <ul className="divide-y divide-border">
              {cart.lines.nodes.map(line => (
                <li className="grid grid-cols-[68px_minmax(0,1fr)] items-start gap-4 py-4 sm:grid-cols-[108px_minmax(0,1fr)]" key={line.id}>
                  <ProductImage photo={line.merchandise.image} title={line.merchandise.product.title} />
                  <div className="min-w-0 space-y-2">
                  <Link className="font-semibold hover:underline" href={`/store/products/${line.merchandise.product.handle}`}>{line.merchandise.product.title}</Link>
                  <p>{line.merchandise.title === "Default Title" ? "" : `${line.merchandise.title} · `}{money(line.cost.totalAmount)}</p>
                  <LineForm key={line.quantity} id={line.id} quantity={line.quantity} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <aside className="commerce-summary h-fit space-y-4">
            <h2 className="text-lg font-semibold">Resumen</h2>
            <p>Subtotal: {money(cart.cost.subtotalAmount)}</p>
            <p className="font-semibold">Total estimado: {money(cart.cost.totalAmount)}</p>
            <p className="text-sm text-muted-foreground">Shopify confirma el importe final y el envío al pagar.</p>
            <DiscountForm key={cart.discountCodes.map(code => code.code).join(",")} codes={cart.discountCodes} />
            <form action="/store/cart/data" method="post">
              <input type="hidden" name="operation" value="checkout" />
              <Submit>Continuar al pago</Submit>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
