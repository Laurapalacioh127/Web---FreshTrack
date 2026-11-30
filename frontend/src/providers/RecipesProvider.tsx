'use client';

import { createContext, ReactNode, useContext, useMemo } from 'react';
import type { Recipe } from '@/types';

interface RecipesContextType {
  // Usuario: recetas aprobadas. Admin: recetas pendientes de revisión
  recipes: Recipe[];
  // Usuario: sus propias recetas con estado y sugerencias del admin
  myRecipes: Recipe[];
  loading: boolean;
  error: string | null;
}

const RecipesContext = createContext<RecipesContextType | null>(null);

interface RecipesProviderProps {
  recipes: Recipe[];
  myRecipes?: Recipe[];
  error: string | null;
  children: ReactNode;
}

export const RecipesProvider = ({ recipes, myRecipes = [], error, children }: RecipesProviderProps) => {
  const value = useMemo<RecipesContextType>(
    () => ({ recipes, myRecipes, loading: false, error }),
    [recipes, myRecipes, error]
  );
  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
};

export const useRecipes = () => {
  const ctx = useContext(RecipesContext);
  if (!ctx) throw new Error('useRecipes must be used within RecipesProvider');
  return ctx;
};

