import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/types";
import { getTenantScopeOrRedirect } from "@/lib/admin-scope";
import { tenantMayDelete } from "@/lib/api-helpers";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { DeleteOrderButton } from "@/components/admin/DeleteOrderButton";

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: Props) {
  const { tenantId, role } = await getTenantScopeOrRedirect();
  const allowDeleteRecords = tenantMayDelete(role);
  const { id } = await params;

  const order = await prisma.order.findFirst({
    where: { id, tenantId },
    include: { landingPage: { select: { id: true, slug: true, title: true } } },
  });
  if (!order) notFound();

  const items = order.items as Array<{
    productName: string;
    variantLabel: string | null;
    quantity: number;
    unitPrice: number;
  }>;

  return (
    <div>
      <Link href="/admin/orders" className="text-sm font-medium text-emerald-700 hover:underline">
        ← Orders
      </Link>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 font-mono">{order.orderNumber}</h1>
          <p className="mt-1 text-neutral-600">
            {order.createdAt.toLocaleString("en-BD", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
        </div>
        <OrderStatusForm
          key={order.status + order.updatedAt.toISOString()}
          orderId={order.id}
          currentStatus={order.status}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-neutral-900">Customer</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <dt className="text-neutral-500">Name</dt>
              <dd className="font-medium text-neutral-900">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Phone</dt>
              <dd className="font-medium text-neutral-900">{order.customerPhone}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Address</dt>
              <dd className="text-neutral-800">{order.customerAddress}</dd>
            </div>
            {order.notes ? (
              <div>
                <dt className="text-neutral-500">Notes</dt>
                <dd className="text-neutral-800">{order.notes}</dd>
              </div>
            ) : null}
            {order.landingPage ? (
              <div className="border-t border-neutral-100 pt-4">
                <dt className="text-neutral-500">Campaign</dt>
                <dd className="mt-1 text-neutral-800">{order.landingPage.title}</dd>
                <dd className="mt-1">
                  <Link
                    href={`/landing/${order.landingPage.slug}`}
                    target="_blank"
                    className="text-sm font-medium text-emerald-700 hover:underline"
                  >
                    /landing/{order.landingPage.slug}
                  </Link>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-neutral-900">Payment</h2>
          <p className="mt-4 text-sm capitalize text-neutral-700">
            Method: <strong>{order.paymentMethod}</strong>
          </p>
          <p className="mt-2 text-sm text-neutral-600">
            Delivery: {decimalToNumber(order.deliveryCharge).toLocaleString("en-BD")} ৳
          </p>
          <p className="mt-4 text-lg font-bold text-emerald-800">
            Total: {decimalToNumber(order.totalAmount).toLocaleString("en-BD")} ৳
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-neutral-900">Items</h2>
        <ul className="mt-4 divide-y divide-neutral-100">
          {items.map((line, i) => (
            <li key={i} className="flex justify-between py-3 text-sm">
              <span>
                <span className="font-medium text-neutral-900">{line.productName}</span>
                {line.variantLabel ? (
                  <span className="text-neutral-500"> — {line.variantLabel}</span>
                ) : null}
                <span className="text-neutral-500"> × {line.quantity}</span>
              </span>
              <span className="font-medium">
                {(line.unitPrice * line.quantity).toLocaleString("en-BD")} ৳
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50/80 p-4">
        <h2 className="text-sm font-semibold text-neutral-800">Danger zone</h2>
        <p className="mt-1 text-xs text-neutral-600">
          Remove a cancelled order from the database. Active or completed orders cannot be deleted.
        </p>
        <div className="mt-3">
          <DeleteOrderButton
            orderId={order.id}
            orderCancelled={order.status === "cancelled"}
            allowDeleteRecords={allowDeleteRecords}
          />
        </div>
      </div>
    </div>
  );
}
