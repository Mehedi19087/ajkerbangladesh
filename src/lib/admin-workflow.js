import { isEditorRole, isOwnerRole } from "./api-client.js";

export const articleStates = [
  { value: "ALL", label: "সব লেখা", description: "সব অবস্থার সংবাদ", tone: "neutral" },
  { value: "DRAFT", label: "খসড়া", description: "লেখা চলছে", tone: "blue" },
  { value: "PENDING", label: "পর্যালোচনায়", description: "সম্পাদকের সিদ্ধান্তের অপেক্ষায়", tone: "amber" },
  { value: "REJECTED", label: "সংশোধন প্রয়োজন", description: "সম্পাদকের মতামতসহ ফেরত", tone: "red" },
  { value: "PUBLISHED", label: "প্রকাশিত", description: "প্রকাশ সম্পন্ন হয়েছে", tone: "green" },
];

export function articleListHref(status = "ALL", scope = "team") {
  const query = new URLSearchParams();
  if (status !== "ALL") query.set("status", status);
  if (scope === "mine") query.set("scope", scope);
  return `/admin/articles${query.size ? `?${query}` : ""}`;
}

export function articleState(status) {
  return articleStates.find(({ value }) => value === status) ||
    { label: "অবস্থা অজানা", tone: "neutral" };
}

export function isOwnArticle(article, user) {
  if (article.author?.id != null && user?.id != null) return String(article.author.id) === String(user.id);
  return Boolean(user?.email && article.author?.email?.toLowerCase() === user.email.toLowerCase());
}

export function authorName(user) {
  return [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "";
}

export function adminRoleLabel(role) {
  return {
    OWNER: "পোর্টাল মালিক", ADMIN: "পোর্টাল মালিক", SUPERADMIN: "পোর্টাল মালিক",
    EIC: "প্রধান সম্পাদক", EDITOR: "সম্পাদক", REPORTER: "রিপোর্টার", READER: "পাঠক",
  }[role] || "ব্যবহারকারী";
}

export function canUseAdminPath(pathname, role) {
  const [, , section] = pathname.split("/");
  if (section === "account") return true;
  if (section === "users") return isOwnerRole(role);
  if (section === "dashboard" || section === "articles" || !section) {
    return isEditorRole(role) || role === "REPORTER";
  }
  return isEditorRole(role);
}
