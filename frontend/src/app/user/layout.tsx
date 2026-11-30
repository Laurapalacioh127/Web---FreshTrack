//este layout es de servidor: pide los datos al backend y se los pasa a los providers
///recipes → recetas aprobadas (las que ve toda la comunidad)
///recipes/mine → solo las recetas de esta persona, con estado y sugerencias
//ownedNames: nombres de lo que hay en el inventario, para contar ingredientes disponibles
//si alguna petición falla, Array.isArray da false y se muestra el mensaje de error

import { Suspense } from 'react';
import { apiFetch, requireRole } from '@/lib/api';
import { toInventoryItem, toRecipe, toUser } from '@/lib/mappers';
import { InventoryProvider } from '@/providers/InventoryProvider';
import { RecipesProvider } from '@/providers/RecipesProvider';
import { UsersProvider } from '@/providers/UsersProvider';
import { UserSidebar } from '@/components/UserSidebar/UserSidebar';

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole('user');

  // las tres consultas se hacen a la vez con Promise.all
  const [response, approvedResponse, mineResponse] = await Promise.all([
    apiFetch('/inventory'),
    apiFetch('/recipes'),
    apiFetch('/recipes/mine'),
  ]);
  const raw = response?.ok ? await response.json().catch(() => null) : null;
  const rawApproved = approvedResponse?.ok ? await approvedResponse.json().catch(() => null) : null;
  const rawMine = mineResponse?.ok ? await mineResponse.json().catch(() => null) : null;

  const items = Array.isArray(raw) ? raw.map(toInventoryItem) : [];
  const error = Array.isArray(raw)
    ? null
    : 'No se pudo cargar tu inventario. Intenta de nuevo.';

  // Cuántos ingredientes de cada receta ya tiene la persona en su inventario
  const ownedNames = items.map((item) => item.name);
  const approved = Array.isArray(rawApproved) ? rawApproved.map((r) => toRecipe(r, ownedNames)) : [];
  const mine = Array.isArray(rawMine) ? rawMine.map((r) => toRecipe(r, ownedNames)) : [];
  const recipesError = Array.isArray(rawApproved)
    ? null
    : 'No se pudieron cargar las recetas. Intenta de nuevo.';

  return (
    <UsersProvider user={toUser(session)}>
      <InventoryProvider items={items} error={error}>
        <RecipesProvider recipes={approved} myRecipes={mine} error={recipesError}>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Suspense fallback={<aside className="m-4 w-56 shrink-0 rounded-[2rem] bg-white shadow-soft" />}>
              <UserSidebar />
            </Suspense>
            <main className="flex-1 p-4 md:p-8">{children}</main>
          </div>
        </RecipesProvider>
      </InventoryProvider>
    </UsersProvider>
  );
}