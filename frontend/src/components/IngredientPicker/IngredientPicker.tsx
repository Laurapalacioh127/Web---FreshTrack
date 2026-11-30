'use client';

export type IngredientOption = { id: number; label: string };

interface IngredientPickerProps {
  options: IngredientOption[];
  selected: number[];
  onToggle: (id: number) => void;
}

export const IngredientPicker = ({ options, selected, onToggle }: IngredientPickerProps) => (
  <div className="flex flex-col gap-2">
    <p className="text-xs font-semibold">Ingredientes (del catálogo)</p>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onToggle(option.id)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            selected.includes(option.id) ? 'bg-brand text-white' : 'bg-white'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
    {/* Los ids elegidos viajan en el formulario como masterProductId */}
    {selected.map((id) => (
      <input key={id} type="hidden" name="masterProductId" value={id} />
    ))}
  </div>
);

