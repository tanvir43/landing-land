import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/types";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { OrderStatusTabs } from "@/components/admin/OrderStatusTabs";
import { OrderQuickStatus } from "@/components/admin/OrderQuickStatus";

export const metadata = {
  title: "Orders | Sniporder Admin",
};

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { tenantId } = await getTenantScopeOrRedirect();
  const { status } = await searchParams;

  const orders = await prisma.order.findMany({
    where: {
      tenantId,
      ...(status && status !== "all" && status !== "" ? { status: String(status) } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-neutral-900">Orders</h1>
      <p className="mt-1 text-neutral-600">Orders placed from the marketing landing page.</p>

      <div className="mt-6">
        <OrderStatusTabs current={status ?? "all"} />
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-3 font-medium">Order #</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-neutral-500">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50/80">
                    <td className="px-4 py-2">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="font-mono font-medium text-emerald-700 hover:underline"
                      >
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-neutral-900">{o.customerName}</td>
                    <td className="px-4 py-2">{o.customerPhone}</td>
                    <td className="px-4 py-2 font-semibold">
                      {decimalToNumber(o.totalAmount).toLocaleString("en-BD")} ৳
                    </td>
                    <td className="px-4 py-2">
                      <OrderQuickStatus
                        key={`${o.id}-${o.status}`}
                        orderId={o.id}
                        currentStatus={o.status}
                      />
                    </td>
                    <td className="px-4 py-2 text-neutral-500">
                      {o.createdAt.toLocaleString("en-BD", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
