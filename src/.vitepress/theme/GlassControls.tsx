import { useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import type { Router } from "vitepress";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";
import { data as portraits } from "../data/portraits.data";

export type GlassPart = "sweep" | "pane" | "actions";
const RIPPLE = {
  colors: ["#263fc3", "#338fff", "#52ead5", "#eaffff"],
  tune: {
    gather: 340,
    snap: 360,
    ripple: 1.25,
    wave: {
      anticipation: 0.23,
      travel: 1.7,
      rimFade: 1.3,
      hairlineFade: 1.2,
      particleLife: 1.5,
      amplitude: 32,
      lensWidth: 96,
      blur: 8,
      strength: 0.88,
    },
  },
};

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function isClear() {
  return document.documentElement.hasAttribute("data-clear");
}
function toggleClarity() {
  document.documentElement.toggleAttribute("data-clear");
  listeners.forEach((listener) => listener());
}

function SweepButton({ label }: { label: string }) {
  const clear = useSyncExternalStore(subscribe, isClear);
  return (
    <GlassButton
      className="w-10 !px-0"
      title={label}
      aria-label={label}
      aria-pressed={clear}
      tint={0.12}
      onClick={(event) => {
        const playing = sweepPage({
          ...sweepFrom(event.currentTarget, "center"),
          ...RIPPLE,
          work: document.fonts.ready,
          change: toggleClarity,
        });
        if (!playing) toggleClarity();
      }}
    >
      <svg
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.85"
        fill={clear ? "currentColor" : "none"}
        aria-hidden="true"
      >
        <path d="M12 2C10 5.4 4.6 10 4.6 14.5a7.4 7.4 0 0 0 14.8 0C19.4 10 14 5.4 12 2Z" />
        <path
          d="M8.3 14.6a3.8 3.8 0 0 0 3 3.7"
          stroke={clear ? "white" : "currentColor"}
          strokeLinecap="round"
        />
      </svg>
    </GlassButton>
  );
}

type ContentRef = (node: HTMLDivElement | null) => void;
function TextPane({ contentRef }: { contentRef: ContentRef }) {
  const clear = useSyncExternalStore(subscribe, isClear);
  return (
    <GlassCard
      className="rounded-[36px]"
      optics={{
        borderColor: "#ffffff",
        borderAlpha: 0.72,
        light: 0.18,
        dark: { tintColor: "#081b3b" },
      }}
      tint={clear ? 0.08 : 0.36}
      blur={clear ? 0 : 5}
    >
      <div ref={contentRef} />
    </GlassCard>
  );
}

function prepareMembers() {
  // Warm the first row while the droplet merges. Missing portraits never block navigation.
  return Promise.allSettled(
    portraits.slice(0, 6).map(({ avatar }) => {
      const image = new Image();
      image.src = avatar;
      return image.decode();
    }),
  );
}

function HomeActions({ lang, router }: { lang: string; router: Router }) {
  const zh = lang === "zh";
  return (
    <>
      <GlassActionButton
        size="lg"
        tint={0.14}
        pendingLabel={zh ? "加载中" : "Loading"}
        successLabel={zh ? "成员简介" : "Members"}
        onAction={prepareMembers}
        sweep={{
          ...RIPPLE,
          from: "center",
          change: () => router.go("/" + lang + "/members/"),
        }}
      >
        {zh ? "成员简介" : "Members"}
      </GlassActionButton>
      <GlassButton
        asChild
        size="lg"
        material="tinted"
        className="bg-[#122d54] text-white"
      >
        <a
          href="https://github.com/siiway"
          target={zh ? undefined : "_blank"}
          rel="noopener"
        >
          <span className="home-link">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.24 3.34.95.1-.74.4-1.24.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.16 1.18.92-.26 1.91-.39 2.89-.39.98 0 1.97.13 2.89.39 2.2-1.49 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.79.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
            </svg>
            {zh ? "GitHub 主页" : "GitHub"}
          </span>
        </a>
      </GlassButton>
      <GlassButton asChild size="lg" tint={0.32}>
        <a href={"/" + lang + "/about/contact"}>
          <span className="home-link">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
            </svg>
            {zh ? "联系我们" : "Contact"}
          </span>
        </a>
      </GlassButton>
    </>
  );
}

export function mountGlass(host: HTMLElement, contentRef: ContentRef) {
  const root = createRoot(host);
  return {
    render(part: GlassPart, lang: string, router: Router) {
      root.render(
        part === "sweep" ? (
          <SweepButton label={lang === "zh" ? "通透一下" : "Toggle clarity"} />
        ) : part === "pane" ? (
          <TextPane contentRef={contentRef} />
        ) : (
          <HomeActions lang={lang} router={router} />
        ),
      );
    },
    unmount: () => root.unmount(),
  };
}
