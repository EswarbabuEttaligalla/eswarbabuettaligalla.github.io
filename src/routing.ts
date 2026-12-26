export type Route =
  | { kind: "home"; section?: string }
  | { kind: "legal"; page: string }
  | { kind: "not-found" };

/**
 * Hash routing for the static portfolio.
 *
 * Two hash styles coexist by design:
 * - Section anchors: "#about", "#projects", ... (sidebar / mobile nav)
 * - Page routes:     "#/privacy", "#/terms", "#/cookies", "#/" (home)
 *
 * The original parser only stripped "#/", so a section anchor like
 * "#about" became the route "#about", matched no section id, and
 * rendered "Page not found" instead of scrolling. This parser treats
 * bare section ids as home + scroll target, "#/<section>" is accepted
 * for backward compatibility, and anything else is a genuine 404.
 */
export function parseHash(
  hash: string,
  sectionIds: readonly string[],
  legalPages: readonly string[],
): Route {
  if (hash === "" || hash === "#" || hash === "#/") return { kind: "home" };
  if (hash.startsWith("#/")) {
    const rest = hash.slice(2);
    if (legalPages.includes(rest)) return { kind: "legal", page: rest };
    if (sectionIds.includes(rest)) return { kind: "home", section: rest };
    return { kind: "not-found" };
  }
  const id = hash.slice(1);
  if (sectionIds.includes(id)) return { kind: "home", section: id };
  return { kind: "not-found" };
}
