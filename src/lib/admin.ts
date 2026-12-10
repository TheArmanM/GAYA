// Email satu-satunya akun yang boleh login ke dashboard admin, dibaca
// dari env NEXT_PUBLIC_ADMIN_EMAIL (.env.local / Vercel) — sengaja tidak
// di-hardcode dan tidak pernah ditampilkan di UI.
// Harus sama dengan isAdmin() di firestore.rules & storage.rules
// (di sanalah keamanan tulis data ditegakkan; guard di UI hanya
// penghalang tampilan). Akun dibuat manual di Firebase Console,
// tidak ada registrasi publik.
export const ADMIN_EMAIL =
  process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase() ?? "";

export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(ADMIN_EMAIL) && email?.toLowerCase() === ADMIN_EMAIL;
}
