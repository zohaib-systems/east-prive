import { Suspense } from "react";
import AdminLoginForm from "./login-form";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<main id="main-content" className="simple-page"><h1>Loading sign-in…</h1></main>}>
      <AdminLoginForm />
    </Suspense>
  );
}
