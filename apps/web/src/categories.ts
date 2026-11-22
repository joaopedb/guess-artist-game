export interface Category {
  slug: string;
  label: string;
}

export const CATEGORIES: Category[] = [
  { slug: "rock", label: "Rock" },
  { slug: "pop", label: "Pop" },
  { slug: "indie", label: "Indie" },
  { slug: "brasil", label: "Brasil" },
  { slug: "geral", label: "Geral" },
];

export function categoryFromParam(value: string | null): string {
  return CATEGORIES.some((category) => category.slug === value)
    ? (value as string)
    : "geral";
}
