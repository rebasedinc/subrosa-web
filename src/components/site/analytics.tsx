import { useLocation } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { SiteLocale } from "@/lib/locales";

type Preference = "allow" | "decline" | "unset" | "disabled";
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const storageKey = "subrosa:analytics";
const preferenceEvent = "subrosa:analytics-changed";
const configuredId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? "";
const measurementId = /^G-[A-Z0-9]+$/.test(configuredId) ? configuredId : "";
const text = {
  en: {
    label: "Website analytics",
    description: "Allow Google Analytics to measure which pages are used?",
    allow: "Allow analytics",
    decline: "Decline",
    allowed: "Google Analytics is allowed.",
    declined: "Google Analytics is declined.",
  },
  zh: {
    label: "网站访问统计",
    description: "是否允许 Google Analytics 统计页面访问情况？",
    allow: "允许统计",
    decline: "拒绝",
    allowed: "已允许 Google Analytics 统计访问。",
    declined: "已拒绝 Google Analytics 统计访问。",
  },
};

let sessionPreference: Preference = "unset";
let lastPage: string | undefined;

function getPreference(): Preference {
  if (!measurementId || window.location.hostname !== "subrosa.sh") return "disabled";
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === "allow" || value === "decline" ? value : sessionPreference;
  } catch {
    return sessionPreference;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(preferenceEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(preferenceEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function setPreference(preference: "allow" | "decline") {
  sessionPreference = preference;
  try {
    window.localStorage.setItem(storageKey, preference);
  } catch {
    // Retain the decision in this page if storage is blocked.
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

function trackPage(path: string) {
  const browser = window;
  browser[`ga-disable-${measurementId}`] = false;

  if (!browser.gtag) {
    const queue = (browser.dataLayer ??= []);
    browser.gtag = function () {
      queue.push(arguments);
    };
    browser.gtag("js", new Date());
    browser.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    browser.gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.append(script);
  }

  if (lastPage === path) return;
  const pageLocation = window.location.origin + path;
  browser.gtag("event", "page_view", {
    page_location: pageLocation,
    page_referrer: lastPage ? window.location.origin + lastPage : undefined,
    page_title: document.title,
  });
  lastPage = path;
}

function disableTracking() {
  const browser = window;
  browser[`ga-disable-${measurementId}`] = true;
  lastPage = undefined;
  for (const name of ["_ga", `_ga_${measurementId.slice(2)}`]) {
    document.cookie = `${name}=; Max-Age=0; Path=/; Secure; SameSite=Lax`;
  }
}

function usePreference() {
  return useSyncExternalStore(subscribe, getPreference, () => "disabled");
}

function Choices({ locale }: { locale: SiteLocale }) {
  const labels = text[locale];
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={buttonVariants({ variant: "outline", size: "sm" })}
        onClick={() => setPreference("decline")}
      >
        {labels.decline}
      </button>
      <button
        type="button"
        className={buttonVariants({ size: "sm" })}
        onClick={() => setPreference("allow")}
      >
        {labels.allow}
      </button>
    </div>
  );
}

export function GoogleAnalytics({ locale }: { locale: SiteLocale }) {
  const preference = usePreference();
  const path = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    if (preference === "allow") trackPage(path);
    if (preference === "decline") disableTracking();
  }, [path, preference]);

  if (preference !== "unset") return null;
  const labels = text[locale];
  return (
    <aside
      aria-label={labels.label}
      className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 sm:mx-8"
    >
      <p className="text-sm text-muted-foreground">
        {labels.description}{" "}
        <a className="underline" href="/privacy#analytics-preferences" hrefLang="en">
          {locale === "zh" ? "隐私（英文）" : "Privacy"}
        </a>
      </p>
      <Choices locale={locale} />
    </aside>
  );
}

export function AnalyticsPreferences() {
  const preference = usePreference();
  if (preference === "disabled") return null;
  return (
    <section id="analytics-preferences" className="flex flex-col gap-2">
      <h2 className="type-title">Analytics preferences</h2>
      {preference !== "unset" && (
        <p role="status">{preference === "allow" ? text.en.allowed : text.en.declined}</p>
      )}
      <Choices locale="en" />
    </section>
  );
}
