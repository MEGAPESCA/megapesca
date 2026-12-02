import type { Metadata } from "next";
import Link from "next/link";
import MarketingHeader from "@/components/layout/MarketingHeader";
import { Search } from "lucide-react";
import "./store.css";

export const metadata: Metadata = {
  title: "Tienda | Megapesca",
  ...(process.env.VERCEL_ENV === "production" ? {} : { robots: { index: false, follow: false } }),
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <div className="commerce">
    <MarketingHeader currentPath="/store" />
    <nav aria-label="Navegación de tienda" className="commerce-nav">
      <div className="commerce-inner flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/store">Tienda</Link>
          <Link href="/store#collections">Colecciones</Link>
        </div>
        <Link className="inline-flex items-center gap-2" href="/store/search"><Search size={16} aria-hidden /> Buscar productos</Link>
      </div>
    </nav>
    {children}
  </div>;
}
