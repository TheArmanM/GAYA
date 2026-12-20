"use client";

// Mencatat pengunjung unik per browser per hari ke Google Sheet
// (tab Pengunjung) lewat POST /api/track. visitorId anonim disimpan
// di localStorage; tidak ada IP/fingerprint yang dikirim. Halaman
// admin tidak dihitung sebagai kunjungan publik.

import { useEffect } from "react";

const VISITOR_KEY = "cw_visitor_id";
const VISITED_DATE_KEY = "cw_visited_date";

function jakartaToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getOrCreateVisitorId(): string {
  let visitorId = window.localStorage.getItem(VISITOR_KEY);
  if (!visitorId) {
    visitorId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_KEY, visitorId);
  }
  return visitorId;
}

export default function VisitorTracker() {
  useEffect(() => {
    if (window.location.pathname.startsWith("/singdue")) return;

    const today = jakartaToday();
    if (window.localStorage.getItem(VISITED_DATE_KEY) === today) return;

    const visitorId = getOrCreateVisitorId();
    // Tandai dulu agar tidak dobel bila effect berjalan dua kali.
    window.localStorage.setItem(VISITED_DATE_KEY, today);

    const body = JSON.stringify({ visitorId, path: window.location.pathname });
    try {
      const sent = navigator.sendBeacon?.(
        "/api/track",
        new Blob([body], { type: "application/json" }),
      );
      if (!sent) throw new Error("sendBeacon gagal");
    } catch {
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  }, []);

  return null;
}
