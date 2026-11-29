import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withDb } from "@/lib/db-error";
import { isProfileComplete } from "@/lib/profile";

async function currentUser() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ authenticated: false, user: null });
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      membershipTier: user.membershipTier,
      membershipCycle: user.membershipCycle,
      pointsBalance: user.pointsBalance,
      emailVerified: Boolean(user.emailVerifiedAt),
      profileComplete: isProfileComplete(user),
      researcherType: user.researcherType,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  });
}

export const GET = withDb("account", currentUser);
