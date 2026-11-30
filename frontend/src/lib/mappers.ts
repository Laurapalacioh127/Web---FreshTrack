import type { Donation, InventoryItem, Product, Recipe, User } from '@/types';

type InventoryApiItem = {
  id: number;
  quantity: number;
  expirationDate: string;
  masterProduct: { productName: string; category: string };
};

type DonationApi = {
  id: number;
  donationStatus: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  donor: { fullName: string; email: string };
  items: {
    quantity: number;
    inventory: { expirationDate: string; masterProduct: { productName: string } };
  }[];
};

type SessionApiUser = {
  id: number;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
};

const SOON_DAYS = 3;
const TIME_ZONE = 'America/Bogota';

function daysUntil(expirationDate: string): number {
  const [y, m, d] = expirationDate.slice(0, 10).split('-').map(Number);
  const todayText = new Date().toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
  const [ty, tm, td] = todayText.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86_400_000);
}

function formatDate(dateText: string): string {
  return new Date(`${dateText.slice(0, 10)}T12:00:00`).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toInventoryItem(item: InventoryApiItem): InventoryItem {
  const days = daysUntil(item.expirationDate);
  return {
    id: String(item.id),
    name: item.masterProduct.productName,
    category: item.masterProduct.category,
    quantity: `${item.quantity} ${item.quantity === 1 ? 'unidad' : 'unidades'}`,
    units: item.quantity,
    expiresInDays: days,
    status: days < 0 ? 'expired' : days <= SOON_DAYS ? 'soon' : 'ok',
  };
}

export function toDonation(donation: DonationApi): Donation {
  const dates = donation.items.map((item) => item.inventory.expirationDate.slice(0, 10)).sort();
  return {
    id: String(donation.id),
    donorName: donation.donor.fullName,
    donorEmail: donation.donor.email,
    items: donation.items
      .map((item) => `${item.quantity} × ${item.inventory.masterProduct.productName}`)
      .join(', '),
    expiresLabel: dates.length > 0 ? formatDate(dates[0]) : '—',
    createdLabel: new Date(donation.createdAt).toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: TIME_ZONE,
    }),
    status: donation.donationStatus,
  };
}

export function toUser(user: SessionApiUser): User {
  return {
    id: String(user.id),
    name: user.fullName,
    email: user.email,
    role: user.role === 'admin' ? 'admin' : 'household',
    points: 0,
    kgSaved: 0,
  };
}

type CatalogApiItem = {
  id: number;
  productName: string;
  category: string;
  avgShelfLifeDays: number;
};

export function toProduct(product: CatalogApiItem): Product {
  return {
    id: String(product.id),
    name: product.productName,
    category: product.category,
    shelfLifeDays: product.avgShelfLifeDays,
    substitutes: [],
  };
}

type RecipeApi = {
  id: number;
  title: string;
  prepTimeMins: number;
  steps: string | null;
  adminFeedback: string | null;
  moderationStatus: 'pending' | 'approved' | 'rejected';
  author?: { fullName: string };
  ingredients: { masterProduct: { productName: string } }[];
};

// ownedNames: nombres de los productos que la persona tiene en su inventario
export function toRecipe(recipe: RecipeApi, ownedNames: string[] = []): Recipe {
  const ingredients = recipe.ingredients.map((ingredient) => ingredient.masterProduct.productName);
  const owned = new Set(ownedNames.map((name) => name.toLowerCase()));
  return {
    id: String(recipe.id),
    title: recipe.title,
    author: recipe.author?.fullName ?? 'FreshTrack',
    minutes: recipe.prepTimeMins,
    ingredientsAvailable: ingredients.filter((name) => owned.has(name.toLowerCase())).length,
    ingredientsTotal: ingredients.length,
    status: recipe.moderationStatus,
    feedback: recipe.adminFeedback,
    ingredients,
    steps: (recipe.steps ?? '')
      .split('\n')
      .map((line) => line.replace(/^\s*\d+[.)-]?\s*/, '').trim())
      .filter(Boolean),
  };
}

//RecipeApi: la forma en que el backend manda una receta (con camelCase igual que la entidad)
//toRecipe: convierte lo que manda el backend a lo que usan las pantallas (el tipo Recipe)
//ownedNames: nombres de lo que tienes en inventario. Sirve para contar "4 de 6 ingredientes disponibles"
//author?.fullName ?? 'FreshTrack': el admin recibe la autora; el usuario no la necesita
//steps: el backend guarda los pasos como un texto. Aquí se parte por líneas,
//se quita el "1." del inicio de cada una y se descartan las líneas vacías