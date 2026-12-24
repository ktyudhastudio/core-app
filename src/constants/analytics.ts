import * as Sentry from "@sentry/react";
import ReactGA from "react-ga4";
import type { createBrowserRouter } from "react-router-dom";
import config from "./config";

type Router = ReturnType<typeof createBrowserRouter>;

let hasSubscribed = false;
let initialized = false;

const isLocalhost = () => ["localhost", "127.0.0.1"].includes(window.location.hostname);

export function initAnalytics() {
  if (initialized) return;
  initialized = true;

  const apiRegex = new RegExp(config.BASE_API_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (config.GA_ID && !isLocalhost()) ReactGA.initialize(config.GA_ID);

  if (!config.SENTRY_DSN) return;

  Sentry.init({
    dsn: config.SENTRY_DSN,
    environment: config.APP_ENV,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ["localhost", apiRegex],
  });
}

export function subscribeGA(router: Router) {
  if (hasSubscribed || !config.GA_ID || isLocalhost()) return;
  hasSubscribed = true;

  const sendPageView = (location: Router["state"]["location"]) =>
    ReactGA.send({ hitType: "pageview", page: location.pathname + location.search, title: document.title });

  sendPageView(router.state.location);
  router.subscribe((state) => sendPageView(state.location));
}
