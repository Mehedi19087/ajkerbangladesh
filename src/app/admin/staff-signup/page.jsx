import { useState } from "react";
import Link from "@/components/common/Link";
import { Button, Input, Label, Select } from "@/components/admin/ui";
import { authApi } from "@/lib/api-client";

const roles = [{ value: "REPORTER", label: "রিপোর্টার" }, { value: "EDITOR", label: "সম্পাদক" }];

export default function StaffSignupPage() {
  const [role, setRole] = useState("REPORTER");
  const [working, setWorking] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (working) return;
    const fields = new FormData(event.currentTarget);
    setWorking(true);
    setError("");
    try {
      await authApi.requestStaffAccess({ email: fields.get("email").trim(), password: fields.get("password"), role });
      setSubmitted(true);
    } catch (error) {
      setError(error.name === "TimeoutError" ? "সার্ভার সময়মতো উত্তর দেয়নি। আবার চেষ্টা করুন।" : error.message);
    } finally {
      setWorking(false);
    }
  }

  return <main className="min-h-screen grid place-items-center p-4 bg-[#f3f6f3] text-[#17291e] font-bangla">
    <section className="bg-white border border-[#dce6de] rounded-xl p-6 sm:p-8 w-full max-w-md">
      <Link href="/" aria-label="আজকে বাংলাদেশ"><img className="publication-logo mb-5" src="/images/ajke-bangladesh.webp" alt="আজকে বাংলাদেশ" width={1086} height={362} /></Link>
      <h1 className="text-2xl font-bold">নিউজরুমে যোগ দিন</h1>
      {submitted ? <p role="status" className="mt-4 bg-emerald-50 p-3 rounded-lg text-sm text-emerald-900">আবেদন জমা হয়েছে। পোর্টাল মালিক অনুমোদন দিলে এই অ্যাকাউন্ট দিয়ে লগইন করতে পারবেন।</p> : <>
        <p className="text-sm text-neutral-600 mt-2 mb-5">রিপোর্টার বা সম্পাদক হিসেবে কাজ করার অনুমতির জন্য আবেদন করুন।</p>
        <form onSubmit={submit} className="space-y-4">
          <div><Label htmlFor="staff-email">ইমেইল</Label><Input id="staff-email" name="email" type="email" required maxLength={150} autoComplete="email" /></div>
          <div><Label htmlFor="staff-password">পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label><Input id="staff-password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></div>
          <div><Label htmlFor="staff-role">দায়িত্ব</Label><Select id="staff-role" value={role} onChange={setRole} options={roles} /></div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <Button type="submit" className="w-full" disabled={working}>{working ? "জমা হচ্ছে…" : "আবেদন জমা দিন"}</Button>
        </form>
      </>}
      <Link href="/admin/login" className="mt-4 inline-block text-sm underline text-[#126344]">লগইনে ফিরুন</Link>
    </section>
  </main>;
}
