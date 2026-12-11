import { ArrowUpRight } from "lucide-react";
import Link from "./Link";
import { useNews } from "@/components/news/NewsProvider";

export default function BreakingTicker() {
  const { articles } = useNews();
  const lead = articles.find((article) => article.isLive) || articles[0];
  if (!lead) return null;

  return (
    <div className="publication-ticker">
      <div className="site-width">
        <span className="publication-ticker-label">শিরোনাম</span>
        <Link className="publication-ticker-story" href={`/news/${encodeURIComponent(lead.id)}`}>
          {lead.title} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
