

'use client';

import { useActionState, useState } from 'react';
import { createRecipe } from '@/lib/recipe-actions';
import { IngredientPicker, type IngredientOption } from '@/components/IngredientPicker/IngredientPicker';

const inputClass =
  'rounded-2xl border-2 border-transparent bg-cream px-4 py-3 text-sm font-normal outline-none transition focus:border-brand focus:bg-white';

export const NewRecipeForm = ({ options }: { options: IngredientOption[] }) => {
  const [state, formAction, pending] = useActionState(createRecipe, null);
  const [selected, setSelected] = useState<number[]>([]);

  const toggle = (id: number) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Título de la receta
        <input name="title" required maxLength={150} placeholder="Ej. Arroz con huevo" className={inputClass} />
      </label>

      <IngredientPicker options={options} selected={selected} onToggle={toggle} />

      <label className="flex flex-col gap-1 text-xs font-semibold">
        Pasos de preparación (uno por línea)
        <textarea
          name="steps"
          rows={5}
          maxLength={4000}
          placeholder={'1. Cocina el arroz\n2. Fríe el huevo'}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-xs font-semibold">
        Tiempo de preparación (minutos)
        <input name="prepTimeMins" type="number" min={1} step={1} defaultValue={20} required className={inputClass} />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-glow-brand transition hover:-translate-y-0.5 disabled:opacity-60"
      >
        {pending ? 'Enviando…' : 'Enviar receta a revisión →'}
      </button>
    </form>
  );
};