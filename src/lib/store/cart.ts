import { cache } from "react";
import { cookies } from "next/headers";
import { context, storefront } from "./client";
import type { CartView } from "./types";

export const cartCookie = "megapesca_cart";
type Cart = CartView & { id: string; checkoutUrl: string };
const summary = "id totalQuantity checkoutUrl";
const fields = `${summary} discountCodes { code applicable } cost { subtotalAmount { amount currencyCode } totalAmount { amount currencyCode } }
 lines(first: 40, after: $after) {
 pageInfo { endCursor hasNextPage }
 nodes { id quantity cost { totalAmount { amount currencyCode } }
 merchandise { ... on ProductVariant { id title availableForSale price { amount currencyCode } image { url altText } product { handle title } } } }
 }`;

export const readCart = cache(async (after: string | null = null) => {
  const id = (await cookies()).get(cartCookie)?.value;
  if (!id) return null;
  return (await storefront<{ cart: Cart | null }>(
    `query($id: ID!, $after: String) ${context} { cart(id: $id) { ${fields} } }`, { id, after })).cart;
});

type CartResult = { cart: Pick<Cart, "id" | "checkoutUrl" | "totalQuantity"> | null; userErrors: { code: string }[]; warnings: { code: string }[] };
type Operation = "cartCreate" | "cartLinesAdd" | "cartLinesUpdate" | "cartLinesRemove" | "cartDiscountCodesUpdate";

export async function mutateCart(operation: Operation, variables: Record<string, unknown>) {
  const inputs = {
    cartCreate: ["$input: CartInput!", "input: $input"],
    cartLinesAdd: ["$cartId: ID!, $lines: [CartLineInput!]!", "cartId: $cartId, lines: $lines"],
    cartLinesUpdate: ["$cartId: ID!, $lines: [CartLineUpdateInput!]!", "cartId: $cartId, lines: $lines"],
    cartLinesRemove: ["$cartId: ID!, $lineIds: [ID!]!", "cartId: $cartId, lineIds: $lineIds"],
    cartDiscountCodesUpdate: ["$cartId: ID!, $discountCodes: [String!]!", "cartId: $cartId, discountCodes: $discountCodes"],
  };
  const [signature, args] = inputs[operation];
  return (await storefront<Record<Operation, CartResult>>(
    `mutation(${signature}) ${context} { ${operation}(${args}) { cart { ${summary} } userErrors { code } warnings { code } } }`,
    variables,
  ))[operation];
}
