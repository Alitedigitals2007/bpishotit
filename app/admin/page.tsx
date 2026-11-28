import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { isAdminAuthenticated } from "@/lib/auth";

export const metadata = {
  title: "Studio sign in",
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin/dashboard");
  }

  return (
    <main className="login-page">
      <div className="login-page__visual">
        <span>BPI / Studio</span>
        <div>
          <p>
            Photography is not a service. It is a record of the feeling you will try to describe
            to someone who was not there.
          </p>
          <strong>BPI Shot It</strong>
        </div>
      </div>
      <div className="login-panel">
        <span className="eyebrow">Private access</span>
        <h1>Welcome back.</h1>
        <p>Sign in to edit pages, build folders and publish photographs to your public portfolio.</p>
        <LoginForm />
        <small>
          Password is stored in <code>.env.local</code>. Change it before deploying.
        </small>
      </div>
    </main>
  );
}
