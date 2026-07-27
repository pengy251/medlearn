import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/semestres/$semesterId/module/$moduleId/examens/$examId/resultats")({
  component: () => <Outlet />,
});