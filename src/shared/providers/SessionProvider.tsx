import { useEffect, type ReactNode } from "react";
import { useAppDispatch } from "@/app/store/redux";
import { handleUnauthorized } from "@/shared/errors/handleUnauthorized";
import { sessionService } from "@/shared/security/session.service";
import { authEvents, type AuthEventType } from "@/shared/security/auth-events";

const SESSION_EVENT_KEY = "crm_session_event";

interface Props {
  children: ReactNode;
}

export function SessionProvider({ children }: Props) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const enforceAuthRedirect = () => {
      if (sessionService.isPublicAuthRoute()) {
        return;
      }
      if (!sessionService.isAuthenticated()) {
        sessionService.clearSession("SESSION_EXPIRED");
        handleUnauthorized(dispatch);
        sessionService.redirectToLogin();
      }
    };

    const handleAuthEvent = (event: AuthEventType) => {
      if (event === "SESSION_EXPIRED" || event === "LOGOUT") {
        handleUnauthorized(dispatch);
        sessionService.redirectToLogin();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage || event.key !== SESSION_EVENT_KEY) {
        return;
      }
      try {
        const payload = event.newValue ? JSON.parse(event.newValue) : null;
        if (payload?.event === "SESSION_EXPIRED" || payload?.event === "LOGOUT") {
          handleUnauthorized(dispatch);
          sessionService.redirectToLogin();
        }
      } catch {
        // Ignore malformed cross-tab event.
      }
    };

    const onFocusOrVisible = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      enforceAuthRedirect();
    };

    enforceAuthRedirect();

    const unsubscribe = authEvents.subscribe(handleAuthEvent);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    const interval = window.setInterval(enforceAuthRedirect, 30_000);

    return () => {
      unsubscribe();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.clearInterval(interval);
    };
  }, [dispatch]);

  return <>{children}</>;
}
