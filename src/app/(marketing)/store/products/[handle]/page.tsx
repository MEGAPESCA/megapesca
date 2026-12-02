import { notFound } from "next/navigation";
import { cursor, product, productDescription, recommendations } from "@/lib/store/catalog";
import { More, ProductGrid } from "../../catalog-ui";
import Link from "next/link";
import { ProductForm } from "../../forms";

export default async function Product({ params, searchParams }: {
  params: Promise<{ handle: string }>; searchParams: Promise<{ after?: string; variant?: string }>;
}) {
  const [{ handle }, { after, variant }] = await Promise.all([params, searchParams]);
  const initialVariant = typeof variant === "string" && /^\d+$/.test(variant) ? `gid://shopify/ProductVariant/${variant}` : undefined;
  const [data, related] = await Promise.all([
    product(handle, cursor(after)),
    recommendations(handle).catch(() => []),
  ]);
  if (!data) notFound();
  return (
    <section className="commerce-inner commerce-section commerce-product-page">
      <nav className="commerce-crumb" aria-label="Ruta de la ficha">
        <Link href="/store">Tienda</Link><span aria-hidden="true">/</span><span aria-current="page">{data.title}</span>
      </nav>
      <ProductForm key={`${after ?? ""}:${initialVariant ?? ""}`} initialVariant={initialVariant} title={data.title} description={productDescription(data.descriptionHtml, data.description)} images={data.images.nodes}
        variants={data.variants.nodes} />
      <More path={`/store/products/${handle}`} cursor={data.variants.pageInfo.hasNextPage ? data.variants.pageInfo.endCursor : null} />
      {!!related.length && <section className="commerce-selection mt-12 pt-8" aria-labelledby="related">
        <h2 id="related" className="commerce-heading mb-6">También te puede interesar</h2>
        <ProductGrid products={related} />
      </section>}
    </section>
  );
}
