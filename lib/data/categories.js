export const CATEGORIES = [
  { id: "ai-automation", label: "AI & Automation" },
  { id: "software-web-development", label: "Software & Web Development" },
  { id: "graphics-digital-design", label: "Graphics & Digital Design" },
];
export const LEVELS = ["Beginner", "Beginner to Intermediate", "Intermediate"];
export const STATUSES = ["coming-soon", "available", "enrolled"];
export const SORT_OPTIONS = [{ id: "newest", label: "Featured" }, { id: "title-asc", label: "Title: A – Z" }];
export function getCategoryLabel(id) { return CATEGORIES.find((category) => category.id === id)?.label ?? id; }
