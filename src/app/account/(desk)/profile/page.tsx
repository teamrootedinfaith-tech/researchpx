import type { Metadata } from "next";
import { ProfileScreen } from "@/app/account/_components/profile-page";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export default function ProfileRoute() {
  return <ProfileScreen />;
}
