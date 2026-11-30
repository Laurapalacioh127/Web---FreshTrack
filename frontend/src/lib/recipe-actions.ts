"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetch } from "./api";
import type { FormState } from "./inventory-actions";

export async function createRecipe(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  // getAll porque el formulario manda un masterProductId por cada ingrediente elegido
  const masterProductIds = formData.getAll("masterProductId").map(Number);
  if (masterProductIds.length === 0) return { error: "Elige al menos un ingrediente." };

  const response = await apiFetch("/recipes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: String(formData.get("title") ?? "").trim(),
      prepTimeMins: Number(formData.get("prepTimeMins")),
      steps: String(formData.get("steps") ?? ""),
      masterProductIds,
    }),
  });

  if (!response) return { error: "No se pudo conectar con el servidor. Intenta de nuevo." };
  if (response.status === 400)
    return { error: "Revisa los datos: título, tiempo en minutos y al menos un ingrediente." };
  if (response.status === 404) return { error: "Alguno de los ingredientes ya no existe." };
  if (response.status !== 201) return { error: "No se pudo enviar la receta." };

  revalidatePath("/user", "layout");
  redirect("/user/recipes/status?created=1");
}

export async function moderateRecipe(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const id = Number(formData.get("id"));
  const status = formData.get("status");
  if (!Number.isSafeInteger(id) || id < 1 || (status !== "approved" && status !== "rejected")) {
    return { error: "Solicitud no válida." };
  }

  const feedback = String(formData.get("feedback") ?? "").trim();
  const response = await apiFetch(`/recipes/${id}/moderation`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ moderationStatus: status, ...(feedback ? { feedback } : {}) }),
  });

  if (!response) return { error: "No se pudo conectar con el servidor. Intenta de nuevo." };
  if (response.status === 403) return { error: "Solo un administrador puede revisar recetas." };
  if (response.status === 409) return { error: "Esta receta ya fue revisada." };
  if (!response.ok) return { error: "No se pudo guardar la revisión." };

  revalidatePath("/admin", "layout");
  return null;
}