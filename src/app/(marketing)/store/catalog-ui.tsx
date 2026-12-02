import Image from "next/image";
import Link from "next/link";
import { money, type Card, type Photo } from "@/lib/store/types";

export function ProductImage({ photo, title, large = false, thumbnail = false }: {
  photo: Photo | null; title: string; large?: boolean; thumbnail?: boolean;
}) {
  return (
    <div className="commerce-product-image">
      {photo && <Image fill src={photo.url} alt={photo.altText || title}
        sizes={thumbnail ? "88px" : large ? "(max-width: 900px) 94vw, 57vw" : "(max-width: 700px) 48vw, (max-width: 1200px) 32vw, 29vw"} className="object-contain" />}
    </div>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  if (!products.length) return <p>No hay productos en esta página.</p>;
  return (
    <ul className="commerce-products">
      {products.map(item => {
        const { minVariantPrice, maxVariantPrice } = item.priceRange;
        const range = Number(minVariantPrice.amount) !== Number(maxVariantPrice.amount);
        return (
        <li key={item.handle} className="min-w-0">
          <Link className="commerce-product" href={`/store/products/${item.handle}`}>
            <ProductImage photo={item.featuredImage} title={item.title} />
            <h3 className="commerce-product-name">{item.title}</h3>
            <p className="commerce-price">{money(minVariantPrice)}{range && ` – ${money(maxVariantPrice)}`}</p>
            <p className="commerce-adjunct">{!item.availableForSale ? "Agotado" : item.variantsCount.count > 1 ? `${item.variantsCount.count} variantes` : "Disponible"}</p>
          </Link>
        </li>
      ); })}
    </ul>
  );
}

export function More({ path, cursor, query }: { path: string; cursor: string | null; query?: string }) {
  if (!cursor) return null;
  const params = new URLSearchParams(query);
  params.set("after", cursor);
  return <Link className="theme-outline-button mt-5 inline-flex" href={`${path}?${params}`}>Siguiente página</Link>;
}
