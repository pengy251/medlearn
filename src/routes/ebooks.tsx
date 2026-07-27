import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ebooks")({
  component: EbooksLayout,
});

function EbooksLayout() {
  return <Outlet />;
}