"use client";

export default function StoreError({ reset }: { reset: () => void }) {
  return <div role="alert" className="space-y-3">
    <h1 className="text-xl font-semibold">No pudimos cargar la tienda</h1>
    <button className="theme-outline-button" onClick={reset}>Reintentar</button>
  </div>;
}
