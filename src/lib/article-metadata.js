import { plainParagraphs } from "./news-format.js";

import { SITE_DESCRIPTION, SITE_NAME, SITE_ORIGIN } from "./news-config.js";

export function getArticleMetadata(article, id, origin = globalThis.location?.origin || "") {
  const canonicalOrigin = SITE_ORIGIN.replace(/\/+$/, "") || origin;
  const image = article.image || "/images/ajke-bangladesh.webp";
  return {
    title: `${article.title} | ${SITE_NAME}`,
    description: plainParagraphs(article.subtitle).join(" ").slice(0, 200) || SITE_DESCRIPTION,
    articleUrl: `${canonicalOrigin}/news/${encodeURIComponent(article.id || id)}`,
    imageUrl: image.startsWith("/") ? `${canonicalOrigin}${image}` : image,
    imageAlt: article.image ? article.title : SITE_NAME,
  };
}

export function articleMetaTags({ title, description, articleUrl, imageUrl, imageAlt }) {
  const openGraph = {
    title,
    description,
    url: articleUrl,
    site_name: SITE_NAME,
    type: "article",
    image: imageUrl,
    "image:alt": imageAlt,
  };
  const twitter = { card: "summary_large_image", title, description, image: imageUrl, "image:alt": imageAlt };

  return [
    ...Object.entries(openGraph).map(([key, content]) => ({ property: `og:${key}`, content })),
    ...Object.entries(twitter).map(([key, content]) => ({ name: `twitter:${key}`, content })),
  ];
}
