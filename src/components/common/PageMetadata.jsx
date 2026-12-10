import { useEffect } from "react";
import { articleMetaTags } from "@/lib/article-metadata";

export default function PageMetadata({ title, description, articleUrl, imageUrl, imageAlt }) {
  useEffect(() => {
    const titleTag = document.querySelector("title");
    const originalTitle = titleTag.dataset.default ?? document.title;
    const descriptionTag = document.querySelector('meta[name="description"]');
    const originalDescription = descriptionTag.dataset.default ?? descriptionTag.content;
    const tags = [];

    document.head.querySelectorAll("[data-article-metadata]").forEach((tag) => tag.remove());
    delete titleTag.dataset.default;
    delete descriptionTag.dataset.default;
    document.title = title;
    descriptionTag.content = description || originalDescription;

    if (articleUrl) {
      for (const attributes of articleMetaTags({ title, description, articleUrl, imageUrl, imageAlt })) {
        const tag = document.createElement("meta");
        for (const [name, value] of Object.entries(attributes)) tag.setAttribute(name, value);
        tags.push(tag);
      }

      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = articleUrl;
      tags.push(canonical);
      document.head.append(...tags);
    }

    return () => {
      document.title = originalTitle;
      descriptionTag.content = originalDescription;
      tags.forEach((tag) => tag.remove());
    };
  }, [title, description, articleUrl, imageUrl, imageAlt]);

  return null;
}
