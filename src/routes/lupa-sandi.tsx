import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/auth/AuthPages";

export const Route = createFileRoute("/lupa-sandi")({
  component: ForgotPasswordPage,
});
