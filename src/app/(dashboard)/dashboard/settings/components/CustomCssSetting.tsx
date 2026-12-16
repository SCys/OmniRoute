"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/shared/components/Button";
import Icon from "@/shared/components/Icon";
import Textarea from "@/shared/components/Textarea";
import { useResetTimeout } from "@/shared/hooks/useResetTimeout";
import {
  applyCustomCssStyle,
  CUSTOM_CSS_MAX_LENGTH,
  normalizeCustomCss,
} from "@/shared/constants/customCss";

type SaveStatus = "" | "saved" | "error";

export default function CustomCssSetting() {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const [savedCss, setSavedCss] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("");
  const { schedule } = useResetTimeout();

  const label = (key: string, fallback: string) =>
    typeof t.has === "function" && t.has(key) ? t(key) : fallback;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const value = normalizeCustomCss(data?.customCss);
        setSavedCss(value);
        setDraft(value);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const save = async (value: string) => {
    if (saving || loading) return;
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customCss: value }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setSavedCss(value);
      setDraft(value);
      applyCustomCssStyle(value);
      setStatus("saved");
      schedule(() => setStatus(""), 2000);
    } catch {
      setStatus("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-4 border-t border-border">
      <div className="mb-3">
        <p className="font-medium">{label("customCss", "Custom CSS")}</p>
        <p className="text-sm text-text-muted">
          {label(
            "customCssDesc",
            "Add CSS rules that apply to every dashboard page. Override theme tokens such as --ci-color-accent or --color-primary."
          )}
        </p>
      </div>
      <Textarea
        mono
        rows={8}
        aria-label={label("customCss", "Custom CSS")}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          if (status === "error") setStatus("");
        }}
        maxLength={CUSTOM_CSS_MAX_LENGTH}
        disabled={loading || saving}
        placeholder=":root { --ci-color-accent: #2563eb; }"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={loading || saving || draft === savedCss}
          onClick={() => save(draft)}
        >
          {tc("save")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={loading || saving || savedCss === ""}
          onClick={() => save("")}
        >
          {tc("reset")}
        </Button>
        <span className="text-xs text-text-muted">
          {draft.length} / {CUSTOM_CSS_MAX_LENGTH}
        </span>
        {status === "saved" && (
          <span className="text-xs font-medium text-success flex items-center gap-1">
            <Icon name="check_circle" size={14} /> {label("customCssSaved", "Saved")}
          </span>
        )}
        {status === "error" && (
          <span role="alert" className="text-xs font-medium text-error flex items-center gap-1">
            <Icon name="error" size={14} />{" "}
            {label("customCssSaveError", "Could not save custom CSS.")}
          </span>
        )}
      </div>
    </div>
  );
}
