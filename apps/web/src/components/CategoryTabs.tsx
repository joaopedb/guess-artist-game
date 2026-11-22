import { CATEGORIES } from "../categories";

interface Props {
  value: string;
  onChange: (slug: string) => void;
}

export function CategoryTabs({ value, onChange }: Props) {
  return (
    <nav aria-label="Categorias" className="flex flex-wrap gap-2">
      {CATEGORIES.map((category) => {
        const active = category.slug === value;
        return (
          <button
            key={category.slug}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(category.slug)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-accent text-white"
                : "bg-surface-2 text-secondary hover:text-primary"
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </nav>
  );
}
