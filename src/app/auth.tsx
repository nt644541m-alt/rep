import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  setStoredAuthToken,
  updateProfile,
  type AuthUser,
} from "./api";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (input: { login: string; password: string }) => Promise<void>;
  register: (input: { name: string; login: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (input: { name: string; photoData?: string | null }) => Promise<AuthUser>;
  setUser: (next: AuthUser | null) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        if (!currentUser) {
          setStoredAuthToken(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStoredAuthToken(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      async login(input) {
        const session = await loginUser(input);
        setStoredAuthToken(session.token);
        setUser(session.user);
      },
      async register(input) {
        const session = await registerUser(input);
        setStoredAuthToken(session.token);
        setUser(session.user);
      },
      async logout() {
        try {
          await logoutUser();
        } finally {
          setStoredAuthToken(null);
          setUser(null);
        }
      },
      async saveProfile(input) {
        const nextUser = await updateProfile(input);
        setUser(nextUser);
        return nextUser;
      },
      setUser(next) {
        setUser(next);
      },
    }),
    [isLoading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
