package com.attijari.tijauth.entity;

/**
 * Enum defining the valid admin/worker roles in the system.
 * "USER" is for bank customers and is NOT part of this enum.
 */
public enum AdminRole {
    SUPER_ADMIN,
    CHEF_AGENCE,
    CHARGE,
    FRONT_OFFICE;

    /**
     * Check if a given string matches any admin role.
     */
    public static boolean isAdminRole(String role) {
        if (role == null) return false;
        try {
            valueOf(role);
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
