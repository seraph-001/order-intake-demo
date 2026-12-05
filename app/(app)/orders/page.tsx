import type { Metadata } from "next";

export const metadata: Metadata = { title: "Orders · Order Intake" };

export default function OrdersPage() {
  return (
    <section aria-labelledby="orders-heading">
      <h1 id="orders-heading">Orders</h1>
      <p className="muted">Approved orders will be listed here. Coming in a later PR.</p>
    </section>
  );
}
