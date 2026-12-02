"use client";

import { useActionState, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { money, type Photo, type Variant } from "@/lib/store/types";
import { useStoreCart } from "./cart-state";
import { ProductImage } from "./catalog-ui";

export function Submit({ children, disabled }: { children: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button className="theme-gold-button disabled:opacity-60" disabled={pending || disabled}>{pending ? "Procesando…" : children}</button>;
}

const input = "rounded-md border border-border bg-background px-3 py-2";

function useCartMutation(add = false) {
  const router = useRouter();
  const { reload } = useStoreCart();
  return useActionState(async (_: string, form: FormData) => {
    try {
      const response = await fetch("/store/cart/data", { method: "POST", body: form });
      const result = await response.json() as { error?: string; notice?: string };
      if (!response.ok) return result.error ?? "No pudimos actualizar el carrito.";
      reload();
      if (add || result.notice) router.push(result.notice ? "/store/cart?notice=availability" : "/store/cart");
      return "";
    } catch {
      return "No pudimos actualizar el carrito. Intenta de nuevo.";
    }
  }, "");
}

export function ProductForm({ title, description, images, variants, initialVariant }: {
  title: string; description: string; images: Photo[]; variants: Variant[]; initialVariant?: string;
}) {
  const [id, setId] = useState(variants.find(v => v.id === initialVariant)?.id ?? variants.find(v => v.availableForSale)?.id ?? variants[0]?.id ?? "");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [message, action] = useCartMutation(true);
  const variant = variants.find(v => v.id === id);
  const activePhoto = photo ?? variant?.image ?? images[0] ?? null;
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  return (
    <div className="commerce-detail">
      <div className={images.length > 1 ? "commerce-gallery commerce-gallery-with-thumbnails" : "commerce-gallery"}>
        <div className="commerce-gallery-stage">
        {activePhoto ? <button type="button" className="commerce-gallery-open" onClick={() => { setZoom(true); dialog.current?.showModal(); }}>
          <ProductImage title={title} photo={activePhoto} large />
          <span className="mt-2 inline-flex items-center gap-2 text-sm"><Maximize2 size={15} aria-hidden /> Ampliar fotografía</span>
        </button> : <ProductImage title={title} photo={null} large />}
        </div>
        <dialog ref={dialog} className="commerce-zoom" aria-label="Fotografía ampliada" onClose={() => setZoom(false)}>
          <form method="dialog" className="mb-2 flex justify-end"><button className="theme-outline-button">Cerrar</button></form>
          {zoom && <ProductImage title={title} photo={activePhoto} large />}
        </dialog>
        {images.length > 1 && <div className="commerce-thumbnails">
          {images.map((image, index) => <button type="button" aria-label={`Foto ${index + 1}`}
            aria-pressed={activePhoto?.url === image.url} key={image.url}
            onClick={() => setPhoto(image)}><ProductImage title={`Foto ${index + 1}`} photo={image} thumbnail /></button>)}
        </div>}
      </div>
      <div className="commerce-buy">
        <h1 className="commerce-heading commerce-detail-title">{title}</h1>
        {variant && <p className="commerce-price commerce-buy-price" aria-live="polite">{money(variant.price)}</p>}
        <form action={action} className="commerce-buy-form">
          <input type="hidden" name="operation" value="add" />
          <label className="block">
            Variante
            <select className={`${input} commerce-variant mt-2 block w-full`} name="id" value={id}
              onChange={event => { setId(event.target.value); setPhoto(null); }}>
              {variants.map(v => <option value={v.id} key={v.id}>{v.title === "Default Title" ? "Única" : v.title}{v.availableForSale ? "" : " · Agotada"}</option>)}
            </select>
          </label>
          <p className="commerce-adjunct" aria-live="polite">{variant?.availableForSale ? "Disponible" : "Agotado"}</p>
          {variant && Number(variant.price.amount) === 0 && <p className="commerce-adjunct">Shopify registra esta variante con precio COP 0.</p>}
          <Submit disabled={!variant?.availableForSale}>Añadir al carrito</Submit>
          {message && <p role="alert">{message}</p>}
        </form>
        {description && <details open className="commerce-buy-details">
          <summary className="cursor-pointer font-semibold">Descripción y detalles</summary>
          <p className="commerce-detail-description mt-3">{description}</p>
        </details>}
      </div>
    </div>
  );
}

export function DiscountForm({ codes }: { codes: { code: string; applicable: boolean }[] }) {
  const [message, action] = useCartMutation();
  return (
    <form action={action} className="space-y-2 border-t border-border pt-3">
      <input type="hidden" name="operation" value="discount" />
      <label className="block">Código de descuento
        <input className={`${input} mt-1 block w-full`} name="code" maxLength={100} defaultValue={codes[0]?.code} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Submit>Aplicar código</Submit>
        {!!codes.length && <RemoveDiscount />}
      </div>
      {codes.map(({ code, applicable }) => <p role="status" key={code}>{code}: {applicable ? "aplicado" : "no aplicable a este carrito"}</p>)}
      {message && <p role="alert">{message}</p>}
    </form>
  );
}

function RemoveDiscount() {
  const { pending } = useFormStatus();
  return <button className="theme-outline-button" name="removeCode" value="1" disabled={pending}>Quitar código</button>;
}

export function LineForm({ id, quantity }: { id: string; quantity: number }) {
  const [message, action] = useCartMutation();
  const [removeMessage, remove] = useCartMutation();
  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <form action={action} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="operation" value="update" />
          <label className="block">
            Cantidad
            <input required className={`${input} block w-24`} type="number" min={1} max={99} name="quantity" defaultValue={quantity} />
          </label>
          <LineButton>Actualizar</LineButton>
        </form>
        <form action={remove}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="operation" value="remove" />
          <LineButton>Eliminar</LineButton>
        </form>
      </div>
      {(message || removeMessage) && <p role="alert">{message || removeMessage}</p>}
    </div>
  );
}

function LineButton({ children }: { children: string }) {
  const { pending } = useFormStatus();
  return <button className="theme-outline-button" disabled={pending}>{pending ? "Procesando…" : children}</button>;
}
