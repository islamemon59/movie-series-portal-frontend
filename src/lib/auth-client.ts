import { createAuthClient } from "better-auth/react";

const API_BASE_PATH = process.env.NEXT_PUBLIC_API_BASE_PATH || "/backend";
const APP_ORIGIN = (
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

const authBaseURL =
  typeof window === "undefined"
    ? `${APP_ORIGIN}${API_BASE_PATH}/auth`
    : `${window.location.origin}${API_BASE_PATH}/auth`;

export const authClient = createAuthClient({
  baseURL: authBaseURL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;
