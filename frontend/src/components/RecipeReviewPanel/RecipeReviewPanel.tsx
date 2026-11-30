'use client';

import { useActionState } from 'react';
import type { Recipe } from '@/types';
import { moderateRecipe } from '@/lib/recipe-actions';
import { getFoodEmoji } from '@/utils/foodEmoji';

export const RecipeReviewPanel = ({ recipe }: { recipe: Recipe }) => {
  const [state, formAction, pending] = useActionState(moderateRecipe, null);

  return (
    <form action={formAction} className="flex flex-col gap-5 rounded-3xl bg-white p-6 shadow-soft">
      <input type="hidden" name="id" value={recipe.id} />

      <div className="flex h-32 items-center justify-center rounded-2xl bg-sun text-6xl">
        <span>{getFoodEmoji(recipe.title)}</span>
      </div>

      <span className="w-fit rounded-full bg-sun px-3 py-1 text-xs font-bold">
        {recipe.minutes} minutos
      </span>
      <div>
        <h2 className="text-3xl">{recipe.title}</h2>
        <p className="text-sm text-neutral-600">por {recipe.author}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-cream p-4">
          <p className="text-sm font-bold">Ingredientes</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-cream p-4">
          <p className="text-sm font-bold">Preparación</p>
          {recipe.steps.length === 0 ? (
            <p className="mt-2 text-sm text-neutral-600">La autora no escribió pasos.</p>
          ) : (
            <ol className="mt-2 list-decimal pl-5 text-sm">
              {recipe.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-xs font-semibold">
        Sugerencias para la autora (opcional)
        <textarea
          name="feedback"
          rows={3}
          maxLength={500}
          placeholder="Ej. Agrega las cantidades de cada ingrediente…"
          className="rounded-2xl border-2 border-transparent bg-cream px-4 py-3 text-sm font-normal outline-none transition focus:border-brand focus:bg-white"
        />
      </label>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="status"
          value="approved"
          disabled={pending}
          className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-glow-brand transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          Aprobar receta ✓
        </button>
        <button
          type="submit"
          name="status"
          value="rejected"
          disabled={pending}
          className="rounded-full bg-rose-soft px-5 py-2.5 text-sm font-bold text-rose-900 transition hover:bg-rose disabled:opacity-60"
        >
          Rechazar con sugerencias
        </button>
      </div>
    </form>
  );
};