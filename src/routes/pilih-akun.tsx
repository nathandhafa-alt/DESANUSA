import { createFileRoute } from "@tanstack/react-router";
import { SelectAccountPage } from "@/components/auth/AuthPages";

export const Route = createFileRoute("/pilih-akun")({
  component: SelectAccountPage,
});
