const specialPages = {
  latest: "/archive",
  newstoday: "/newstoday",
  photostory: "/photostory",
  tube: "/tube",
  archive: "/archive-calendar",
  contact: "/contact",
};

export const DEFAULT_CATEGORIES = [
  ["bangladesh", "বাংলাদেশ"],
  ["politics", "রাজনীতি"],
  ["world", "বিশ্ব"],
  ["business", "অর্থনীতি"],
  ["sports", "খেলা"],
  ["entertainment", "বিনোদন"],
  ["tech", "প্রযুক্তি"],
  ["lifestyle", "জীবনযাপন"],
  ["opinion", "মতামত"],
  ["jela-songbad", "জেলার খবর"],
].map(([slug, name]) => ({ id: slug, slug, name, subcategories: [] }));

export const categoryOrder = [
  "latest", "newstoday", "bangladesh", "national", "politics", "world", "international",
  "business", "sports", "sport", "entertainment", "tech", "lifestyle", "opinion",
  "jela-songbad", "photostory", "tube", "archive", "contact",
];

export function categoryHref(slug) {
  return specialPages[slug] || `/category/${encodeURIComponent(slug)}`;
}

export function navigationItems(categories) {
  const source = categories?.length ? categories : DEFAULT_CATEGORIES;
  return source.map(({ name, slug }) => ({ label: name, href: categoryHref(slug), slug }));
}

export function isHomeCategory(slug) {
  return !Object.hasOwn(specialPages, slug);
}
