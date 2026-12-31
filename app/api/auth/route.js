import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseAdmin as supabase } from "../../../lib/supabase-admin";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  createAdminSessionValue,
  readAdminSessionValue,
} from "../../../lib/admin-session";

async function getSessionUsername() {
  const cookieStore = await cookies();
  return readAdminSessionValue(cookieStore.get(ADMIN_COOKIE)?.value);
}

export async function GET() {
  const username = await getSessionUsername();
  if (!username) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 },
    );
  }

  return NextResponse.json({ success: true, username });
}

export async function POST(request) {
  try {
    const { username, passward } = await request.json();
    if (!username || !passward) {
      return NextResponse.json(
        { success: false, message: "Username and password are required." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("logindashbord")
      .select("username, passward")
      .eq("username", username)
      .maybeSingle();
    if (error || !data) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password." },
        { status: 401 },
      );
    }

    const isMatched = await bcrypt.compare(passward, data.passward);

    if (!isMatched) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password." },
        { status: 401 },
      );
    }

    const sessionValue = await createAdminSessionValue(data.username);
    if (!sessionValue) {
      return NextResponse.json(
        { success: false, message: "Login is not configured." },
        { status: 500 },
      );
    }

    const response = NextResponse.json({
      success: true,
      username: data.username,
      message: "Login successful",
    });
    response.cookies.set(ADMIN_COOKIE, sessionValue, adminCookieOptions());
    return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { success: false, message: "Login failed." },
      { status: 500 },
    );
  }
}

export async function PATCH(request) {
  try {
    const sessionUsername = await getSessionUsername();
    if (!sessionUsername) {
      return NextResponse.json(
        { success: false, message: "Not authenticated." },
        { status: 401 },
      );
    }

    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: "All password fields are required." },
        { status: 400 },
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("logindashbord")
      .select("id, passward")
      .eq("username", sessionUsername)
      .maybeSingle();
    if (error || !data) {
      return NextResponse.json(
        { success: false, message: "Admin account not found." },
        { status: 404 },
      );
    }

    const isMatched = await bcrypt.compare(currentPassword, data.passward);

    if (!isMatched) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 401 },
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const { error: updateError } = await supabase
      .from("logindashbord")
      .update({ passward: hashedPassword })
      .eq("id", data.id);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("Password update error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update password." },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out.",
  });
  response.cookies.set(ADMIN_COOKIE, "", {
    ...adminCookieOptions(),
    maxAge: 0,
  });
  return response;
}
