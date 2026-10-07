import { useQuery } from "@tanstack/react-query";
import { invoke, isTauri } from "@tauri-apps/api/core";
import type { CompilerStatus } from "../types/native";

export function useCompilerAvailability() {
  return useQuery({
    queryKey: ["native-compilers"],
    queryFn: () => (isTauri() ? invoke<CompilerStatus[]>("detect_languages") : Promise.resolve([])),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });
}
