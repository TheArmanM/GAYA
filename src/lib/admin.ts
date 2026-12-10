// Email satu-satunya akun yang boleh login ke dashboard admin.
// Harus sama persis dengan isAdmin() di firestore.rules & storage.rules
// (di sanalah keamanan sebenarnya ditegakkan; guard di UI hanya penghalang
// tampilan). Email ini bukan secret — sudah tertera di rules yang ter-commit.
// Akun dibuat manual di Firebase Console, tidak ada registrasi publik.
export const ADMIN_EMAIL = "nixianoxi@gmail.com";

export function isAdminEmail(email: string | null | undefined): boolean {
  return Boolean(email) && email!.toLowerCase() === ADMIN_EMAIL.toLowerCase();
}
