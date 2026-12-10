import { ArrowUpRight } from "lucide-react";
import Link from "./Link";
import { Brand } from "./NewsElements";
import { useNews } from "@/components/news/NewsProvider";
import { categoryHref } from "@/lib/navigation";

const about = [
  ["/about", "আমাদের সম্পর্কে"],
  ["/contact", "যোগাযোগ"],
  ["/advertise", "বিজ্ঞাপন"],
  ["/privacy", "গোপনীয়তা নীতি"],
  ["/terms", "ব্যবহারের শর্ত"],
  ["/admin/login", "অ্যাডমিন"],
];

export default function Footer() {
  const { categories, editorialBoard } = useNews();
  return (
    <footer className="publication-footer">
      <div className="site-width">
        <div className="publication-footer-content">
          <div>
            <Brand />
            <p>বাংলা সংবাদপত্র</p>
          </div>
          <div>
            <h2>সংবাদ বিভাগ</h2>
            <nav aria-label="ফুটার বিভাগ">
              {categories.map(({ slug, name }) => <Link key={slug} href={categoryHref(slug)}>{name}</Link>)}
            </nav>
          </div>
          <div>
            <h2>আজকে বাংলাদেশ</h2>
            <nav aria-label="প্রকাশনা">
              {about.map(([href, label]) => <Link key={href} href={href}>{label}<ArrowUpRight size={13} aria-hidden="true" /></Link>)}
            </nav>
          </div>
        </div>
        {editorialBoard.length > 0 && <section className="publication-board">
          <h2>সম্পাদনা পরিষদ</h2>
          <ul>{editorialBoard.map((member) => <li key={member.id}><strong>{member.name}</strong> · {[member.role, member.title, member.extra, member.org].filter(Boolean).join(" · ")}</li>)}</ul>
        </section>}
        <div className="publication-footer-bottom">
          <small>© {new Date().getFullYear().toLocaleString("bn-BD", { useGrouping: false })} আজকে বাংলাদেশ।</small>
          <Link href="/archive-calendar">খবরের আর্কাইভ <ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
    </footer>
  );
}
