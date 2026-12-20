/**
 * Resolves a root-relative public asset path (e.g. "/assets/...") against
 * Vite's configured BASE_URL so assets load both at "/" locally and under
 * a subpath such as "/vaibhav-verma-aiml-portfolio/" on GitHub Pages.
 */
export function assetUrl(assetPath: string): string {
  if (!assetPath || /^(https?:|data:|blob:)/i.test(assetPath)) {
    return assetPath;
  }
  const rawBase = (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const relative = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
  return `${base}${relative}`;
}
