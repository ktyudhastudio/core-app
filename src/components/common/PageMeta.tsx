import type { ReactNode } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import config from "@constants/config";

interface Props {
  title: string;
  description?: string;
}

export default function PageMeta({ title, description = "" }: Props) {
  const fullTitle = `${title} - ${config.APP_NAME}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={`${description} ${config.APP_NAME}`.trim()} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:site_name" content={config.APP_NAME} />
    </Helmet>
  );
}

export const AppWrapper = ({ children }: { children: ReactNode }) => <HelmetProvider>{children}</HelmetProvider>;
