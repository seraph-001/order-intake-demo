import { SignInForm } from "@/components/sign-in-form";

export default function SignInPage() {
  return (
    <main className="auth">
      <div className="card">
        <h1>Order Intake</h1>
        <p className="muted">Sign in to turn email and PDF purchase orders into draft orders.</p>
        <SignInForm />
      </div>
    </main>
  );
}
