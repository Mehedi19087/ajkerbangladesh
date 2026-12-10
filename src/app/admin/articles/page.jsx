import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, Eye, FilePlus2, Search } from "lucide-react";
import Link from "@/components/common/Link";
import { PageHeader } from "@/components/admin/AdminLayout";
import { Badge, Button, Dialog, Textarea } from "@/components/admin/ui";
import { articlesApi, isEditorRole } from "@/lib/api-client";
import { useAdminAuth } from "@/lib/admin-auth";
import { articleStates, articleState, authorName, isOwnArticle } from "@/lib/admin-workflow";
import { plainParagraphs, safeUrl } from "@/lib/news-format";

const dateFormat = new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

const actionLabels = {
  approve: "প্রকাশ করুন",
  reject: "সংশোধনের জন্য ফেরত দিন",
  recall: "প্রকাশনা থেকে সরান",
  submit: "সম্পাদকের কাছে জমা দিন",
  remove: "লেখা মুছুন",
};

const actionDescriptions = {
  approve: "নিশ্চিত করলে সংবাদটি ওয়েবসাইটে প্রকাশিত হবে।",
  reject: "লেখক এই মতামতটি দেখতে পাবেন এবং সংশোধন করে আবার জমা দিতে পারবেন।",
  recall: "সংবাদটি ওয়েবসাইট থেকে সরিয়ে খসড়ায় ফেরানো হবে।",
  submit: "জমা দিলে লেখাটি সম্পাদকের পর্যালোচনা তালিকায় যাবে।",
  remove: "লেখাটি স্থায়ীভাবে মুছে যাবে।",
};

