'use client';

import Link from 'next/link';
import { useRecipes } from '@/providers/RecipesProvider';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { FeaturedRecipe } from '@/components/FeaturedRecipe/FeaturedRecipe';
import { RecipeCard } from '@/components/RecipeCard/RecipeCard';

const RecipesPage = () => {
  const { recipes, loading, error } = useRecipes();

  if (loading) return <p>Cargando recetas…</p>;
  if (error) return <p role="alert" className="text-red-600">{error}</p>;

  // Primero las que más ingredientes tienen disponibles en el inventario
  const approved = recipes
    .filter((recipe) => recipe.status === 'approved')
    .sort(
      (a, b) =>
        b.ingredientsAvailable / Math.max(b.ingredientsTotal, 1) -
        a.ingredientsAvailable / Math.max(a.ingredientsTotal, 1)
    );
  const [featured] = approved;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <PageHeader
        eyebrow="COCINA CON LO QUE TIENES"
        title="Recetas para ti"
        subtitle="Ideas basadas en tu inventario."
        action={
          <div className="flex gap-2">
            <Link
              href="/user/recipes/status"
              className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-semibold"
            >
              Mis recetas
            </Link>
            <Link
              href="/user/recipes/new"
              className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-semibold"
            >
              + Crear mi receta
            </Link>
          </div>
        }
      />
      {approved.length === 0 ? (
        <p className="rounded-2xl bg-brand-soft p-6 text-sm">
          Todavía no hay recetas aprobadas. Crea la primera y un administrador la revisará.
        </p>
      ) : (
        <>
          {featured && <FeaturedRecipe recipe={featured} />}
          <div className="grid gap-4 md:grid-cols-3">
            {approved.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default RecipesPage;