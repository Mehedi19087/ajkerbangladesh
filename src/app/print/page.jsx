import PageMetadata from "@/components/common/PageMetadata";
import Link from "@/components/common/Link";
import { Newspaper } from "lucide-react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function PrintEdition() {
  return (
    <>
      <PageMetadata title="প্রিন্ট সংস্করণ | আজকে বাংলাদেশ" />
      <Header />
      <main className="site-width journal-category">
        <div className="journal-page-heading">
          <div>
            <span>আজকে বাংলাদেশ</span>
            <h1>প্রিন্ট সংস্করণ</h1>
          </div>
        </div>
        <section className="journal-print">
          <Newspaper size={36} className="text-[#094b37] mb-5" />
          <h2>প্রিন্ট সংস্করণ এখনো প্রকাশিত হয়নি</h2>
          <p>
            সর্বশেষ সংবাদ অনলাইন সংস্করণে পড়ুন। পুরোনো সংবাদ খুঁজতে আর্কাইভের তারিখ নির্বাচন করুন।
          </p>
          <Link href="/archive-calendar">আর্কাইভ দেখুন →</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
