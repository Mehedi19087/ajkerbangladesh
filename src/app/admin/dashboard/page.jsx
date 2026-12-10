import { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BookOpenCheck, ClipboardCheck, Clock3, FilePenLine,
  Files, PenLine, RotateCcw,
} from "lucide-react";
import Link from "@/components/common/Link";
import { useAdminAuth } from "@/lib/admin-auth";
import { articlesApi, isEditorRole } from "@/lib/api-client";
import { adminRoleLabel, articleListHref, articleStates, articleState, authorName } from "@/lib/admin-workflow";

const metricIcons = { ALL: Files, DRAFT: FilePenLine, PENDING: Clock3, REJECTED: RotateCcw, PUBLISHED: BookOpenCheck };

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const editorial = isEditorRole(user.role);
  const [feed, setFeed] = useState({ rows: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    articlesApi.editorList(undefined, controller.signal)
      .then((rows) => setFeed({ rows: Array.isArray(rows) ? rows : rows?.results || [], error: "" }))
      .catch((error) => { if (!controller.signal.aborted) setFeed({ rows: null, error: error.message }); });
    return () => controller.abort();
  }, [attempt]);

  const rows = feed.rows || [];
  const counts = rows.reduce((total, article) => {
    total[article.status] = (total[article.status] || 0) + 1;
    return total;
  }, {});
  const recent = [...rows].sort((a, b) =>
    Date.parse(b.updated_at || b.created_at) - Date.parse(a.updated_at || a.created_at)).slice(0, 5);
  const dateLabel = new Intl.DateTimeFormat("bn-BD", { dateStyle: "full", timeZone: "Asia/Dhaka" });
  const shortDate = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

  return (
    <>
      <section className="cms-welcome" aria-labelledby="cms-dashboard-title">
        <div>
          <div className="cms-welcome-date">{dateLabel.format(new Date())}</div>
          <h1 id="cms-dashboard-title">নিউজরুম ড্যাশবোর্ড</h1>
          <p>স্বাগতম, <strong>{authorName(user)}</strong> <span aria-hidden="true">·</span> {adminRoleLabel(user.role)}</p>
        </div>
        <Link className="cms-button cms-button-primary" href="/admin/articles/new"><PenLine size={18} aria-hidden="true" /> নতুন সংবাদ</Link>
      </section>

      {feed.error && <div className="cms-alert" role="alert">
        <div><strong>সংবাদের হিসাব পাওয়া যায়নি।</strong><p>{feed.error}</p></div>
        <button className="cms-button cms-button-secondary" type="button" onClick={() => {
          setFeed({ rows: null, error: "" });
          setAttempt((previous) => previous + 1);
        }}>আবার চেষ্টা করুন</button>
      </div>}

      <section aria-labelledby="cms-metrics-heading" className="cms-dashboard-section">
        <div className="cms-section-heading">
          <h2 id="cms-metrics-heading">{editorial ? "নিউজরুমের সংবাদ" : "আমার সংবাদের হিসাব"}</h2>
          <Link href={articleListHref()}>{editorial ? "দলের সব লেখা" : "আমার সব লেখা"} <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="cms-metrics" aria-busy={!feed.rows && !feed.error}>
          {articleStates.map(({ value, label, description, tone }) => {
            const Icon = metricIcons[value];
            const count = value === "ALL" ? rows.length : counts[value] || 0;
            return (
              <Link className="cms-metric" key={value} href={articleListHref(value)}>
                <div className="cms-metric-top"><span className="cms-tile-icon" data-tone={tone}><Icon size={21} aria-hidden="true" /></span><ArrowUpRight size={17} aria-hidden="true" /></div>
                <strong className="cms-metric-value">{feed.rows ? count.toLocaleString("bn-BD") : "—"}</strong>
                <h3>{label}</h3>
                <p>{description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="cms-dashboard-grid">
        <section className="cms-panel" aria-labelledby="cms-recent-heading">
          <div className="cms-panel-head">
            <h2 id="cms-recent-heading">সাম্প্রতিক লেখা</h2>
            <Link href={articleListHref()}>সব দেখুন <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          {recent.length > 0 ? <ul className="cms-recent-list">
            {recent.map((article) => {
              const state = articleState(article.status);
              const editable = editorial || article.status !== "PENDING";
              const href = editable ? `/admin/articles/${encodeURIComponent(article.slug)}/edit` : articleListHref(article.status);
              const updated = new Date(article.updated_at || article.created_at);
              return <li key={article.id}>
                <Link href={href}>
                  <span className="cms-recent-icon"><FilePenLine size={19} aria-hidden="true" /></span>
                  <span className="cms-recent-name"><strong>{article.title}</strong><small>
                    {[editorial && authorName(article.author), Number.isFinite(+updated) && shortDate.format(updated)].filter(Boolean).join(" · ")}
                  </small></span>
                  <span className="cms-status" data-tone={state.tone}>{state.label}</span>
                </Link>
              </li>;
            })}
          </ul> : <p className="cms-empty" role="status">{feed.error ? "এই মুহূর্তে তালিকা পাওয়া যায়নি।" : feed.rows ? "এখনো কোনো লেখা নেই।" : "লেখা লোড হচ্ছে…"}</p>}
        </section>

        <section className="cms-panel" aria-labelledby="cms-shortcuts-heading">
          <div className="cms-panel-head"><h2 id="cms-shortcuts-heading">{editorial ? "সম্পাদনা ডেস্ক" : "দ্রুত কাজ"}</h2></div>
          <div className="cms-shortcuts">
            <Link href={articleListHref(editorial ? "PENDING" : "DRAFT")}>
              <span className="cms-tile-icon" data-tone={editorial ? "amber" : "blue"}><ClipboardCheck size={20} aria-hidden="true" /></span>
              <span><strong>{editorial ? "জমা পড়া লেখা দেখুন" : "খসড়া থেকে লেখা চালান"}</strong><small>{editorial ? "পড়ুন, প্রকাশ করুন বা ফেরত পাঠান" : "অসম্পূর্ণ লেখা শেষ করে জমা দিন"}</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href={articleListHref("REJECTED")}>
              <span className="cms-tile-icon" data-tone="red"><RotateCcw size={20} aria-hidden="true" /></span>
              <span><strong>ফেরত আসা লেখা</strong><small>মতামত ও সংশোধনের অবস্থা দেখুন</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {editorial && <Link href={articleListHref("ALL", "mine")}>
              <span className="cms-tile-icon" data-tone="green"><FilePenLine size={20} aria-hidden="true" /></span>
              <span><strong>আমার লেখা</strong><small>নিজের প্রতিবেদন ও খসড়া দেখুন</small></span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>}
          </div>
        </section>
      </div>
    </>
  );
}
