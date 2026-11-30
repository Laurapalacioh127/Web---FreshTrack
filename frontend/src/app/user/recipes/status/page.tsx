'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useRecipes } from '@/providers/RecipesProvider';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import type { RecipeStatus } from '@/types';

const LABELS: Record<RecipeStatus, string> = {
  pending: 'En revisión',
  approved: 'Publicada',
  rejected: 'Rechazada',
};

const BADGE: Record<RecipeStatus, string> = {
  pending: 'bg-sun',
  approved: 'bg-brand-soft text-brand-dark',
  rejected: 'bg-rose-soft text-rose-900',
};

const MyRecipes = () => {
  const { myRecipes } = useRecipes();
  const created = useSearchParams().get('created') === '1';

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader
        eyebrow="TUS APORTES"
        title="Mis recetas"
        subtitle="Aquí ves si un administrador ya revisó tus recetas."
      />
      {created && (
        <p role="status" className="rounded-2xl bg-brand-soft p-4 text-sm font-medium">
          ¡Receta enviada! Quedó en revisión.
        </p>
      )}
      {myRecipes.length === 0 ? (
        <p className="rounded-2xl bg-cream p-6 text-sm">Todavía no has creado recetas.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {myRecipes.map((recipe) => (
            <li key={recipe.id} className="flex flex-col gap-2 rounded-3xl bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl">{recipe.title}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[recipe.status]}`}>
                  {LABELS[recipe.status]}
                </span>
              </div>
              <p className="text-xs text-neutral-600">
                {recipe.minutes} min · {recipe.ingredients.join(', ')}
              </p>
              {recipe.feedback && (
                <p className="rounded-xl bg-cream px-3 py-2 text-sm">
                  <span className="font-semibold">Sugerencias del administrador: </span>
                  {recipe.feedback}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/user/recipes/new"
        className="w-fit rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-glow-brand transition hover:-translate-y-0.5"
      >
        + Crear otra receta
      </Link>
    </div>
  );
};

const RecipeStatusPage = () => (
  <Suspense fallback={<p>Cargando…</p>}>
    <MyRecipes />
  </Suspense>
);

export default RecipeStatusPage;