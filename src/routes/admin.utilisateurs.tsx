import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/utilisateurs")({
  component: () => <Outlet />,
});