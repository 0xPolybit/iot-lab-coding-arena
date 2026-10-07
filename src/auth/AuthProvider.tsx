import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "../types/models";
import {
  refreshStudentProfile,
  signInStudent,
  signOutStudent,
  watchFirebaseSession,
} from "../firebase/auth";
import { AuthContext, type AuthContextValue } from "./context";
import { clearQueryCacheIfIdentityChanged } from "./sessionCache.js";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const activeUid = useRef<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return watchFirebaseSession(
      (nextUser) => {
        const nextUid = nextUser?.uid ?? null;
        if (clearQueryCacheIfIdentityChanged(queryClient, activeUid.current, nextUid)) {
          activeUid.current = nextUid;
        }
        setUser(nextUser);
        setError(null);
        setLoading(false);
      },
      (sessionError) => {
        clearQueryCacheIfIdentityChanged(queryClient, activeUid.current, null);
        activeUid.current = null;
        setUser(null);
        setError(sessionError.message);
        setLoading(false);
      },
    );
  }, [queryClient]);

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
