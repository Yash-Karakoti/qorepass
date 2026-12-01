import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/verify")({ component: VerifyLayout });

function VerifyLayout() {
  return <Outlet />;
}
