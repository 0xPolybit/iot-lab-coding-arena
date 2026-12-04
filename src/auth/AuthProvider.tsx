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
import { auth } from "../firebase/client";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const activeUid = useRef<string | null>(null);
  const sessionRevision = useRef(0);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return watchFirebaseSession(
      (nextUser) => {
        sessionRevision.current += 1;
        const nextUid = nextUser?.uid ?? null;
        if (clearQueryCacheIfIdentityChanged(queryClient, activeUid.current, nextUid)) {
          activeUid.current = nextUid;
        }
        setUser(nextUser);
        setError(null);
        setLoading(false);
      },
      (sessionError) => {
        sessionRevision.current += 1;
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
      signIn: async () => {
        const nextUser = await signInStudent();
        if (auth.currentUser?.uid !== nextUser.uid) return;
        if (clearQueryCacheIfIdentityChanged(queryClient, activeUid.current, nextUser.uid)) {
          activeUid.current = nextUser.uid;
        }
        setUser(nextUser);
        setError(null);
        setLoading(false);
      },
      signOut: signOutStudent,
      refreshUser: async () => {
        const revision = sessionRevision.current;
        const requestedUid = activeUid.current;
        const refreshedUser = await refreshStudentProfile();
        if (
          !requestedUid ||
          sessionRevision.current !== revision ||
          auth.currentUser?.uid !== requestedUid ||
          refreshedUser?.uid !== requestedUid
        ) {
          return;
        }
        setUser(refreshedUser);
      },
      clearError: () => setError(null),
    }),
    [user, loading, error, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
