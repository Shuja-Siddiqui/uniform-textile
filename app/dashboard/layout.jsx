import { noIndexRobots } from "../../lib/site";

export const metadata = {
  title: "Admin Dashboard",
  robots: noIndexRobots,
};

export default function DashboardAliasLayout({ children }) {
  return children;
}
