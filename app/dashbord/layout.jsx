import { noIndexRobots } from "../../lib/site";

export const metadata = {
  title: "Admin Dashboard",
  robots: noIndexRobots,
};

export default function DashboardLayout({ children }) {
  return children;
}
