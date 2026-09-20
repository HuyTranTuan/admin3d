import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "@/hooks/useTranslation";
import { useRBAC } from "@/hooks/useRBAC";
import { useToast } from "@/hooks/useToast";
import { articleService } from "@/services/articleService";
import { DetailHeader } from "@/components/shell/DetailHeader";
import { StatusChip } from "@/components/ui/StatusChip";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";
import { colors, fontFamily, radius, spacing } from "@/theme/tokens";
import { articleTitle, formatDate } from "@/utils/format";
import type { Article } from "@/types/models";

export default function ArticleDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, lang } = useTranslation();
  const { isAdmin, canArticle } = useRBAC();
  const { toastTopRight } = useToast();

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [approving, setApproving] = useState(false);

  const canApprove = isAdmin || canArticle("APPROVED");

  const load = useCallback(async () => {
    setError(false);
    try {
      const data = await articleService.getArticleBySlug(String(slug));
      setArticle(data);
    } catch {
      setError(true);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const approve = async () => {
    if (!article) return;
    setApproving(true);
    try {
      await articleService.approveArticle(article.id);
      toastTopRight("success", t("articleDetail.approveSuccess"));
      router.back();
    } catch {
      // api.ts already toasts
    } finally {
      setApproving(false);
    }
  };

  const translation = article?.translations?.find((tr) => tr.locale === lang) || article?.translations?.[0];
  const title = article ? articleTitle(article.translations, lang, article.slug) : String(slug);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <DetailHeader kicker={t("articleDetail.kicker")} title={title} />

      {loading ? (
        <LoadingState />
      ) : error || !article ? (
        <View style={{ padding: spacing.xl }}>
          <EmptyState message={t("articleDetail.notFound")} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.thumb}>
              <Text style={styles.thumbLabel} numberOfLines={2}>
                {title}
              </Text>
              <StatusChip
                status={article.publishedAt ? "PUBLISHED" : "PENDING"}
                label={article.publishedAt ? t("articleDetail.published") : t("articleDetail.pending")}
              />
            </View>

            <View style={styles.card}>
              <Row label={t("articleDetail.author")} value={article.author?.fullName || "—"} />
              <Row label={t("articleDetail.createdAt")} value={formatDate(article.createdAt)} />
              {article.publishedAt && <Row label={t("articleDetail.publishedAt")} value={formatDate(article.publishedAt)} />}
            </View>

            {!!translation?.summary && (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>{t("articleDetail.summary")}</Text>
                <Text style={styles.bodyText}>{translation.summary}</Text>
              </View>
            )}

            {!!translation?.content && (
              <View style={styles.card}>
                <Text style={styles.cardLabel}>{t("articleDetail.content")}</Text>
                <Text style={styles.bodyText}>{translation.content}</Text>
              </View>
            )}
          </ScrollView>

          {canApprove && !article.publishedAt && (
            <View style={styles.actionBar}>
              <Pressable onPress={approve} disabled={approving} style={[styles.actionButton, styles.approveButton]}>
                {approving ? (
                  <ActivityIndicator color={colors.successOn} />
                ) : (
                  <Text style={styles.approveButtonText}>{t("articleDetail.approve")}</Text>
                )}
              </Pressable>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: 14, backgroundColor: colors.bg, flexGrow: 1 },
  thumb: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#232327",
    padding: 16,
    gap: 12,
  },
  thumbLabel: { color: colors.textPrimary, fontSize: 15, fontWeight: "700" },
  card: {
    padding: 15,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 10,
  },
  cardLabel: {
    fontFamily: fontFamily.mono,
    fontSize: 10,
    letterSpacing: 1.4,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
  bodyText: { color: "#E4E4E7", fontSize: 13.5, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 14 },
  rowLabel: { color: colors.textMuted, fontSize: 12 },
  rowValue: { fontFamily: fontFamily.mono, fontSize: 12, color: colors.textPrimary, textAlign: "right" },
  actionBar: {
    padding: spacing.xl,
    paddingTop: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  actionButton: { height: 52, borderRadius: radius.lg, alignItems: "center", justifyContent: "center" },
  approveButton: { backgroundColor: colors.success },
  approveButtonText: { color: colors.successOn, fontWeight: "700", fontSize: 15 },
});
