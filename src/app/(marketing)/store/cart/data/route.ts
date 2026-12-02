import { readCart } from "@/lib/store/cart";
import { cursor } from "@/lib/store/catalog";
import { changeCart, checkout } from "../../actions";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  try {
    const cart = await readCart(cursor(new URL(request.url).searchParams.get("after") ?? undefined));
    const data = cart && {
      totalQuantity: cart.totalQuantity,
      discountCodes: cart.discountCodes,
      cost: cart.cost,
      lines: cart.lines,
    };
    return Response.json(data, { headers });
  } catch {
    return Response.json(null, { status: 503, headers });
  }
}

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  if (request.headers.get("origin") !== origin) {
    return Response.json({ error: "Origen no permitido." }, { status: 403, headers });
  }
  const form = await request.formData().catch(() => null);
  if (!form) return Response.json({ error: "Formulario no válido." }, { status: 400, headers });
  if (form.get("operation") === "checkout") {
    const url = await checkout();
    return new Response(null, {
      status: 303,
      headers: { ...headers, Location: url?.toString() ?? "/store/cart?notice=checkout" },
    });
  }
  const result = await changeCart(form);
  return Response.json(result, { status: result.error ? 422 : 200, headers });
}
