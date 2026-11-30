export type Portal = 'user' | 'admin';

export interface Product {
  id: string;
  name: string;
  category: string;
  shelfLifeDays: number;
  substitutes: string[];
}

export type InventoryStatus = 'ok' | 'soon' | 'expired';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: string;
  units: number;
  expiresInDays: number;
  status: InventoryStatus;
}

export interface InventorySummary {
  registered: number;
  expiringSoon: number;
  expired: number;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  reason: string;
  checked: boolean;
}

export type RecipeStatus = 'pending' | 'approved' | 'rejected';

export interface Recipe {
  id: string;
  title: string;
  author: string;
  minutes: number;
  ingredientsAvailable: number;
  ingredientsTotal: number;
  status: RecipeStatus;
  feedback: string | null;
  ingredients: string[];
  steps: string[];
}

//feedback: las sugerencias que dejó el admin (null si no dejó nada)
//ingredientsAvailable / ingredientsTotal: cuántos ingredientes de la receta ya tienes en tu inventario
//se quitaron difficulty y servings porque la base de datos no los guarda

export type DonationStatus = 'pending' | 'accepted' | 'rejected';

export interface Donation {
  id: string;
  donorName: string;
  donorEmail: string;
  items: string;
  expiresLabel: string;
  createdLabel: string;
  status: DonationStatus;
}

export interface DonationSummary {
  kgRescued: number;
  dailyGoalPercent: number;
  families: number;
  deliveries: number;
  pendingDonations: number;
}

export type UserRole = 'household' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  points: number;
  kgSaved: number;
}