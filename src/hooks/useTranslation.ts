import enTranslation from "@/i18n/language/en.json";
import vnTranslation from "@/i18n/language/vn.json";
import { useUiStore } from "@/store/uiStore";

// Port of admin/src/hooks/useTranslation.js — same flat-dict t(key, options) contract.
type Dict = Record<string, string>;
const resources: Record<string, Dict> = { en: enTranslation, vi: vnTranslation };

export const useTranslation = () => {
  const lang = useUiStore((s) => s.currentLanguage) || "en";
  const dict = resources[lang] || resources.en;

  const t = (key: string, options?: Record<string, string | number>): string => {
    let value: string | undefined = dict[key];
    if (value === undefined || value === null) value = resources.en[key];
    if (value === undefined || value === null) return key;

    if (options) {
      value = value.replace(/\{(\w+)\}/g, (_, name) => {
        return options[name] !== undefined ? String(options[name]) : `{${name}}`;
      });
    }

    return value;
  };

  return { t, lang };
};

export default useTranslation;
