import { CircleUserRound, Mail, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/admin/AdminLayout";
import { useAdminAuth } from "@/lib/admin-auth";
import { adminRoleLabel, authorName } from "@/lib/admin-workflow";

export default function AccountPage() {
  const { user } = useAdminAuth();
  return <>
    <PageHeader title="আমার অ্যাকাউন্ট" description="নিউজরুমে আপনার পরিচয় ও দায়িত্ব দেখুন।" />
    <section className="cms-panel cms-profile" aria-label="অ্যাকাউন্টের তথ্য">
      <span className="cms-avatar"><CircleUserRound size={28} aria-hidden="true" /></span>
      <strong>{authorName(user)}</strong>
      <dl>
        <div><dt><Mail size={17} aria-hidden="true" /> ইমেইল</dt><dd>{user.email}</dd></div>
        <div><dt><ShieldCheck size={17} aria-hidden="true" /> দায়িত্ব</dt><dd>{adminRoleLabel(user.role)}</dd></div>
      </dl>
    </section>
  </>;
}
