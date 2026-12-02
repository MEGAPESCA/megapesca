import Link from "next/link";
import type { catalogOptions } from "@/lib/store/catalog";

export function Filters({ path, options, search }: {
  path: string; options: ReturnType<typeof catalogOptions>; search?: boolean;
}) {
  const field = "block w-full rounded-md border border-border bg-background px-2 py-2";
  return (
    <form action={path} method="get" className="mb-6 flex flex-wrap items-end gap-3" aria-label="Filtrar productos">
      {search && <label className="w-full sm:w-56">Buscar
        <input className={field} name="q" type="search" defaultValue={options.q} maxLength={100} required />
      </label>}
      <label className="w-32">Desde (COP)
        <input className={field} name="min" type="number" min={0} max={999999999} defaultValue={options.range?.min} />
      </label>
      <label className="w-32">Hasta (COP)
        <input className={field} name="max" type="number" min={0} max={999999999} defaultValue={options.range?.max} />
      </label>
      <label>Ordenar
        <select className={field} name="sort" defaultValue={options.sort ?? ""}>
          <option value="">{search ? "Relevancia" : "Predeterminado"}</option>
          <option value="price-asc">Menor precio</option>
          <option value="price-desc">Mayor precio</option>
        </select>
      </label>
      <label className="flex items-center gap-2 py-2"><input name="available" type="checkbox" value="1" defaultChecked={options.available} /> Solo disponibles</label>
      <button className="theme-outline-button">{search ? "Buscar" : "Aplicar filtros"}</button>
      <Link className="py-2 underline" href={search && options.q ? `${path}?q=${encodeURIComponent(options.q)}` : path}>Limpiar</Link>
    </form>
  );
}

export function filterQuery(options: ReturnType<typeof catalogOptions>) {
  const query = new URLSearchParams();
  if (options.q) query.set("q", options.q);
  if (options.sort) query.set("sort", options.sort);
  if (options.available) query.set("available", "1");
  if (options.range?.min !== undefined) query.set("min", String(options.range.min));
  if (options.range?.max !== undefined) query.set("max", String(options.range.max));
  return query.toString();
}
