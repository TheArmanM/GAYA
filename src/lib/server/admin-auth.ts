// Verifikasi sesi admin di server untuk API route.
// Token Firebase dikirim browser lewat header Authorization: Bearer <idToken>,
// lalu diverifikasi ke Identity Toolkit (accounts:lookup) dan email-nya
// dicocokkan dengan ADMIN_EMAIL (env server). Tanpa service account.

export type AdminAuthResult =
  | { ok: true; email: string }
  | { ok: false; status: number; error: string };

function adminEmail(): string {
  return (
    process.env.ADMIN_EMAIL ??
    process.env.NEXT_PUBLIC_ADMIN_EMAIL ??
    ""
  )
    .trim()
    .toLowerCase();
}

export async function verifyAdminRequest(request: Request): Promise<AdminAuthResult> {
  const expected = adminEmail();
  if (!expected) {
    return { ok: false, status: 500, error: "ADMIN_EMAIL belum dikonfigurasi di server." };
  }

  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, error: "Token login tidak ditemukan. Silakan login admin." };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) {
    return { ok: false, status: 500, error: "Konfigurasi Firebase server belum lengkap." };
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        cache: "no-store",
      },
    );
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    const users = (data?.users as Record<string, unknown>[] | undefined) ?? [];
    const email = String(users[0]?.email ?? "").toLowerCase();

    if (!res.ok || !email) {
      return { ok: false, status: 401, error: "Sesi login tidak valid. Silakan login ulang." };
    }
    if (email !== expected) {
      return { ok: false, status: 403, error: "Akun ini tidak memiliki akses admin." };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 502, error: "Gagal memverifikasi sesi admin." };
  }
}

export function adminErrorResponse(result: Exclude<AdminAuthResult, { ok: true }>) {
  return Response.json({ error: result.error }, { status: result.status });
}
