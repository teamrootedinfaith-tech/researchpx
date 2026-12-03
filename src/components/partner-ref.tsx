"use client";

import { useEffect } from "react";

export function PartnerRef() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (!code) return;
    void fetch("/api/partners/click/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
  }, []);
  return null;
}
