"use client";

import { accountLabel, useAccount } from "@/app/account/_components/account-data";
import { VerifyBanner, cardClass } from "@/app/account/_components/account-bits";
import Link from "next/link";

export function ProfileScreen() {
  const { user } = useAccount();
  const name = accountLabel(user);
  return (
    <section className="mx-auto grid min-w-0 max-w-xl gap-4">
      {!user.emailVerified && <VerifyBanner user={user} />}
      {user.emailVerified && (
      <>
      <div className="flex items-center gap-3">
        <span className="flex size-14 items-center justify-center rounded-full bg-[#184a3c] text-xl text-white">{name.charAt(0).toUpperCase()}</span>
        <div>
          <h1 className="text-[22px] font-semibold break-words">{name}</h1>
          <p className="text-sm break-all text-[#4d6558]">{user.email || "—"}</p>
        </div>
      </div>
      <section className={`${cardClass} p-4 text-sm`}>
        <dl className="grid gap-3">
          <div>
            <dt className="text-[#4d6558]">Name</dt>
            <dd className="font-medium">{user.name?.trim() || "—"}</dd>
          </div>
          <div>
            <dt className="text-[#4d6558]">Email</dt>
            <dd className="font-medium">{user.email || "—"}</dd>
          </div>
          <div>
            <dt className="text-[#4d6558]">Email status</dt>
            <dd className="font-medium">{user.emailVerified ? "Verified" : "Not verified"}</dd>
          </div>
        </dl>
      </section>
      <p className="text-sm text-[#4d6558]">Orders stay on this account. Certificates are available on request. Research use only. 21+.</p>
      </>
      )}
      <Link href="/" className="inline-flex h-11 w-fit items-center rounded-lg border border-[#e3e8e5] bg-white px-4 text-sm">
        View store
      </Link>
      <button
        type="button"
        className="h-11 w-fit rounded-lg border border-[#e3e8e5] bg-white px-4 text-sm"
        onClick={async () => {
          await fetch("/api/auth/logout/", { method: "POST" });
          window.location.href = "/";
        }}
      >
        Sign out
      </button>
    </section>
  );
}
