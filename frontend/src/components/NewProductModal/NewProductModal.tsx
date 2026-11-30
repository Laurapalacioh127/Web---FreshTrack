'use client';

import { useActionState, useEffect } from 'react';
import { createCatalogProduct } from '@/lib/catalog-actions';

const inputClass =
  'rounded-2xl border-2 border-transparent bg-cream px-4 py-3 text-sm font-normal outline-none transition focus:border-brand focus:bg-white';

export const NewProductModal = ({ onClose }: { onClose: () => void }) => {
  const [state, formAction, pending] = useActionState(createCatalogProduct, null);

  // Al guardarse el producto, el servidor recarga el catálogo y se cierra el modal
  useEffect(() => {
    if (state && 'ok' in state) onClose();
  }, [state, onClose]);

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
      <form
        action={formAction}
        className="flex w-full max-w-lg flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-2xl font-light">Nuevo producto maestro</h2>
        <p className="text-sm text-neutral-600">Agrega un alimento al catálogo central.</p>
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Nombre
          <input name="productName" required maxLength={120} placeholder="Ej. Zanahoria" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Categoría
          <input name="category" required maxLength={80} placeholder="Ej. Verduras" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Vida útil promedio (días)
          <input name="avgShelfLifeDays" type="number" min={1} max={3650} step={1} defaultValue={7} required className={inputClass} />
        </label>

        {state && 'error' in state && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {state.error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-glow-brand transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {pending ? 'Guardando…' : 'Guardar'}
          </button>
          <button
            type="button"
            onClick={() => onClose()}
            className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-semibold"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};