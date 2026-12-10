import Link from "@/components/common/Link";
import { ChevronRight, Camera, Play } from "lucide-react";
import NewsImage from "@/components/news/NewsImage";
import PublicAd from "@/components/news/PublicAd";

export function Brand({ english = false, className = "", imgClassName = "" }) {
  return (
    <Link
      href={english ? "/en" : "/"}
      className={`inline-flex items-center gap-3 ${className}`}
      aria-label={
        english ? "Ajke Bangladesh home" : "আজকে বাংলাদেশ — প্রথম পাতা"
      }
    >
      <img
        src="/images/ajke-bangladesh.webp"
        alt="আজকে বাংলাদেশ"
        width={1086}
        height={362}
        className={`publication-logo ${imgClassName}`}
        fetchPriority="high"
      />
    </Link>
  );
}
export function AdSlot({ rail = false }) {
  return <PublicAd slot={rail ? "SIDEBAR" : "BANNER_TOP"} />;
}
export function PageHeading({ title, links = [], children }) {
  return (
    <div className="page-heading">
      <h1>{title}</h1>
      {links.length > 0 && (
        <nav aria-label={`${title} বিভাগ`} className="subnav">
          {links.map((l) => (
            <Link key={l.label} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
      {children}
    </div>
  );
}
export function SectionHeading({ title, href, children }) {
  return (
    <div className="section-heading">
      <h2>
        <Link href={href}>
          {title}
          <ChevronRight size={25} />
        </Link>
      </h2>
      {children}
    </div>
  );
}
export function NewsCard({
  news,
  variant = "standard",
  description = true,
  priority = false,
}) {
  if (!news) return null;
  return (
    <article
      className={`news-card card-${variant} ${!news.image ? "card-text" : ""}`}
    >
      <Link href={`/news/${news.id}`} className="card-link">
        {news.image && (
          <div className="news-image">
            <NewsImage
              src={news.image}
              maxWidth={variant === "compact" ? 320 : 640}
              alt={news.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
            />
            {(news.videoUrl || news.mediaType === "video") && (
              <span className="media-badge">
                <Play size={18} fill="currentColor" />
              </span>
            )}
            {news.photos && (
              <span className="media-badge">
                <Camera size={18} />
              </span>
            )}
          </div>
        )}
        <div className="card-copy">
          <h3>
            {news.isLive && <span className="live-label">সরাসরি • </span>}
            {news.title}
          </h3>
          {description && news.subtitle && (
            <p className="card-description">{news.subtitle}</p>
          )}
          <time>{news.publishedAt}</time>
        </div>
      </Link>
    </article>
  );
}
export function MostRead({ title = "সর্বশেষ সংবাদ", articles = [] }) {
  const list = [...articles]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);
  return (
    <section className="most-read">
      <h2>{title}</h2>
      {list.map((n, i) => (
        <Link href={`/news/${n.id}`} key={n.id}>
          <span>{(i + 1).toLocaleString("bn-BD")}</span>
          <h3>{n.title}</h3>
        </Link>
      ))}
    </section>
  );
}