export default function ArticlesPage() {
  const { user } = useAdminAuth();
  const editor = isEditorRole(user.role);
  const [params, setParams] = useSearchParams();
  const requestedStatus = params.get("status");
  const state = articleStates.find(({ value }) => value === requestedStatus)?.value || "ALL";
  const mine = !editor || params.get("scope") === "mine";

  const [query, setQuery] = useState("");
  const [list, setList] = useState({ rows: null, error: "", key: "" });
  const [reload, setReload] = useState(0);
  const listKey = `${state}:${reload}`;
  const [preview, setPreview] = useState(null);
  const [action, setAction] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    articlesApi.editorList(state === "ALL" ? undefined : state, controller.signal)
      .then((rows) => { if (!controller.signal.aborted) setList({ key: listKey, rows: Array.isArray(rows) ? rows : rows?.results || [], error: "" }); })
      .catch((error) => { if (!controller.signal.aborted) setList({ key: listKey, rows: null, error: error.message }); });
    return () => controller.abort();
  }, [state, listKey]);

  const previewSlug = preview?.slug;
  const previewImage = safeUrl(preview?.article?.featured_image_url);
  useEffect(() => {
    if (!previewSlug) return;
    const controller = new AbortController();
    articlesApi.get(previewSlug, controller.signal).then((article) => {
      if (!controller.signal.aborted) setPreview({ slug: previewSlug, article });
    }, (error) => {
      if (!controller.signal.aborted) setPreview({ slug: previewSlug, error: error.message });
    });
    return () => controller.abort();
  }, [previewSlug]);

  function updateFilter(key, value) {
    setNotice("");
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  }

  function chooseAction(type, article) {
    setPreview(null);
    setAction({ type, article });
    setFeedback("");
    setActionError("");
  }

  async function confirmAction(event) {
    event.preventDefault();
    if (!action || busy || (action.type === "reject" && !feedback.trim())) return;
    setBusy(true);
    setActionError("");
    try {
      await articlesApi[action.type](action.article.slug, feedback.trim());
      setAction(null);
      setNotice("লেখার অবস্থা সফলভাবে পরিবর্তন হয়েছে।");
      setReload((value) => value + 1);
    } catch (error) {
      setActionError(error.message || "কাজটি সম্পন্ন হয়নি।");
    } finally {
      setBusy(false);
    }
  }

  const loading = list.key !== listKey;
  const needle = query.trim().toLowerCase();
  const visible = (list.rows || []).filter((article) => (!mine || !editor || isOwnArticle(article, user)) &&
    [article.title, article.category?.name, authorName(article.author), article.author?.email]
      .some((text) => text?.toLowerCase().includes(needle)));

  return (
    <>
      <PageHeader title={mine ? "আমার লেখা" : "সম্পাদনা ডেস্ক"}
        description={mine ? "নিজের লেখা, জমা দেওয়া প্রতিবেদন ও সম্পাদকের মতামত দেখুন।" : "দলের সংবাদ পড়ুন, পর্যালোচনা করুন এবং প্রকাশ করুন।"}>
        <Link className="cms-button cms-button-primary" href="/admin/articles/new"><FilePlus2 size={17} aria-hidden="true" /> সংবাদ লিখুন</Link>
      </PageHeader>

      <section className="cms-panel" aria-label="সংবাদের তালিকা">
        <div className="cms-list-tools">
          {editor && <div className="cms-scope" role="group" aria-label="লেখার পরিধি">
            <button type="button" aria-pressed={!mine} onClick={() => updateFilter("scope", "")}>দলের লেখা</button>
            <button type="button" aria-pressed={mine} onClick={() => updateFilter("scope", "mine")}>আমার লেখা</button>
          </div>}
          <label className="cms-search">
            <Search size={18} aria-hidden="true" />
            <input type="search" aria-label="তালিকায় সংবাদ খুঁজুন" placeholder="শিরোনাম, বিভাগ বা লেখক" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>
        <div className="cms-status-tabs" role="group" aria-label="সংবাদের অবস্থা">
          {articleStates.map(({ value, label }) => <button key={value} type="button" aria-pressed={state === value}
            onClick={() => updateFilter("status", value === "ALL" ? "" : value)}>{label}</button>)}
        </div>

        {notice && <p role="status" className="cms-list-notice">{notice}</p>}
        {loading ? <p className="cms-empty" role="status">সংবাদ লোড হচ্ছে…</p>
          : list.error ? <div className="cms-empty" role="alert"><p>{list.error}</p><Button variant="outline" onClick={() => setReload((value) => value + 1)}>আবার চেষ্টা করুন</Button></div>
          : !visible.length ? <p className="cms-empty" role="status">{needle ? "এই খোঁজে কোনো সংবাদ পাওয়া যায়নি।" : "এই অবস্থায় কোনো সংবাদ নেই।"}</p>
          : <ul className="cms-article-list">
            {visible.map((article) => {
              const status = articleState(article.status);
              const date = new Date(article.updated_at || article.created_at);
              const editable = editor || ["DRAFT", "REJECTED", "PUBLISHED"].includes(article.status);
              return <li key={article.id}>
                <div className="cms-article-summary">
                  <button type="button" className="cms-story-title" onClick={() => setPreview({ slug: article.slug })}>{article.title}</button>
                  <p>{[article.category?.name, !mine && authorName(article.author), Number.isFinite(+date) && dateFormat.format(date)].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="cms-status" data-tone={status.tone}>{status.label}</span>
                <div className="cms-row-actions">
                  {article.status === "REJECTED" && <button className="cms-button cms-button-secondary" type="button" onClick={() => setPreview({ slug: article.slug })}><Eye size={16} aria-hidden="true" /> মতামত</button>}
                  {editable && <Link className="cms-button cms-button-secondary" href={`/admin/articles/${encodeURIComponent(article.slug)}/edit`}>সম্পাদনা <ArrowUpRight size={15} aria-hidden="true" /></Link>}
                  {editor && article.status === "PENDING" && <button className="cms-button cms-button-secondary" type="button" onClick={() => setPreview({ slug: article.slug })}>পর্যালোচনা</button>}
                </div>
              </li>;
            })}
          </ul>}
      </section>

      <Dialog open={Boolean(preview)} onOpenChange={() => setPreview(null)}
        title={preview?.article?.title || "সংবাদ দেখুন"}
        footer={preview?.article && <>
          {editor && preview.article.status === "PENDING" && <>
            <Button variant="outline" onClick={() => chooseAction("reject", preview.article)}>ফেরত দিন</Button>
            <Button onClick={() => chooseAction("approve", preview.article)}>প্রকাশ করুন</Button>
          </>}
          {editor && preview.article.status === "PUBLISHED" && <Button variant="outline" onClick={() => chooseAction("recall", preview.article)}>খসড়ায় ফেরান</Button>}
          {(editor || (isOwnArticle(preview.article, user) && preview.article.status !== "PENDING")) &&
            <Button variant="outline" onClick={() => chooseAction("remove", preview.article)}>মুছুন</Button>}
          {["DRAFT", "REJECTED"].includes(preview.article.status) &&
            <Button onClick={() => chooseAction("submit", preview.article)}>জমা দিন</Button>}
        </>}>
        {preview?.error ? <p role="alert">{preview.error}</p>
          : preview?.article ? <>
            <Badge variant="outline">{articleState(preview.article.status).label}</Badge>
            {preview.article.rejection_feedback && <div className="cms-feedback"><strong>সম্পাদকের মতামত</strong><p>{preview.article.rejection_feedback}</p></div>}
            {previewImage && <img src={previewImage} alt="" className="mt-3 max-h-52 w-full object-contain bg-neutral-50 rounded-lg" />}
            <div className="cms-preview-copy">{plainParagraphs(preview.article.content).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          </> : <p role="status">সংবাদ লোড হচ্ছে…</p>}
      </Dialog>

      <Dialog open={Boolean(action)} onOpenChange={() => { if (!busy) setAction(null); }}
        title={actionLabels[action?.type]} description={actionDescriptions[action?.type]}>
        <form onSubmit={confirmAction} className="cms-confirm">
          <p><strong>{action?.article.title}</strong></p>
          {action?.type === "reject" && <label>সম্পাদকের মতামত
            <Textarea autoFocus required maxLength={2000} rows={4} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
          </label>}
          {actionError && <p role="alert" className="text-red-700">{actionError}</p>}
          <div>
            <Button variant="outline" disabled={busy} onClick={() => setAction(null)}>বাতিল</Button>
            <Button type="submit" variant={action?.type === "remove" ? "destructive" : "default"} disabled={busy || (action?.type === "reject" && !feedback.trim())}>
              {busy ? "অপেক্ষা করুন…" : "নিশ্চিত করুন"}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
