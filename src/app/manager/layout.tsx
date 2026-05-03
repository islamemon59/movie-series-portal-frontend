import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function ManagerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <DashboardShell role="manager" title="Manager Insights">{children}</DashboardShell>;
}
