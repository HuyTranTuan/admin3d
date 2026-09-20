import { GET, PATCH } from "@/api/api";
import type { Article } from "@/types/models";

export interface ListArticlesParams {
  limit?: number;
  skip?: number;
  [key: string]: unknown;
}

// GET /articles ignores query params server-side and always returns every non-deleted
// article (published + unpublished) — there's no backend filter for "pending only", so
// callers must filter client-side on `publishedAt == null`.
export const articleService = {
  listArticles: (params: ListArticlesParams = {}): Promise<Article[]> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") query.set(k, String(v));
    });
    const qs = query.toString();
    return GET(`/articles${qs ? `?${qs}` : ""}`);
  },
  getArticleBySlug: (slug: string): Promise<Article> => GET(`/articles/${slug}`),
  approveArticle: (articleId: string | number) => PATCH(`/articles/${articleId}/approve`),
};

export default articleService;
