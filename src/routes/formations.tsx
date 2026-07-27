import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/formations")({
  component: FormationsLayout,
});

function FormationsLayout() {
  return <Outlet />;
}