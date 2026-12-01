import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth/AuthPages";

export const Route = createFileRoute("/daftar")({
  validateSearch: (search: Record<string, unknown>) => ({
    role: search.role === "mitra" ? "mitra" as const : "umkm" as const,
  }),
  component: RegisterRoute,
});

function RegisterRoute() {
  const { role } = Route.useSearch();
  return <RegisterPage initialRole={role} />;
}
