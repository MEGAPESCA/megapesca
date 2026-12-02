export type Money = { amount: string; currencyCode: string };
export type Photo = { url: string; altText: string | null };
export type Card = {
  handle: string; title: string; availableForSale: boolean; featuredImage: Photo | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  variantsCount: { count: number };
};
export type Connection<T> = { nodes: T[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } };
export type Variant = { id: string; title: string; availableForSale: boolean; price: Money; image: Photo | null };
export type Line = {
  id: string; quantity: number; cost: { totalAmount: Money };
  merchandise: Variant & { product: { title: string; handle: string } };
};
export type CartView = {
  discountCodes: { code: string; applicable: boolean }[];
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: Connection<Line>;
};

export function money(value: Money) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency", currency: value.currencyCode,
    currencyDisplay: "code",
  }).format(Number(value.amount));
}
