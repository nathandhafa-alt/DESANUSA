import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth/AuthPages";

export const Route = createFileRoute("/reset-sandi")({
  validateSearch: (search: Record<string, unknown>) => ({ email: typeof search.email === "string" ? search.email : "" }),
  component: function ResetPasswordRoute() {
    const { email } = Route.useSearch();
    return <ResetPasswordPage email={email} />;
  },
});
