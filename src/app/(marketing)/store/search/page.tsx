import { catalogOptions, search, type CatalogParams } from "@/lib/store/catalog";
import { More, ProductGrid } from "../catalog-ui";
import { Filters, filterQuery } from "../filters";

export default async function SearchPage({ searchParams }: { searchParams: Promise<CatalogParams> }) {
  const options = catalogOptions(await searchParams);
  const results = options.q ? await search(options) : null;
  return (
    <section className="commerce-inner commerce-section">
      <h1 className="commerce-heading mb-6">Buscar productos</h1>
      <Filters path="/store/search" options={options} search />
      {results ? <>
        <h2 className="mb-3 text-xl font-semibold">Resultados para «{options.q}»</h2>
        <ProductGrid products={results.nodes} />
        <More path="/store/search" query={filterQuery(options)} cursor={results.pageInfo.hasNextPage ? results.pageInfo.endCursor : null} />
      </> : <p>Escribe el nombre o tipo de producto que buscas.</p>}
    </section>
  );
}
