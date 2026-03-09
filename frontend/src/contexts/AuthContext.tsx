import { createContext, useContext, type ReactNode, useState, useEffect } from "react";
import { authApi, type AuthResponse } from "../api/auth";
import { authUtils } from "../utils/auth";

interface User {
  id: string;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /*
  CHECK EXISTING TOKEN ON APP LOAD
  */
  useEffect(() => {

    const token = authUtils.getToken();

    if (!token) {
      setLoading(false);
      return;
    }

    if (authUtils.isTokenExpired(token)) {
      authUtils.clearToken();
      setLoading(false);
      return;
    }

    const payload = authUtils.parseToken(token);

    if (payload) {
      setUser({
        id: payload.userId || payload.sub,
        username: payload.username,
        email: payload.email,
      });
    }

    setLoading(false);

  }, []);

  /*
  LOGIN
  */
  const login = async (email: string, password: string) => {

    try {

      setError(null);
      setLoading(true);

      const response: AuthResponse = await authApi.login({
        email,
        password,
      });

      if (response.token) {

        authUtils.setToken(response.token);

        // If backend sends user
        if (response.user) {
          setUser(response.user);
        } 
        // Otherwise parse token
        else {
          const payload = authUtils.parseToken(response.token);

          if (payload) {
            setUser({
              id: payload.userId || payload.sub,
              username: payload.username,
              email: payload.email,
            });
          }
        }

      }

    } catch (err: any) {

      const message =
        err.response?.data?.message ||
        "Login failed";

      setError(message);
      throw err;

    } finally {

      setLoading(false);

    }

  };

  /*
  REGISTER
  */
  const register = async (
    username: string,
    email: string,
    password: string
  ) => {

    try {

      setError(null);
      setLoading(true);

      const response: AuthResponse = await authApi.register({
        username,
        email,
        password,
      });

      if (response.token) {

        authUtils.setToken(response.token);

        if (response.user) {
          setUser(response.user);
        } else {

          const payload = authUtils.parseToken(response.token);

          if (payload) {
            setUser({
              id: payload.userId || payload.sub,
              username: payload.username,
              email: payload.email,
            });
          }

        }

      }

    } catch (err: any) {

      const message =
        err.response?.data?.message ||
        "Registration failed";

      setError(message);
      throw err;

    } finally {

      setLoading(false);

    }

  };

  /*
  LOGOUT
  */
  const logout = async () => {

    try {

      setLoading(true);
      await authApi.logout();

    } catch (err) {

      console.error("Logout error:", err);

    } finally {

      authUtils.clearToken();
      setUser(null);
      setError(null);
      setLoading(false);

    }

  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;

}