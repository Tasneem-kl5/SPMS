import { useAuthStore } from "@/store/authStore";
import { UserRole } from "@/types/common.types";

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout, updateUser } =
    useAuthStore();

  const isStudent = user?.role === UserRole.Student;
  const isAttendant = user?.role === UserRole.Attendant;
  const isAdmin = user?.role === UserRole.Admin;

  const hasRole = (role: UserRole): boolean => {
    return user?.role === role;
  };

  const hasAnyRole = (roles: UserRole[]): boolean => {
    return user ? roles.includes(user.role) : false;
  };

  return {
    user,
    token,
    isAuthenticated,
    isStudent,
    isAttendant,
    isAdmin,
    hasRole,
    hasAnyRole,
    login,
    logout,
    updateUser,
  };
};
