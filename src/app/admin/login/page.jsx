
import Link from "@/components/common/Link";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ApiError } from "@/lib/api-client.js";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { Button, Input, Label } from "@/components/admin/ui.jsx";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      const next = typeof state?.from === "string" && state.from.startsWith("/admin/") ? state.from : "/admin/dashboard";
      navigate(next, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "লগইন ব্যর্থ হয়েছে");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#f4f7fa] px-4 font-sans text-[#0f172a]">
      <div className="w-full max-w-sm bg-white border border-[#dce3ec] rounded-xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex" aria-label="আজকে বাংলাদেশ">
            <img className="publication-logo !w-[190px]" src="/images/ajke-bangladesh.webp" alt="আজকে বাংলাদেশ" width={1086} height={362} />
          </Link>
          <h1 className="mt-4 text-xl font-bold text-[#17291e]">নিউজরুমে প্রবেশ</h1>
          {import.meta.env.DEV && import.meta.env.MODE === "newsroom-preview" && <p className="cms-local-preview mt-3">লোকাল প্রিভিউ · নমুনা অ্যাকাউন্ট</p>}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">ইমেইল</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@example.com"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor="password">পাসওয়ার্ড</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "প্রবেশ করা হচ্ছে…" : "প্রবেশ করুন"}
          </Button>
          <p className="text-sm text-center text-neutral-500 pt-2">
            নতুন এখানে?{" "}
            <Link href="/admin/staff-signup" className="text-neutral-900 font-semibold underline">
              দলে যোগ দেওয়ার আবেদন করুন
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
