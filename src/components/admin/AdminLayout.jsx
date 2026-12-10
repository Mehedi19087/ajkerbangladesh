import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight, BarChart3, ChevronRight, CircleUserRound, ClipboardCheck, FilePlus2, Files,
  FolderTree, House, LogOut, Megaphone, Menu, Network, ShieldCheck, Users, X,
} from "lucide-react";
import Link from "@/components/common/Link";
import { useAdminAuth } from "@/lib/admin-auth.jsx";
import { adminRoleLabel, articleListHref, authorName, canUseAdminPath } from "@/lib/admin-workflow.js";
import { isEditorRole, isOwnerRole } from "@/lib/api-client.js";

function adminNavigation(role) {
  const editor = isEditorRole(role);
  return [
    {
      title: "কর্মক্ষেত্র",
      links: [
        { href: "/admin/dashboard", label: "ড্যাশবোর্ড", icon: House, path: "/admin/dashboard" },
        { href: "/admin/articles/new", label: "সংবাদ লিখুন", icon: FilePlus2, path: "/admin/articles/new" },
        { href: articleListHref("ALL", editor ? "mine" : "team"), label: "আমার লেখা", icon: Files, personal: true },
        ...(editor ? [{ href: articleListHref("PENDING"), label: "সম্পাদনা ডেস্ক", icon: ClipboardCheck, personal: false }] : []),
      ],
    },
    ...(editor ? [{
      title: "পোর্টাল পরিচালনা",
      links: [
        { href: "/admin/categories", label: "সংবাদ বিভাগ", icon: FolderTree },
        { href: "/admin/editorial-board", label: "সম্পাদনা পরিষদ", icon: ShieldCheck },
        { href: "/admin/ads", label: "বিজ্ঞাপন", icon: Megaphone },
        { href: "/admin/facebook", label: "ফেসবুক", icon: Network },
        { href: "/admin/analytics", label: "অ্যানালিটিক্স", icon: BarChart3 },
        ...(isOwnerRole(role) ? [{ href: "/admin/users", label: "দল ও অনুমতি", icon: Users }] : []),
      ],
    }] : []),
    {
      title: "অ্যাকাউন্ট",
      links: [{ href: "/admin/account", label: "আমার অ্যাকাউন্ট", icon: CircleUserRound }],
    },
  ];
}

function activeLink(item, pathname, search, editor) {
  if (typeof item.personal === "boolean") {
    return pathname === "/admin/articles" &&
      item.personal === (!editor || new URLSearchParams(search).get("scope") === "mine");
  }
  const path = item.path || item.href;
  return pathname === path || pathname.startsWith(`${path}/`);
}

function Sidebar({ user, onNavigate, onLogout, mobile = false }) {
  const { pathname, search } = useLocation();
  const editor = isEditorRole(user.role);
  const groups = adminNavigation(user.role);
  if (!canUseAdminPath("/admin/dashboard", user.role)) groups.shift();
  return (
    <div className="cms-sidebar">
      <div className="cms-brand">
        <Link href={canUseAdminPath("/admin/dashboard", user.role) ? "/admin/dashboard" : "/admin/account"} onClick={onNavigate} aria-label="আজকে বাংলাদেশ কর্মক্ষেত্র">
          <img src="/images/ajke-bangladesh.webp" alt="আজকে বাংলাদেশ" width={1086} height={362} />
        </Link>
        {mobile && <button type="button" className="cms-icon-button" onClick={onNavigate} aria-label="মেনু বন্ধ করুন"><X size={21} /></button>}
      </div>
      <nav aria-label="অ্যাডমিন মেনু" className="cms-nav">
        {groups.map(({ title, links }) => <section key={title}>
          <h2>{title}</h2>
          {links.map((item) => {
            const Icon = item.icon;
            return <Link href={item.href} key={item.href} onClick={onNavigate}
              aria-current={activeLink(item, pathname, search, editor) ? "page" : undefined}>
              <Icon size={18} aria-hidden="true" />{item.label}
            </Link>;
          })}
        </section>)}
      </nav>
      <div className="cms-sidebar-footer">
        <Link href="/" target="_blank" rel="noreferrer">ওয়েবসাইট দেখুন <ArrowUpRight size={16} aria-hidden="true" /></Link>
        <button type="button" onClick={onLogout}><LogOut size={16} aria-hidden="true" /> লগ আউট</button>
      </div>
    </div>
  );
}

export default function AdminWorkspace() {
  const { user, loading, logout } = useAdminAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const current = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      current.close();
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [menuOpen]);

  if (loading) return <div className="min-h-screen grid place-items-center" role="status">কর্মক্ষেত্র লোড হচ্ছে…</div>;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: pathname + search }} />;

  if (!canUseAdminPath(pathname, user.role)) {
    return <Navigate replace to={user.role === "REPORTER" ? "/admin/dashboard" : "/admin/account"} />;
  }

  const active = adminNavigation(user.role).flatMap((group) => group.links)
    .find((item) => activeLink(item, pathname, search, isEditorRole(user.role)));
  const label = active?.label || (pathname.endsWith("/edit") ? "সংবাদ সম্পাদনা" : "সংবাদ ডেস্ক");

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="cms">
      <a href="#cms-main" className="sr-only focus:not-sr-only">মূল অংশে যান</a>
      <aside className="cms-desktop-sidebar"><Sidebar user={user} onLogout={handleLogout} /></aside>
      {menuOpen && <dialog ref={dialog} className="cms-drawer" aria-label="অ্যাডমিন মেনু"
        onCancel={(event) => { event.preventDefault(); setMenuOpen(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) setMenuOpen(false); }}>
        <Sidebar user={user} mobile onNavigate={() => setMenuOpen(false)} onLogout={handleLogout} />
      </dialog>}
      <div className="cms-content">
        <header className="cms-topbar">
          <div className="cms-breadcrumb">
            <button className="cms-icon-button cms-mobile-menu" type="button" aria-label="মেনু খুলুন" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
            <span className="cms-breadcrumb-root">নিউজরুম</span><ChevronRight size={15} aria-hidden="true" /><strong>{label}</strong>
          </div>
          <Link className="cms-account" href="/admin/account" aria-label="আমার অ্যাকাউন্ট">
            <span className="cms-avatar"><CircleUserRound size={24} aria-hidden="true" /></span>
            <span><strong>{authorName(user)}</strong><small>{adminRoleLabel(user.role)}</small></span>
          </Link>
        </header>
        <main id="cms-main" className="cms-main" tabIndex={-1}>
          {import.meta.env.DEV && import.meta.env.MODE === "newsroom-preview" && <p className="cms-local-preview">লোকাল প্রিভিউ · এই পরিবর্তনগুলো নমুনা ডেটায় হচ্ছে</p>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, children }) {
  return (
    <div className="cms-page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="cms-page-actions">{children}</div>}
    </div>
  );
}
