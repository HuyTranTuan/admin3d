import { GET, PATCH } from "@/api/api";
import type { Article } from "@/types/models";

export interface ListArticlesParams {
  limit?: number;
  skip?: number;
  isPublished?: boolean;
  [key: string]: unknown;
}

// Minimal port covering what the Workspace approval queue needs.
export const articleService = {
  listArticles: (params: ListArticlesParams = {}): Promise<Article[]> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.set(k, String(v));
    });
    const qs = query.toString();
    return GET(`/articles${qs ? `?${qs}` : ""}`);
  },
  approveArticle: (articleId: string | number) => PATCH(`/articles/${articleId}/approve`),
};

export default articleService;
