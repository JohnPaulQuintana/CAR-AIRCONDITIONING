import { createFileRoute, redirect } from "@tanstack/react-router";

import BackupPage from "../../../components/reports/BackupPage";
import { getAuthSession } from "../../../features/auth/auth.storage";

export const Route = createFileRoute("/_authenticated/reports/backup")({
  beforeLoad: () => {
    if (getAuthSession()?.role.slug.toLowerCase() !== "admin") {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: BackupPage,
});
