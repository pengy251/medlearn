import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/semestres/$semesterId")({
  component: SemesterLayout,
});

function SemesterLayout() {
  return <Outlet />;
}