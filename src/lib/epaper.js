import { publicationDate } from "./news-format.js";

export const LATEST_EDITION = "latest";
export const LATEST_ARTICLE_LIMIT = 21;

export function groupArticlesByDate(articles) {
  const groups = new Map();
  for (const article of articles) {
    const date = article.publicationDate || publicationDate(article.publishedISO);
    if (!date) continue;
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(article);
  }
  return groups;
}

export function buildEditionPages(articles) {
  if (!articles.length) return [];

  const front = articles.slice(0, 9);
  const leadIndex = Math.max(0, front.findIndex(({ image }) => image));
  const [lead] = front.splice(leadIndex, 1);
  const pages = [{ number: 1, lead, top: front.slice(0, 4), fold: front.slice(4) }];

  for (let offset = 9; offset < articles.length; offset += 6) {
    const [feature, ...stories] = articles.slice(offset, offset + 6);
    pages.push({ number: pages.length + 1, feature, stories });
  }
  return pages;
}
