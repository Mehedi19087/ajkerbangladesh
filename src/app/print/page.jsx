import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Layers, Minus, Plus, Printer } from "lucide-react";
import PageMetadata from "@/components/common/PageMetadata";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import NewsState from "@/components/news/NewsState";
import { useNews } from "@/components/news/NewsProvider";
import { FrontPageSheet, InsidePageSheet } from "@/components/epaper/EditionSheets";
import { buildEditionPages, groupArticlesByDate, LATEST_ARTICLE_LIMIT, LATEST_EDITION } from "@/lib/epaper";

const banglaNumber = new Intl.NumberFormat("bn-BD");
const editionDate = new Intl.DateTimeFormat("bn-BD", { dateStyle: "long", timeZone: "UTC" });
const printImageWait = 1500;

const displayDate = (date) => editionDate.format(new Date(`${date}T00:00:00Z`));

export default function PrintEdition() {
  const { articles, articlesLoading, error, dateLabel } = useNews();
  const [selectedDay, setSelectedDay] = useState(LATEST_EDITION);
  const [activePage, setActivePage] = useState(1);
  const [viewAll, setViewAll] = useState(false);
  const [zoom, setZoom] = useState(100);
  const sheetStack = useRef(null);
  const pageTabs = useRef(null);
  const printing = useRef(false);

  const groups = useMemo(() => groupArticlesByDate(articles), [articles]);
  const dates = useMemo(() => [...groups.keys()].sort().reverse(), [groups]);
  const day = groups.has(selectedDay) ? selectedDay : LATEST_EDITION;
  const isLatest = day === LATEST_EDITION;
  const pages = useMemo(() => buildEditionPages(day === LATEST_EDITION
    ? articles.slice(0, LATEST_ARTICLE_LIMIT)
    : groups.get(day)), [articles, day, groups]);
  const pageNumber = Math.min(activePage, pages.length);
  const issueDate = isLatest ? dates[0] : day;
  const issueLabel = issueDate ? displayDate(issueDate) : dateLabel;

  useEffect(() => {
    const tabs = pageTabs.current;
    const current = tabs?.querySelector('[aria-current="page"]');
    if (!current) return;
    const listBounds = tabs.getBoundingClientRect();
    const buttonBounds = current.getBoundingClientRect();
    if (buttonBounds.right > listBounds.right) tabs.scrollLeft += buttonBounds.right - listBounds.right + 4;
    if (buttonBounds.left < listBounds.left) tabs.scrollLeft -= listBounds.left - buttonBounds.left + 4;
  }, [pageNumber, viewAll]);

  function selectPage(number) {
    setActivePage(number);
    setViewAll(false);
  }

  async function printEdition() {
    const stack = sheetStack.current;
    if (!stack || printing.current) return;
    printing.current = true;
    let timeout;
    try {
      const images = [...stack.querySelectorAll("img")];
      const loaded = images.map((image) => {
        image.loading = "eager";
        return image.decode();
      });
      await Promise.race([
        Promise.allSettled([...loaded, document.fonts.ready]),
        new Promise((resolve) => { timeout = window.setTimeout(resolve, printImageWait); }),
      ]);
      if (stack.isConnected) window.print();
    } finally {
      window.clearTimeout(timeout);
      printing.current = false;
    }
  }

  return (
    <>
      <PageMetadata title="ই-পেপার | আজকে বাংলাদেশ" />
      <div className="tpt-print-hide"><Header /></div>
      <main className="tpt-epaper">
        <div className="site-width tpt-epaper-heading tpt-print-hide">
          <h1>ই-পেপার</h1>
          <span>{issueLabel}</span>
        </div>

        <div className="tpt-epaper-tools tpt-print-hide">
          <div className="site-width tpt-epaper-tool-row" aria-label="ই-পেপার নিয়ন্ত্রণ">
            <label className="tpt-epaper-date">
              <CalendarDays size={18} aria-hidden="true" />
              <span className="sr-only">সংস্করণ নির্বাচন করুন</span>
              <select value={day} onChange={(event) => {
                setSelectedDay(event.target.value);
                setActivePage(1);
              }}>
                <option value={LATEST_EDITION}>সর্বশেষ সংস্করণ</option>
                {dates.map((date) => <option key={date} value={date}>{displayDate(date)}</option>)}
              </select>
            </label>
            <div className="tpt-epaper-actions">
              <button type="button" aria-pressed={viewAll} disabled={pages.length < 2} onClick={() => setViewAll(!viewAll)}>
                <Layers size={17} aria-hidden="true" /> সব পৃষ্ঠা
              </button>
              <div className="tpt-epaper-zoom" role="group" aria-label="জুম">
                <button type="button" aria-label="জুম কমান" disabled={!pages.length || zoom === 85} onClick={() => setZoom(zoom - 5)}><Minus size={17} aria-hidden="true" /></button>
                <output aria-live="polite">{banglaNumber.format(zoom)}%</output>
                <button type="button" aria-label="জুম বাড়ান" disabled={!pages.length || zoom === 115} onClick={() => setZoom(zoom + 5)}><Plus size={17} aria-hidden="true" /></button>
              </div>
              <button type="button" className="tpt-epaper-print-button" disabled={!pages.length} onClick={printEdition}>
                <Printer size={17} aria-hidden="true" /> প্রিন্ট / PDF
              </button>
            </div>
          </div>
        </div>

        {pages.length ? (
          <>
            <nav className="site-width tpt-epaper-pagination tpt-print-hide" aria-label="ই-পেপারের পৃষ্ঠা">
              <button type="button" aria-label="আগের পৃষ্ঠা" disabled={pageNumber <= 1} onClick={() => selectPage(pageNumber - 1)}><ChevronLeft size={20} aria-hidden="true" /></button>
              <div className="tpt-epaper-page-tabs" ref={pageTabs}>
                {pages.map(({ number }) => (
                  <button key={number} type="button" aria-current={!viewAll && number === pageNumber ? "page" : undefined}
                    onClick={() => selectPage(number)}>পৃষ্ঠা {banglaNumber.format(number)}</button>
                ))}
              </div>
              <button type="button" aria-label="পরের পৃষ্ঠা" disabled={pageNumber >= pages.length} onClick={() => selectPage(pageNumber + 1)}><ChevronRight size={20} aria-hidden="true" /></button>
            </nav>
            <div className="site-width tpt-epaper-stack" style={{ "--epaper-scale": zoom / 100 }} ref={sheetStack}>
              {pages.map((page) => page.number === 1
                ? <FrontPageSheet key={page.number} page={page} dateLabel={issueLabel} editionLabel={isLatest ? "সর্বশেষ সংস্করণ" : "দৈনিক সংস্করণ"} visible={viewAll || pageNumber === page.number} />
                : <InsidePageSheet key={page.number} page={page} dateLabel={issueLabel} visible={viewAll || pageNumber === page.number} />)}
            </div>
          </>
        ) : <div className="site-width tpt-print-hide">
          <NewsState loading={articlesLoading} error={error} title={error ? undefined : "ই-পেপারের জন্য এখনো সংবাদ প্রকাশিত হয়নি"} />
        </div>}
      </main>
      <div className="tpt-print-hide"><Footer /></div>
    </>
  );
}
