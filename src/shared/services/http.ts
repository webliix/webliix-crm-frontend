import axios from "axios";
import { env } from "@/config/env";
import { sessionService } from "@/shared/security/session.service";
import { mapApiError } from "@/shared/errors/mapApiError";
import { errorHandler } from "@/shared/errors/errorHandler";

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    "X-Portal": "CRM",
  },
});

const AUTH_EXEMPT_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/verify-reset-otp",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/verify-email",
  "/api/v1/auth/resend-verification-otp",
];

http.interceptors.request.use((config) => {
  const token = sessionService.getAccessToken();
  (config.headers as any) = config.headers ?? {};
  (config.headers as any)["X-Portal"] = "CRM";
  if (token) {
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const reqUrl: string = originalRequest?.url || "";
    const isAuthPublicCall = AUTH_EXEMPT_PATHS.some((p) => reqUrl.includes(p));

    if (error.response?.status === 401 && !isAuthPublicCall) {
      if (originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          await sessionService.refresh();
          const token = sessionService.getAccessToken();
          if (token) {
            originalRequest.headers = {
              ...originalRequest.headers,
              Authorization: `Bearer ${token}`,
            };
          }
          return http(originalRequest);
        } catch {
          sessionService.clearSession("SESSION_EXPIRED");
          sessionService.redirectToLogin();
        }
      } else {
        sessionService.clearSession("SESSION_EXPIRED");
        sessionService.redirectToLogin();
      }
    }

    const appError = mapApiError(error);
    if (!(originalRequest as any)?._silentErrors) {
      errorHandler.handle(appError);
    }
    return Promise.reject(appError);
  },
);
