import "server-only";

export const shop = "xhrin1-gf.myshopify.com";
const version = "2026-10";
export const context = "@inContext(country: CO, language: ES)";

export async function storefront<T>(
  query: string,
  variables: Record<string, unknown> = {},
  catalog = false,
): Promise<T> {
  const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  const response = await fetch(`https://${shop}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "Shopify-Storefront-Private-Token": token } : {}),
    },
    body: JSON.stringify({ query, variables }),
    ...(catalog ? { next: { revalidate: 60 } } : { cache: "no-store" }),
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  }).catch(() => null);
  if (!response?.ok) throw new Error("No pudimos conectar con la tienda.");
  const result = await response.json().catch(() => null) as { data?: T; errors?: unknown[] } | null;
  if (!result?.data || result.errors?.length) throw new Error("Shopify no pudo completar la consulta.");
  return result.data;
}
