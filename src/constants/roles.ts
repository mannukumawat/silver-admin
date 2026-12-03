export enum Role {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MANAGER = 'manager',
  SUPPORT = 'support',
  CUSTOMER = 'customer',
}

export const ROLE_LABELS: Record<Role, string> = {
  [Role.SUPER_ADMIN]: 'Super Admin',
  [Role.ADMIN]: 'Admin',
  [Role.MANAGER]: 'Manager',
  [Role.SUPPORT]: 'Support',
  [Role.CUSTOMER]: 'Customer',
};

export const ADMIN_ROLES = [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.SUPPORT];

export const PERMISSIONS = {
  USERS: {
    VIEW: [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.SUPPORT],
    EDIT: [Role.SUPER_ADMIN, Role.ADMIN],
    DELETE: [Role.SUPER_ADMIN],
  },
  PRODUCTS: {
    VIEW: [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.SUPPORT],
    EDIT: [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
    DELETE: [Role.SUPER_ADMIN, Role.ADMIN],
  },
  ORDERS: {
    VIEW: [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER, Role.SUPPORT],
    EDIT: [Role.SUPER_ADMIN, Role.ADMIN, Role.MANAGER],
  },
  SETTINGS: {
    VIEW: [Role.SUPER_ADMIN, Role.ADMIN],
    EDIT: [Role.SUPER_ADMIN],
  },
} as const;
