import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { NewRecipeForm } from '@/components/NewRecipeForm/NewRecipeForm';

const NewRecipePage = async () => {
  const response = await apiFetch('/catalog');
  const raw = response?.ok ? await response.json().catch(() => null) : null;
  const products: { id: number; productName: string }[] | null = Array.isArray(raw) ? raw : null;

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <Link href="/user/recipes" className="text-sm font-semibold">
        ← Recetas
      </Link>
      <PageHeader
        eyebrow="NUEVA RECETA"
        title="Crear mi receta"
        subtitle="Un administrador la revisará antes de publicarla."
      />

      {products === null && (
        <p role="alert" className="text-sm text-red-600">
          No se pudo cargar el catálogo. Intenta de nuevo en un momento.
        </p>
      )}
      {products?.length === 0 && (
        <p className="text-sm text-neutral-600">El catálogo está vacío todavía.</p>
      )}
      {products && products.length > 0 && (
        <NewRecipeForm
          options={products.map((product) => ({ id: product.id, label: product.productName }))}
        />
      )}
    </div>
  );
};

export default NewRecipePage;