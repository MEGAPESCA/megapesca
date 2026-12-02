import { context, storefront } from "./client";
import type { Card, Connection, Photo, Variant } from "./types";

const card = "handle title availableForSale variantsCount { count } featuredImage { url altText } priceRange { minVariantPrice { amount currencyCode } maxVariantPrice { amount currencyCode } }";
const pageInfo = "pageInfo { hasNextPage endCursor }";
export type CatalogParams = { after?: string; q?: string; sort?: string; available?: string; min?: string; max?: string };
const sortOptions = ["price-asc", "price-desc"] as const;

export function catalogOptions(params: CatalogParams) {
  const sort = sortOptions.find(value => value === params.sort);
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const price = (value: string | undefined) => typeof value === "string" && /^\d{1,9}$/.test(value) ? Number(value) : undefined;
  const min = price(params.min);
  const max = price(params.max);
  const available = params.available === "1";
  const range = (min !== undefined || max !== undefined) && (min ?? 0) <= (max ?? Infinity) ? { min, max } : undefined;
  const filters = [...(available ? [{ available: true }] : []), ...(range ? [{ price: range }] : [])];
  return { q, sort, available, range, filters, after: cursor(params.after) };
}
type Collection = { handle: string; title: string; image: Photo | null };

export function home(after: string | null) {
  return storefront<{ collections: Connection<Collection & { products: { nodes: { featuredImage: Photo | null }[] } }>; products: Connection<Card> }>(
    `query($after: String) ${context} {
      collections(first: 12, after: $after) {
        nodes { handle title image { url altText }
          products(first: 4) { nodes { featuredImage { url altText } } }
        } ${pageInfo}
      }
      products(first: 8) { nodes { ${card} } ${pageInfo} }
    }`, { after }, true);
}

export async function collection(handle: string, options: ReturnType<typeof catalogOptions>) {
  const { after, filters, sort } = options;
  const data = await storefront<{ collection: (Collection & { description: string; products: Connection<Card> }) | null }>(
    `query($handle: String!, $after: String, $filters: [ProductFilter!], $sort: ProductCollectionSortKeys, $reverse: Boolean) ${context} {
      collection(handle: $handle) { handle title description image { url altText }
        products(first: 16, after: $after, filters: $filters, sortKey: $sort, reverse: $reverse) { nodes { ${card} } ${pageInfo} }
      }
    }`, { handle, after, filters, sort: sort ? "PRICE" : "COLLECTION_DEFAULT", reverse: sort === "price-desc" }, true);
  return data.collection;
}

export async function search(options: ReturnType<typeof catalogOptions>) {
  const { q, after, filters, sort } = options;
  const data = await storefront<{ search: Connection<Card> }>(
    `query($q: String!, $after: String, $filters: [ProductFilter!], $sort: SearchSortKeys, $reverse: Boolean) ${context} {
      search(query: $q, types: [PRODUCT], first: 16, after: $after, productFilters: $filters, sortKey: $sort, reverse: $reverse) {
        nodes { ... on Product { ${card} } } ${pageInfo}
      }
    }`, { q, after, filters, sort: sort ? "PRICE" : "RELEVANCE", reverse: sort === "price-desc" });
  return data.search;
}

export async function product(handle: string, after: string | null) {
  const data = await storefront<{ product: (Card & {
    description: string; descriptionHtml: string; images: { nodes: Photo[] }; variants: Connection<Variant>;
  }) | null }>(
    `query($handle: String!, $after: String) ${context} {
      product(handle: $handle) { ${card} description descriptionHtml images(first: 6) { nodes { url altText } }
        variants(first: 50, after: $after) { nodes { id title availableForSale image { url altText } price { amount currencyCode } } ${pageInfo} }
      }
    }`, { handle, after }, true);
  return data.product;
}

export async function recommendations(handle: string) {
  const data = await storefront<{ productRecommendations: Card[] | null }>(
    `query($handle: String!) ${context} { productRecommendations(productHandle: $handle) { ${card} } }`,
    { handle }, true);
  return (data.productRecommendations ?? []).filter(item => item.handle !== handle).slice(0, 4);
}
export function cursor(value: string | string[] | undefined) {
  return typeof value === "string" && value.length <= 512 ? value : null;
}

// Keep the merchant's paragraph boundaries. Render the result as React text.
export function productDescription(html: string, fallback: string) {
  const entities: Record<string, string> = { amp: "&", nbsp: " ", lt: "<", gt: ">", quot: '"', apos: "'" };
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>|<\/(?:p|div|h[1-6]|li|tr|ul|ol)>/gi, "\n\n")
    .replace(/<\/(?:td|th)>/gi, " · ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|nbsp|lt|gt|quot|apos|#39);/g, (original, entity: string) => entity === "#39" ? "'" : entities[entity] ?? original)
    .split(/\n\s*\n/).map(line => line.replace(/\s+/g, " ").trim().replace(/\s*·$/, "")).filter(Boolean).join("\n\n") || fallback;
}
