import { ArrowUpRight } from "lucide-react";
import Link from "./Link";
import { useNews } from "@/components/news/NewsProvider";

export default function BreakingTicker({ demo }) {
  const { articles } = useNews();
  const lead = articles.find((article) => article.isLive) || articles[0];
  if (!lead && !demo) return null;

  return (
    <div className="publication-ticker">
      <div className="site-width">
        {lead && <>
          <span className="publication-ticker-label">শিরোনাম</span>
          <Link className="publication-ticker-story" href={`/news/${encodeURIComponent(lead.id)}`}>
            {lead.title} <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </>}
        {demo && <span className="publication-demo" title="নমুনা লেখা ও কৃত্রিমভাবে তৈরি ছবি">নমুনা সংস্করণ</span>}
      </div>
    </div>
  );
}
