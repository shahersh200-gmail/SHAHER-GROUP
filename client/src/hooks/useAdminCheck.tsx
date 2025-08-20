import { useAuth } from "./useAuth";

export function useAdminCheck() {
  const { user, isLoading, error } = useAuth();

  return {
    isAdmin: user?.isAdmin || false,
    admin: user?.isAdmin ? {
      id: user.id,
      name: user.fullName,
      phoneNumber: user.phoneNumber,
      role: user.role,
    } : undefined,
    isLoading,
    error,
  };
}