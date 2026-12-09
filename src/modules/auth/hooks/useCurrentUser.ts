import { useQuery } from "@tanstack/react-query";
import { authService } from "@/modules/auth/services/auth.service";
import type { CurrentUser } from "@/modules/auth/types/auth.types";
import { sessionService } from "@/shared/security/session.service";

export function useCurrentUser(enabled = true) {
  return useQuery<CurrentUser>({
    queryKey: ["current-user"],
    queryFn: async () => {
      return await authService.me();
    },
    enabled: enabled && sessionService.isAuthenticated(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}
