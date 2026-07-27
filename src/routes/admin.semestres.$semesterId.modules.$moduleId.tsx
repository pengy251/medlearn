import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/semestres/$semesterId/modules/$moduleId")({
  component: () => <Outlet />,
});
