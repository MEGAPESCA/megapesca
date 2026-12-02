import { notFound } from "next/navigation";
import { collection, catalogOptions, type CatalogParams } from "@/lib/store/catalog";
import { More, ProductGrid } from "../../catalog-ui";
import { Filters, filterQuery } from "../../filters";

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
      <h1 className="commerce-heading mb-5">{data.title}</h1>
      {data.description && <p className="mb-5 text-muted-foreground">{data.description}</p>}
      <Filters path={path} options={options} />
      <ProductGrid products={data.products.nodes} />
      <More path={path} query={filterQuery(options)} cursor={data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null} />
    </section>
  );
}
