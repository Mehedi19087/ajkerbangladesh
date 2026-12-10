import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { AdSlot } from "@/components/common/NewsElements";
import { useParams } from "react-router-dom";
import { useNews } from "@/components/news/NewsProvider";
import PageMetadata from "@/components/common/PageMetadata";
import NotFound from "../not-found";

const pages = {
  about: {
    title: "আমাদের সম্পর্কে",
    paragraphs: [
      "আজকে বাংলাদেশ একটি বাংলা সংবাদপত্র। এখানে জাতীয় ও আন্তর্জাতিক সংবাদ, অর্থনীতি, খেলাধুলা, বিনোদন এবং স্থানীয় খবর পড়তে পারবেন।",
    ],
  },
  contact: {
    title: "যোগাযোগ",
    paragraphs: [
      "সম্পাদকীয় কার্যালয়ের যোগাযোগের তথ্য প্রকাশের পর এখানে পাওয়া যাবে।",
    ],
  },
  advertise: {
    title: "বিজ্ঞাপন",
    paragraphs: [
      "বিজ্ঞাপন সংক্রান্ত যোগাযোগের তথ্য প্রকাশের পর এখানে পাওয়া যাবে।",
    ],
  },
  privacy: {
    title: "গোপনীয়তা নীতি",
    paragraphs: [
      "সংবাদ সংরক্ষণ করলে আপনার নির্বাচিত সংবাদের তথ্য এই ব্রাউজারেই রাখা হয়। ব্রাউজারের তথ্য মুছে দিলে সংরক্ষিত তালিকাও মুছে যাবে।",
      "বহিরাগত ছবি, ফন্ট, সামাজিক যোগাযোগমাধ্যমের লিংক ও ভিডিও সেবার নিজস্ব গোপনীয়তা নীতি প্রযোজ্য।",
    ],
  },
  terms: {
    title: "ব্যবহারের শর্তাবলি",
    paragraphs: [
      "এই পোর্টালের সংবাদ, প্রেস বিজ্ঞপ্তি ও নোটিশ পড়ার সময় সংশ্লিষ্ট প্রকাশনার তারিখ এবং সূত্র বিবেচনায় নিন।",
      "আজকে বাংলাদেশের কোনো লেখা বা ছবি পুনঃপ্রকাশের ক্ষেত্রে যথাযথ সূত্র উল্লেখ করুন।",
    ],
  },
};

export default function Info() {
  const { section } = useParams();
  const { editorialBoard: board } = useNews();
  const p = Object.hasOwn(pages, section) ? pages[section] : null;
  if (!p) return <NotFound />;

  let paragraphs = p.paragraphs;
  if (section === "about") {
    if (board.length > 0) {
      paragraphs = [
        p.paragraphs[0],
        ...board.map((m) => {
          const details = [m.title, m.extra, m.org].filter(Boolean).join(", ");
          return `${m.role}: ${m.name}${details ? ` — ${details}` : ""}।`;
        }),
      ];
    }
  }

  return (
    <>
      <PageMetadata title={`${p.title} | আজকে বাংলাদেশ`} />
      <Header />
      <AdSlot />
      <main className="site-width info-page journal-category">
        <h1>{p.title}</h1>
        {paragraphs.map((t, idx) => (
          <p key={idx}>{t}</p>
        ))}
      </main>
      <Footer />
    </>
  );
}
