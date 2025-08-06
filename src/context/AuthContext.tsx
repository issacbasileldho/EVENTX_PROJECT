
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { getCurrentUser, login, logout, register, isAuthenticated } from "@/services/authService";
import { AuthState, LoginCredentials, RegisterCredentials, User } from "@/types/user";

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (credentials: RegisterCredentials) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    loading: true,
  });

  useEffect(() => {
    const initAuth = () => {
      const user = getCurrentUser();
      setAuthState({
        user,
        isAuthenticated: !!user,
        loading: false,
      });
    };

    initAuth();
  }, []);

  const handleLogin = async (credentials: LoginCredentials) => {
    const user = await login(credentials);
    setAuthState({
      user,
      isAuthenticated: true,
      loading: false,
    });
    return user;
  };

  const handleRegister = async (credentials: RegisterCredentials) => {
    const user = await register(credentials);
    setAuthState({
      user,
      isAuthenticated: true,
      loading: false,
    });
    return user;
  };

  const handleLogout = async () => {
    await logout();
    setAuthState({
      user: null,
      isAuthenticated: false,
      loading: false,
    });
  };

  const value = {
    ...authState,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
