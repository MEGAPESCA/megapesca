import { notFound } from "next/navigation";
import { collection, catalogOptions, type CatalogParams } from "@/lib/store/catalog";
import { More, ProductGrid } from "../../catalog-ui";
import { Filters, filterQuery } from "../../filters";
import Link from "next/link";

export default async function Collection({ params, searchParams }: {
  params: Promise<{ handle: string }>; searchParams: Promise<CatalogParams>;
}) {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  const options = catalogOptions(query);
  const data = await collection(handle, options);
  if (!data) notFound();
  const path = `/store/collections/${data.handle}`;
  return (
    <section className="commerce-inner commerce-section">
      <nav className="commerce-crumb" aria-label="Ruta de la colección">
        <Link href="/store">Tienda</Link><span aria-hidden="true">/</span><span aria-current="page">{data.title}</span>
      </nav>
      <header className="commerce-collection-heading">
        <h1 className="commerce-heading">{data.title}</h1>
        {data.description && <p className="commerce-detail-description mt-4">{data.description}</p>}
      </header>
      <Filters path={path} options={options} />
      <ProductGrid products={data.products.nodes} />
      <More path={path} query={filterQuery(options)} cursor={data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null} />
    </section>
  );
}
