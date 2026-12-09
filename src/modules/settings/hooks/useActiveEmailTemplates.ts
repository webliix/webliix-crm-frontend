import { useState, useEffect, useMemo } from "react";
import { emailTemplatesApi, type EmailTemplateItem } from "../api/emailTemplates.api";

/**
 * Shared hook for CRM email compose & broadcast dialogs to load active templates from Settings.
 */
export function useActiveEmailTemplates(open: boolean, preferredKey: string) {
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>(preferredKey);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedKey(preferredKey);
    let cancelled = false;
    setLoading(true);
    emailTemplatesApi
      .getAll()
      .then((list) => {
        if (!cancelled) {
          setTemplates((Array.isArray(list) ? list : []).filter((t) => t.isActive !== false));
        }
      })
      .catch(() => {
        if (!cancelled) setTemplates([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, preferredKey]);

  const orderedTemplates = useMemo(() => {
    return [...templates].sort((a, b) => {
      if (a.templateKey === preferredKey) return -1;
      if (b.templateKey === preferredKey) return 1;
      const aManual = a.category === "MANUAL" ? 0 : 1;
      const bManual = b.category === "MANUAL" ? 0 : 1;
      if (aManual !== bManual) return aManual - bManual;
      return a.templateKey.localeCompare(b.templateKey);
    });
  }, [templates, preferredKey]);

  const activeTemplate = useMemo(
    () => orderedTemplates.find((t) => t.templateKey === selectedKey) || null,
    [orderedTemplates, selectedKey]
  );

  return {
    templates: orderedTemplates,
    selectedKey,
    setSelectedKey,
    activeTemplate,
    loading,
  };
}
