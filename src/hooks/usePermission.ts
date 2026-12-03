import { useAppSelector } from '@/store';
import { type Role } from '@/constants/roles';

export const usePermission = () => {
  const { user } = useAppSelector((state) => state.auth);

  const hasRole = (roles: Role[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role as Role);
  };

  const can = (allowedRoles: readonly Role[]): boolean => {
    return hasRole([...allowedRoles]);
  };

  return { hasRole, can, role: user?.role as Role | undefined };
};
