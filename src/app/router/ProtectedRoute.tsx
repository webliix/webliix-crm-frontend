import { useEffect, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/app/store/redux";
import { LoadingScreen } from "@/shared/components/ui";
import { selectAuth } from "@/modules/auth/store/selectors";
import { useCurrentUser } from "@/modules/auth/hooks/useCurrentUser";
import { setUser, logout } from "@/modules/auth/store/authSlice";
import { sessionService } from "@/shared/security/session.service";

interface Props {
  children: ReactNode;
}

export function ProtectedRoute({ children }: Props) {
  const dispatch = useAppDispatch();
  const { accessToken, user, loading } = useAppSelector(selectAuth);
  const hasValidSession = Boolean(accessToken) && sessionService.isAuthenticated();

  const { data: currentUser, isLoading: isUserLoading, isError } = useCurrentUser(hasValidSession);

  useEffect(() => {
    if (!hasValidSession) {
      sessionService.clearSession("SESSION_EXPIRED");
      dispatch(logout());
    }
  }, [hasValidSession, dispatch]);

  useEffect(() => {
    if (currentUser && !user) {
      dispatch(setUser(currentUser));
    }
  }, [currentUser, user, dispatch]);

  useEffect(() => {
    if (isError) {
      sessionService.clearSession("SESSION_EXPIRED");
      dispatch(logout());
    }
  }, [isError, dispatch]);

  if (!hasValidSession) {
    return <Navigate to="/login" replace />;
  }

  if (loading || (isUserLoading && !user)) {
    return <LoadingScreen message="Verifying workspace session..." />;
  }

  if (isError && !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
