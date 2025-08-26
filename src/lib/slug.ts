export function slugify(name: string): string {
  return (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function toProductSlug(name: string, id: number | string): string {
  const base = slugify(name);
  return `${base}-${id}`;
}

export function idFromProductSlug(slug: string): number | null {
  if (!slug) return null;
  const parts = slug.split("-");
  const last = parts[parts.length - 1];
  const id = parseInt(last, 10);
  return Number.isFinite(id) ? id : null;
}
