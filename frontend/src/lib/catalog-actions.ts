"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "./api";

export type CatalogState = { error: string } | { ok: true } | null;

export async function createCatalogProduct(
  _prev: CatalogState,
  formData: FormData
): Promise<CatalogState> {
  const response = await apiFetch("/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productName: String(formData.get("productName") ?? "").trim(),
      category: String(formData.get("category") ?? "").trim(),
      avgShelfLifeDays: Number(formData.get("avgShelfLifeDays")),
    }),
  });

  if (!response) return { error: "No se pudo conectar con el servidor. Intenta de nuevo." };
  if (response.status === 400)
    return { error: "Revisa los datos: nombre, categoría y vida útil de 1 a 3650 días." };
  if (response.status === 403) return { error: "Solo un administrador puede agregar productos." };
  if (response.status === 409) return { error: "Ese producto ya existe en el catálogo." };
  if (response.status !== 201) return { error: "No se pudo guardar el producto." };

  revalidatePath("/admin", "layout");
  revalidatePath("/user", "layout");
  return { ok: true };
}