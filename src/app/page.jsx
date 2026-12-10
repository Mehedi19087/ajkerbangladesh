import Link from "@/components/common/Link";
import { ArrowRight, Camera, CirclePlay } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { AdSlot } from "@/components/common/NewsElements";
import { useNews } from "@/components/news/NewsProvider";
import EditorialStory from "@/components/news/EditorialStory";
import NewsSidebar from "@/components/news/NewsSidebar";
import NewsState from "@/components/news/NewsState";
import { categoryHref, isHomeCategory } from "@/lib/navigation";

export default function Home() {
  const { articles, categories, articlesLoading, error } = useNews();
  const homeCategories = categories.filter(({ slug }) => isHomeCategory(slug))
    .map((category) => ({
      category,
      stories: articles.filter((article) => article.category === category.slug).slice(0, 4),
    }))
    .filter(({ stories }) => stories.length > 0);
  const lead = articles.find(({ image }) => image) || articles[0];
  const rest = articles.filter(({ id }) => id !== lead?.id);
  const secondary = rest.slice(0, 3);

  return (
    <>
      <Header />
      <AdSlot />
      <main className="site-width journal-home">
        <h1 className="sr-only">আজকে বাংলাদেশ</h1>
        <div className="publication-section-heading">
          <h2>প্রধান সংবাদ</h2>
          <Link href="/newstoday">আজকের সংবাদ <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        {error && <NewsState error />}
        {articlesLoading && <NewsState loading />}
        {!articlesLoading && !error && !lead && (
          <NewsState title="এখনো সংবাদ প্রকাশিত হয়নি" description="সংবাদ প্রকাশিত হলে এখানে সর্বশেষ খবর দেখা যাবে।" />
        )}

        {lead && (
          <div className="publication-front">
            <EditorialStory story={lead} variant="lead" summary priority />
            {secondary.length > 0 && (
              <div className="publication-front-secondary">
                {secondary.map((story, index) => (
                  <EditorialStory key={story.id} story={story} variant={index === 0 ? "card" : "horizontal"} />
                ))}
              </div>
            )}
            <NewsSidebar articles={articles} primary />
          </div>
        )}

        {rest.length > secondary.length ? (
          <section className="publication-more-stories">
            <h2 className="sr-only">আরও সংবাদ</h2>
            {rest.slice(3, 7).map((story) => <EditorialStory key={story.id} story={story} />)}
          </section>
        ) : null}

        {homeCategories.map(({ category, stories }) => (
          <section key={category.slug} className="journal-section" data-category={category.slug}>
            <div className="publication-section-heading">
              <h2><Link href={categoryHref(category.slug)}>{category.name}</Link></h2>
              <Link href={categoryHref(category.slug)}>সব খবর <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="publication-category-stories">
              {stories.map((story) => <EditorialStory key={story.id} story={story} />)}
            </div>
          </section>
        ))}

        <section className="publication-media" aria-label="ছবি ও ভিডিও">
          <Link href="/photostory"><Camera aria-hidden="true" /><span>ছবির গল্প</span><ArrowRight size={20} aria-hidden="true" /></Link>
          <Link href="/tube"><CirclePlay aria-hidden="true" /><span>ভিডিও গ্যালারি</span><ArrowRight size={20} aria-hidden="true" /></Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
