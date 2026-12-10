export const API_BASE = (
  import.meta.env?.NEWS_API_BASE_URL || globalThis.process?.env?.NEWS_API_BASE_URL ||
  "https://newspaper.167.86.79.144.sslip.io"
).replace(/\/+$/, "");
export const TENANT_SLUG = import.meta.env?.NEWS_TENANT_SLUG || globalThis.process?.env?.NEWS_TENANT_SLUG || "";
const configuredDemo = import.meta.env?.NEWS_DEMO_MODE || globalThis.process?.env?.NEWS_DEMO_MODE;
export const DEMO_MODE = configuredDemo === "true" ||
  (!configuredDemo && import.meta.env?.DEV === true && !TENANT_SLUG);
export const SITE_NAME = "আজকে বাংলাদেশ";
export const SITE_DESCRIPTION = "জাতীয়, আন্তর্জাতিক, অর্থনীতি, খেলাধুলা ও বিনোদনের সর্বশেষ সংবাদ।";
export const SITE_ORIGIN = import.meta.env?.NEWS_SITE_ORIGIN || globalThis.process?.env?.NEWS_SITE_ORIGIN || "";
export const FEATURED_IMAGE_SIZE = { width: 1200, height: 650 };
