import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminOrdersResponseSchema, isoDateSchema } from "@bento/shared";
import { AdminHeader, AdminNav } from "@/components/admin/admin-chrome";
import { todayInIsrael } from "@/components/admin/admin-days";
import { OrdersBoard } from "@/components/admin/orders-board";
import { ApiError, apiFetch } from "@/lib/api";

const ADMIN_COOKIE = "bento_admin";

type Props = { searchParams: Promise<{ date?: string | string[] }> };

// Orders for one pickup day, loaded on the server with the owner's cookie (PRD story 13).
// The API checks the session; a 401 sends the owner back to the login screen.
export default async function AdminOrdersPage({ searchParams }: Props) {
  const today = todayInIsrael();
  const { date } = await searchParams;
  const day = typeof date === "string" && isoDateSchema.safeParse(date).success ? date : today;

  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) redirect("/admin/login");

  let data;
  try {
    data = await apiFetch(`/admin/orders?date=${day}`, adminOrdersResponseSchema, {
      headers: { cookie: `${ADMIN_COOKIE}=${encodeURIComponent(token)}` },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/admin/login");
    throw error;
  }

  return (
    <>
      <AdminHeader title="הזמנות" />
      <OrdersBoard key={data.date} today={today} initial={data} />
      <AdminNav active="/admin/orders" />
    </>
  );
}
