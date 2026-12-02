import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { cursor, home } from "@/lib/store/catalog";
import { More, ProductGrid } from "./catalog-ui";

export default async function Store({ searchParams }: { searchParams: Promise<{ after?: string }> }) {
  const { collections, products } = await home(cursor((await searchParams).after));
  return (
    <>
      <section className="commerce-hero" aria-labelledby="store-title">
        <Image src="/launch/heroviajes2.jpg" alt="Pescador deportivo sostiene su captura junto al agua" fill priority sizes="100vw" />
        <div className="commerce-inner commerce-hero-copy">
          <h1 id="store-title" className="commerce-title">El agua <br />marca el rumbo.</h1>
          <p>Equipo para la pesca deportiva, desde el primer lance hasta la próxima expedición.</p>
          <Link className="commerce-cta" href="#collections">Explorar colecciones <ArrowDown size={17} aria-hidden /></Link>
          <Link className="commerce-hero-link" href="/store/collections/pesca">Ver señuelos <ArrowUpRight size={17} aria-hidden /></Link>
        </div>
      </section>
      <section id="collections" className="commerce-inner commerce-section" aria-labelledby="collection-title">
        <h2 id="collection-title" className="commerce-heading">Explora por colección</h2>
        <ul className="commerce-collections">
          {collections.nodes.map(item => {
            const photo = item.image ?? item.products.nodes.find(product => product.featuredImage)?.featuredImage;
            return <li key={item.handle}>
              <Link className="commerce-category" href={`/store/collections/${item.handle}`}>
                <div className="commerce-category-image">
                  {photo && <Image fill src={photo.url} alt="" sizes="(max-width: 700px) 48vw, 24vw" className={item.image ? "object-cover" : "object-contain"} />}
                </div>
                <span>{item.title}<ArrowUpRight size={17} aria-hidden /></span>
              </Link>
            </li>;
          })}
        </ul>
        <More path="/store" cursor={collections.pageInfo.endCursor && collections.pageInfo.hasNextPage ? collections.pageInfo.endCursor : null} />
      </section>
      <section className="commerce-inner commerce-section commerce-selection">
        <div className="commerce-section-heading">
          <h2 className="commerce-heading">Selección Megapesca</h2>
          <Link className="commerce-text-link" href="/store/search">Buscar en el catálogo <ArrowUpRight size={17} aria-hidden /></Link>
        </div>
        <ProductGrid products={products.nodes} />
      </section>
    </>
  );
}
