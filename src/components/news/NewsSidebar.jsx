import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "@/components/common/Link";
import PublicAd from "./PublicAd";
import { categoryHref } from "@/lib/navigation";

export default function NewsSidebar({ articles = [], categories = [], primary = false }) {
  const [sort, setSort] = useState("latest");
  const opinion = primary ? [] : articles.filter((article) => article.category === "opinion").slice(0, 3);
  const ranked = sort === "popular" ? [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)) : articles;

  return (
    <aside className="journal-sidebar">
      {!primary && <PublicAd slot="SIDEBAR" />}
      {articles.length > 0 && <section className="publication-ranking journal-latest" aria-label="সংবাদের তালিকা">
        <div className="publication-ranking-controls" role="group" aria-label="সংবাদের ক্রম">
          <button type="button" aria-pressed={sort === "latest"} onClick={() => setSort("latest")}>সর্বশেষ</button>
          <button type="button" aria-pressed={sort === "popular"} onClick={() => setSort("popular")}>সর্বাধিক পঠিত</button>
        </div>
        <ol aria-live="polite">
          {ranked.slice(0, 5).map((article, index) => (
            <li key={article.id}>
              <span aria-hidden="true">{(index + 1).toLocaleString("bn-BD", { minimumIntegerDigits: 2 })}</span>
              <Link href={`/news/${encodeURIComponent(article.id)}`}>
                <h3>{article.title}</h3>
                <time dateTime={article.publishedISO}>{article.publishedTime || article.publishedAt}</time>
              </Link>
            </li>
          ))}
        </ol>
        <Link className="publication-ranking-more" href="/archive">সব সংবাদ <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>}
      {primary && <PublicAd slot="SIDEBAR" />}
      {opinion.length > 0 && <section className="journal-opinion">
        <h2>মতামত ও সম্পাদকীয়</h2>
        {opinion.map((article) => <Link key={article.id} href={`/news/${encodeURIComponent(article.id)}`}><span>{article.author}</span><h3>{article.title}</h3></Link>)}
        <Link className="journal-more" href="/category/opinion">সব মতামত →</Link>
      </section>}
      {categories.length > 0 && <section className="journal-directory"><h2>সব বিভাগ</h2><div>
        {categories.map((category) => <Link key={category.slug} href={categoryHref(category.slug)}>{category.name} <span>↗</span></Link>)}
      </div></section>}
    </aside>
  );
}
