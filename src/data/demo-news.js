import { DEFAULT_CATEGORIES } from "../lib/navigation.js";
import { normalizeArticle } from "../lib/news-format.js";

const categories = [
  ...DEFAULT_CATEGORIES,
  { id: "photostory", slug: "photostory", name: "ছবির গল্প" },
  { id: "tube", slug: "tube", name: "ভিডিও" },
];

const stories = [
  ["urban-green-spaces", "bangladesh", "ঢাকার সবুজ ফেরাতে পাড়া থেকেই শুরু হোক উদ্যোগ", "খেলার মাঠ, উন্মুক্ত পার্ক আর হাঁটার পথ নিয়ে নগরবাসীর ভাবনা। নগরের খোলা জায়গা কীভাবে সবার জন্য আরও ব্যবহারযোগ্য হতে পারে?", "parliament", 340],
  ["cricket-practice", "sports", "নতুন মৌসুমের প্রস্তুতিতে মাঠে ফিরেছেন ক্রিকেটাররা", "ব্যাটিং, বোলিং ও ফিল্ডিংয়ে আলাদা অনুশীলন করছেন তরুণ ক্রিকেটাররা।", "cricket", 520],
  ["morning-market", "business", "শীতের সবজি বাজারে, দামে স্বস্তির অপেক্ষা", "সকালের বাজারে শীতকালীন সবজির সরবরাহ বাড়ছে। খুচরা বাজারে এর প্রভাব দেখতে অপেক্ষায় ক্রেতারা।", "market", 280],
  ["river-life", "jela-songbad", "নদীপারের সকাল, নৌকায় শুরু দিনের পথচলা", "নদীর সঙ্গে জড়িয়ে আছে চরাঞ্চলের যাতায়াত, জীবিকা ও প্রতিদিনের গল্প।", "river", 390],
  ["climate-cooperation", "world", "জলবায়ু অভিযোজনে আঞ্চলিক সহযোগিতার যে সুযোগ", "নদী, কৃষি ও দুর্যোগ মোকাবিলায় প্রতিবেশী দেশগুলোর অভিজ্ঞতা বিনিময়ের গুরুত্ব বাড়ছে।", "", 210],
  ["public-spaces", "opinion", "পাড়ার মাঠ সবার জন্য উন্মুক্ত রাখা কেন জরুরি", "বয়স ও সামর্থ্যের ভেদাভেদ ছাড়াই সাধারণ মানুষের ব্যবহারযোগ্য খোলা জায়গা দরকার।", "", 180],
  ["markets-and-farmers", "business", "কৃষক থেকে ক্রেতা, সবজি বাজারের পথ কতটা দীর্ঘ", "সংগ্রহ, পরিবহন ও পাইকারি বাজার পেরিয়ে শহরে আসে গ্রামের সবজি।", "", 140],
  ["community-libraries", "bangladesh", "পাড়ার পাঠাগারে ফিরছে বই পড়ার আড্ডা", "স্বেচ্ছাসেবীদের উদ্যোগে ছোট পাঠাগারে একসঙ্গে বই পড়ার সুযোগ তৈরি হচ্ছে।", "", 350],
  ["young-cricketers", "sports", "স্থানীয় ক্রিকেটে তরুণদের অনুশীলনের সুযোগ বাড়ছে", "পাড়ার মাঠে নিয়মিত অনুশীলন করে নিজেদের দক্ষতা বাড়াচ্ছেন তরুণ খেলোয়াড়েরা।", "", 290],
  ["safer-online", "tech", "ফোনের তথ্য নিরাপদ রাখতে বদলান যে অভ্যাসগুলো", "অ্যাপের অনুমতি যাচাই, নিয়মিত আপডেট ও আলাদা পাসওয়ার্ড দিয়ে শুরু করতে পারেন।", "", 170],
  ["river-video", "tube", "নদীপারের সকাল এক ঝলকে", "নদীর প্রতীকী দৃশ্য নিয়ে তৈরি ছোট ভিডিও।", "river", 80],
  ["river-photo-essay", "photostory", "ছবিতে নদীপারের এক সকাল", "আলো, জল আর মানুষের যাতায়াতে নদীর সকাল।", "river", 240],
];

export function demoArticles() {
  const now = Date.now();
  return stories.map(([slug, category, title, excerpt, image, views], index) => {
    const imagePath = image && `/images/demo/${image}.webp`;
    const row = normalizeArticle({
      id: index + 1,
      slug,
      title,
      excerpt,
      category: categories.find((item) => item.slug === category),
      published_at: new Date(now - index * 7 * 60_000).toISOString(),
      content: `${excerpt}\n\nএই নমুনা প্রতিবেদনটি আজকে বাংলাদেশের পাঠের অভিজ্ঞতা দেখানোর জন্য তৈরি করা হয়েছে।`,
      ai_summary: excerpt,
      is_breaking: index === 0,
      view_count: views,
      caption: image ? "নমুনার জন্য তৈরি প্রতীকী ছবি" : "",
    });
    return {
      ...row,
      image: imagePath,
      videoUrl: category === "tube" ? "/images/demo/river.webm" : row.videoUrl,
      photos: category === "photostory" ? [imagePath] : undefined,
      districts: category === "jela-songbad" ? [{ slug: "dhaka", name: "ঢাকা" }] : [],
    };
  });
}

export { categories as demoCategories };
