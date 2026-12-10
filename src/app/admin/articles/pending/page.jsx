import { Navigate } from "react-router-dom";
import { articleListHref } from "@/lib/admin-workflow";

export default function PendingArticlesPage() {
  return <Navigate replace to={articleListHref("PENDING")} />;
}
