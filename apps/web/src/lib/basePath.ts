const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefixes root-relative public asset paths with NEXT_PUBLIC_BASE_PATH
 * so static exports hosted under a repository subpath (e.g. GitHub Pages)
 * resolve local assets correctly.
 */
export function withBasePath(path: string): string {
  if (!BASE_PATH || !path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}
