import { noIndexRobots } from "../../lib/site";

export const metadata = {
  title: "Staff Sign In",
  robots: noIndexRobots,
};

export default function LoginLayout({ children }) {
  return children;
}
