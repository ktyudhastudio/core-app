import { Link } from "react-router-dom";
import PageMeta from "@components/common/PageMeta";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <PageMeta title="Page not found" />
      <div className="text-6xl font-semibold text-primary">404</div>
      <p className="text-muted-foreground">Page not found.</p>
      <Link to="/" className="rounded-control bg-primary px-5 py-2 text-sm text-primary-foreground">
        Back to dashboard
      </Link>
    </div>
  );
}
