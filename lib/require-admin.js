import { cookies } from "next/headers";
import {
  ADMIN_COOKIE,
  readAdminSessionValue,
} from "./admin-session";

export async function getAdminSessionUsername() {
  const cookieStore = await cookies();
  return readAdminSessionValue(cookieStore.get(ADMIN_COOKIE)?.value);
}

export async function requireAdmin() {
  const username = await getAdminSessionUsername();
  if (!username) {
    return {
      username: null,
      response: Response.json(
        { success: false, message: "Not authenticated." },
        { status: 401 },
      ),
    };
  }

  return { username, response: null };
}
