import { createFileRoute } from "@tanstack/react-router";

import EstimateRecordsPage from "../../../components/vehicles/EstimateRecordsPage";

export const Route = createFileRoute("/_authenticated/vehicles/estimates")({
  component: EstimateRecordsPage,
});
