import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { isLoggedIn } from "@helpers/token";

/** Halaman login/verify: yang sudah login diarahkan ke dashboard */
export default function GuestMiddleware({ children }: { children: ReactNode }) {
  return isLoggedIn() ? <Navigate to="/" replace /> : children;
}
