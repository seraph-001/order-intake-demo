import type { Metadata } from "next";

export const metadata: Metadata = { title: "Intake · Order Intake" };

export default function IntakePage() {
  return (
    <section aria-labelledby="intake-heading">
      <h1 id="intake-heading">Intake</h1>
      <p className="muted">Upload a PDF or paste an email purchase order. Coming in a later PR.</p>
    </section>
  );
}
