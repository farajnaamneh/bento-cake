"use client";

import { useRouter } from "next/navigation";
import { adminOkResponseSchema } from "@bento/shared";
import { apiFetch } from "@/lib/api";

/** Ends the admin session: the API clears the httpOnly cookie. */
export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    try {
      await apiFetch("/admin/logout", adminOkResponseSchema, { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={() => void logout()}
      className="font-label text-label-sm text-light-primary hover:underline"
    >
      יציאה
    </button>
  );
}
