import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, House, Menu, Moon, Newspaper, Search, Sun, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import Link from "./Link";
import { useNews } from "@/components/news/NewsProvider";
import { DEMO_MODE } from "@/lib/news-config";
import { navigationItems } from "@/lib/navigation";
import { Brand } from "./NewsElements";
import BreakingTicker from "./BreakingTicker";

const editions = [
  { href: "/newstoday", label: "আজকের সংবাদ" },
  { href: "/archive", label: "সর্বশেষ" },
  { href: "/photostory", label: "ছবি" },
  { href: "/tube", label: "ভিডিও" },
  { href: "/archive-calendar", label: "আর্কাইভ" },
  { href: "/print", label: "প্রিন্ট সংস্করণ" },
  { href: "/en", label: "English" },
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: "/admin/login", label: "অ্যাডমিন" },
];

export default function Header({ english = false }) {
  const { categories, dateLabel } = useNews();
  const [panel, setPanel] = useState(null);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const dialog = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const nav = navigationItems(categories);
  const links = [{ href: "/archive", label: "সর্বশেষ" }, ...nav, { href: "/tube", label: "ভিডিও" }]
    .filter((item, index, items) => items.findIndex(({ href }) => href === item.href) === index);

  useEffect(() => {
    if (!panel) return;
    const element = dialog.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    if (panel === "search") element.querySelector("input")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      opener?.focus();
    };
  }, [panel]);

  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    setDark(!dark);
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", !dark);
    try {
      localStorage.setItem("ajke-theme", theme);
    } catch {
      // The current page can still switch themes when storage is unavailable.
    }
  }

  function submit(event) {
    event.preventDefault();
    const search = query.trim();
    if (!search) return;
    setPanel(null);
    navigate(`/search?q=${encodeURIComponent(search)}`);
  }

  return (
    <header className="publication-header">
      <div className="publication-utility">
        <div className="site-width">
          <span className="publication-date"><CalendarDays size={15} aria-hidden="true" />{dateLabel}</span>
          <div className="publication-utility-links">
            <Link href="/archive-calendar">আর্কাইভ</Link>
            <Link href={english ? "/" : "/en"} lang={english ? "bn" : "en"}>{english ? "বাংলা" : "English"}</Link>
          </div>
        </div>
      </div>
      <div className="site-width publication-masthead">
        <button className="publication-icon" type="button" onClick={() => setPanel("menu")} aria-label="সব বিভাগ খুলুন">
          <Menu size={23} />
        </button>
        <Brand english={english} />
        <div className="publication-actions">
          <button className="publication-icon" type="button" onClick={toggleTheme} aria-label="ডার্ক মোড" aria-pressed={dark}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="publication-icon" type="button" onClick={() => setPanel("search")} aria-label="সংবাদ খুঁজুন">
            <Search size={21} />
          </button>
          <Link href="/print" className="publication-edition"><Newspaper size={18} aria-hidden="true" />প্রিন্ট সংস্করণ</Link>
        </div>
      </div>
      <nav className="publication-nav" aria-label="প্রধান নেভিগেশন">
        <div className="site-width">
          <Link href="/" aria-label="প্রথম পাতা" aria-current={pathname === "/" ? "page" : undefined}><House size={18} /></Link>
          {links.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </nav>
      <BreakingTicker demo={DEMO_MODE} />
      {panel && (
        <dialog className="publication-dialog" ref={dialog}
          aria-label={panel === "search" ? "সংবাদ খুঁজুন" : "সব বিভাগ"}
          onCancel={(event) => { event.preventDefault(); setPanel(null); }}
          onClick={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
          <div className="publication-panel">
            <div className="publication-panel-heading">
              <h2>{panel === "search" ? "সংবাদ খুঁজুন" : "সব বিভাগ"}</h2>
              <button type="button" className="publication-icon" aria-label="বন্ধ করুন" onClick={() => setPanel(null)}><X size={23} /></button>
            </div>
            <form className="publication-search" onSubmit={submit}>
              <input aria-label="শিরোনাম বা বিষয়" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="শিরোনাম বা বিষয় লিখুন" required />
              <button type="submit">খুঁজুন</button>
            </form>
            {panel === "menu" && <nav className="publication-panel-links" aria-label="সব পাতা">
              {[...nav, ...editions].filter((item, index, items) => items.findIndex(({ href }) => href === item.href) === index).map(({ label, href }) => (
                <Link key={href} href={href} onClick={() => setPanel(null)}>{label}<ArrowRight size={15} aria-hidden="true" /></Link>
              ))}
            </nav>}
          </div>
        </dialog>
      )}
    </header>
  );
}
