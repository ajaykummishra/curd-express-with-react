import { SUPER_ADMIN_ROLE } from "../constants/roles";

export function getStoredUser() {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setStoredUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
}

export function clearStoredUser() {
    localStorage.removeItem("user");
}

export function isSuperAdmin() {
    const user = getStoredUser();

    if (user?.role === SUPER_ADMIN_ROLE) {
        return true;
    }

    return user?.roles?.includes(SUPER_ADMIN_ROLE) ?? false;
}

export function isSuperAdminUser(user) {
    if (user?.roles?.some((role) => role.name === SUPER_ADMIN_ROLE)) {
        return true;
    }

    if (user?.roles?.includes?.(SUPER_ADMIN_ROLE)) {
        return true;
    }

    return (
        user?.role?.name === SUPER_ADMIN_ROLE ||
        user?.role === SUPER_ADMIN_ROLE
    );
}

export function hasPermission(permission) {
    const user = getStoredUser();

    if (user?.role === SUPER_ADMIN_ROLE) {
        return true;
    }

    return user?.permissions?.includes(permission) ?? false;
}
