import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/src/lib/dbConnect";
import UserModel from "@/src/models/user";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: Request) {
  try {
    const { email, code, password } = await request.json();
    if (typeof email !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code) || typeof password !== "string" || password.length < 6) {
      return NextResponse.json({ success: false, message: "Enter a valid email, six-digit code, and password of at least 6 characters." }, { status: 400 });
    }

    await dbConnect();
    const user = await UserModel.findOne({
      email: { $regex: `^${escapeRegex(email.trim())}$`, $options: "i" },
      isVerified: true,
    });
    const now = new Date();
    const submittedHash = createHash("sha256").update(code).digest();
    const storedHash = user?.passwordResetCode ? Buffer.from(user.passwordResetCode, "hex") : Buffer.alloc(0);
    const codeMatches = storedHash.length === submittedHash.length && timingSafeEqual(storedHash, submittedHash);
    if (!user || !codeMatches || !user.passwordResetExpiry || user.passwordResetExpiry <= now) {
      return NextResponse.json({ success: false, message: "The reset code is invalid or expired. Request a new one." }, { status: 400 });
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordResetCode = undefined;
    user.passwordResetExpiry = undefined;
    await user.save();

    return NextResponse.json({ success: true, message: "Password reset successfully. You can now sign in." });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ success: false, message: "Unable to reset the password right now." }, { status: 500 });
  }
}
