import { useEffect, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { isLoggedIn as hasToken } from "@helpers/token";
import { getMe } from "@services/auth/hooks/useGetMe";
import useGlobalStore from "@store/useStore";

/** Guard halaman yang butuh login (cookie `token`) */
export default function AuthMiddleware({ children }: { children: ReactNode }) {
  const setMe = useGlobalStore((state) => state.setMe);
  const isLoggedIn = hasToken();

  useEffect(() => {
    if (!isLoggedIn) return;

    getMe()
      .then(({ data }) => setMe(data.data))
      .catch(() => setMe(undefined));
  }, [isLoggedIn, setMe]);

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}
