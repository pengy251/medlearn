import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/semestres")({
  component: SemestresLayout,
});

function SemestresLayout() {
  return <Outlet />;
}