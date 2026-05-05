/**
 * Central RBAC configuration for the admin frontend.
 * Defines which admin roles can access which routes.
 */

export type AdminRole = "SUPER_ADMIN" | "CHEF_AGENCE" | "CHARGE" | "FRONT_OFFICE";

export const ADMIN_ROLES: AdminRole[] = ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE"];

/** Route → which roles can access it */
export const ROUTE_ACCESS: Record<string, AdminRole[]> = {
  "/":              ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE"],
  "/users":         ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE"],
  "/cards":         ["SUPER_ADMIN", "CHEF_AGENCE"],
  "/deposit":       ["SUPER_ADMIN", "FRONT_OFFICE"],
  "/saving-plans":  ["SUPER_ADMIN", "CHEF_AGENCE"],
  "/loans":         ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE"],
  "/transactions":  ["SUPER_ADMIN", "CHEF_AGENCE"],
  "/transfers":     ["SUPER_ADMIN", "CHEF_AGENCE"],
  "/appointments":  ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE"],
  "/branches":      ["SUPER_ADMIN"],
  "/agencies":      ["SUPER_ADMIN"],
  "/services":      ["SUPER_ADMIN"],
  "/logs":          ["SUPER_ADMIN"],
  "/workers":       ["SUPER_ADMIN", "CHEF_AGENCE"],
  "/settings":      ["SUPER_ADMIN", "CHEF_AGENCE", "CHARGE", "FRONT_OFFICE"],
};

/** Display labels for each role */
export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  CHEF_AGENCE: "Chef d'Agence",
  CHARGE: "Chargé",
  FRONT_OFFICE: "Front Office",
};

/**
 * Check if a role string is one of the valid admin roles.
 */
export function isAdminRole(role: string | undefined | null): role is AdminRole {
  if (!role) return false;
  return ADMIN_ROLES.includes(role as AdminRole);
}

/**
 * Check if a given role can access a given path.
 * Matches exact path or path prefix (e.g. /users/123 matches /users).
 */
export function canAccess(role: string | undefined | null, path: string): boolean {
  if (!role || !isAdminRole(role)) return false;

  // Check exact match first
  const allowed = ROUTE_ACCESS[path];
  if (allowed) return allowed.includes(role);

  // Check prefix matches (e.g. /users/5 → /users, /loans/3 → /loans)
  for (const routeKey of Object.keys(ROUTE_ACCESS)) {
    if (routeKey !== "/" && path.startsWith(routeKey + "/")) {
      return ROUTE_ACCESS[routeKey].includes(role);
    }
  }

  // Unknown route → allow for authenticated admin users
  return true;
}
