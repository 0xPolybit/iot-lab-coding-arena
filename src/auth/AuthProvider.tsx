import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "../types/models";
import {
  refreshStudentProfile,
  signInStudent,
  signOutStudent,
  watchFirebaseSession,
} from "../firebase/auth";
import { AuthContext, type AuthContextValue } from "./context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return watchFirebaseSession(
      (nextUser) => {
        setUser(nextUser);
        setError(null);
        setLoading(false);
      },
      (sessionError) => {
        setUser(null);
        setError(sessionError.message);
        setLoading(false);
      },
    );
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      signIn: signInStudent,
      signOut: signOutStudent,
      refreshUser: async () => {
        setUser(await refreshStudentProfile());
      },
      clearError: () => setError(null),
    }),
    [user, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
