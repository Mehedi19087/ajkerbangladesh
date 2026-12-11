import { useEffect, useState } from "react";
import Link from "@/components/common/Link";
import NewsImage from "@/components/news/NewsImage";
import { getArticle } from "@/lib/news";

const banglaNumber = new Intl.NumberFormat("bn-BD");

function storyHref(story) {
  return `/news/${encodeURIComponent(story.id)}`;
}

function storyTeaser(story) {
  return story.subtitle || story.content?.[0] || "";
}

function shorten(text, maxLength) {
  if (text.length <= maxLength) return text;
  const excerpt = text.slice(0, maxLength + 1).replace(/\s+\S*$/, "").trimEnd();
  return `${excerpt || text.slice(0, maxLength)}…`;
}

function leadExcerpt(story) {
  return shorten(story.content?.filter(Boolean).slice(0, 2).join(" ") || storyTeaser(story), 420);
}

function StoryHeadline({ title, featured = false }) {
  const printTitle = shorten(title, featured ? 128 : 88);
  const Heading = featured ? "h2" : "h3";
  return <Heading title={title}>
    {printTitle === title ? title : <>
      <span className="tpt-epaper-screen-title">{title}</span>
      <span className="tpt-epaper-printed-title">{printTitle}</span>
    </>}
  </Heading>;
}

function LeadCopy({ story }) {
  const provided = leadExcerpt(story);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    if (provided) return;
    const controller = new AbortController();
    getArticle(story.id, controller.signal).then(({ article }) => {
      if (!controller.signal.aborted && article) {
        setDetail({ id: story.id, excerpt: leadExcerpt(article) });
      }
    });
    return () => controller.abort();
  }, [provided, story.id]);

  const excerpt = provided || (detail?.id === story.id ? detail.excerpt : "");
  return excerpt && <div className="tpt-epaper-dropcopy"><p>{excerpt}</p></div>;
}

function StoryImage({ story, width }) {
  if (!story.image) return null;
  return <NewsImage src={story.image} alt="" maxWidth={width} loading="lazy" decoding="async" />;
}

function StoryCard({ story }) {
  const teaser = storyTeaser(story);
  return (
    <article className="tpt-epaper-story">
      <Link href={storyHref(story)}>
        <StoryImage story={story} width={320} />
        <span className="tpt-epaper-kicker">{story.categoryLabel}</span>
        <StoryHeadline title={story.title} />
        {teaser && <p className="tpt-epaper-teaser">{teaser}</p>}
      </Link>
    </article>
  );
}

export function FrontPageSheet({ page, dateLabel, editionLabel, visible }) {
  const { lead, top, fold } = page;
  return (
    <section className="tpt-epaper-sheet" data-visible={visible} aria-label="প্রচ্ছদ, পৃষ্ঠা ১">
      <header className="tpt-epaper-masthead">
        <img src="/images/ajke-bangladesh.webp" alt="আজকে বাংলাদেশ" width={1086} height={362} />
        <div className="tpt-epaper-edition-bar">
          <span>{editionLabel}</span><span>{dateLabel}</span><span>পৃষ্ঠা ১</span>
        </div>
      </header>
      <div className="tpt-epaper-front-grid">
        <article key={lead.id} className="tpt-epaper-lead">
          <Link href={storyHref(lead)}>
            <span className="tpt-epaper-kicker">{lead.categoryLabel}</span>
            <StoryHeadline title={lead.title} featured />
            <StoryImage story={lead} width={960} />
            <LeadCopy story={lead} />
          </Link>
        </article>
        {top.length > 0 && <aside className="tpt-epaper-rail" aria-label="প্রধান খবর">
          <h2>প্রধান খবর</h2>
          {top.map((story) => <StoryCard key={story.id} story={story} />)}
        </aside>}
      </div>
      {fold.length > 0 && <div className="tpt-epaper-fold">
        {fold.map((story) => <StoryCard key={story.id} story={story} />)}
      </div>}
    </section>
  );
}

export function InsidePageSheet({ page, dateLabel, visible }) {
  const { number, feature, stories } = page;
  const pageLabel = `পৃষ্ঠা ${banglaNumber.format(number)}`;
  const categories = [...new Set([feature, ...stories].map(({ categoryLabel }) => categoryLabel).filter(Boolean))].slice(0, 3);
  const teaser = storyTeaser(feature);
  return (
    <section className="tpt-epaper-sheet tpt-epaper-inside" data-visible={visible} aria-label={pageLabel}>
      <header className="tpt-epaper-running">
        <span>{pageLabel}</span>
        {categories.length > 0 && <span>{categories.join(" · ")}</span>}
        <span>{dateLabel}</span>
      </header>
      <article className="tpt-epaper-feature" data-has-image={Boolean(feature.image)}>
        <Link href={storyHref(feature)}>
          <StoryImage story={feature} width={640} />
          <div>
            <span className="tpt-epaper-kicker">{feature.categoryLabel}</span>
            <StoryHeadline title={feature.title} featured />
            {teaser && <p className="tpt-epaper-teaser">{teaser}</p>}
          </div>
        </Link>
      </article>
      {stories.length > 0 && <div className="tpt-epaper-inside-grid">
        {stories.map((story) => <StoryCard key={story.id} story={story} />)}
      </div>}
    </section>
  );
}
