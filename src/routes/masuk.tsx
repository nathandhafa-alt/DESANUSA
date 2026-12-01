import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/AuthPages";

export const Route = createFileRoute("/masuk")({
  component: LoginPage,
});
