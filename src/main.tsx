import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import * as Sentry from "@sentry/react";

import { AppWrapper } from "@components/common/PageMeta";
import Spinner from "@components/ui/spinner";
import Toaster from "@components/ui/Toaster";
import { ThemeProvider } from "@context/ThemeContext";
import { initAnalytics, subscribeGA } from "@constants/analytics";
import getBrowserRoutes from "@routes/index.routes";

import "@styles/index.css";

initAnalytics();

const router = Sentry.wrapCreateBrowserRouterV7(createBrowserRouter)(getBrowserRoutes());

subscribeGA(router);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AppWrapper>
        <Suspense fallback={<Spinner fullscreen />}>
          <RouterProvider router={router} />
        </Suspense>
        <Toaster />
      </AppWrapper>
    </ThemeProvider>
  </StrictMode>,
);
