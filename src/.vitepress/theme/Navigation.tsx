import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Router } from "vitepress";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import {
  GlassSearch,
  type GlassSearchLayer,
} from "@/components/liquid-glass/glass-search";
import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";
import social, { socialIcons } from "../data/social-links";
import { data as people } from "../data/portraits.data";
import { findSections, loadIndex } from "./search";

type Link = { text: string; link: string };
export interface NavigationState {
  path: string;
  dark: boolean;
  toggle: (event: MouseEvent) => void;
  nav: Link[];
  groups: { text: string; link?: string; items: Link[] }[];
}
type Props = NavigationState & { lang: string; router: Router };

const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  share:
    "M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10.5 15 7m-6 6.5 6 3.5",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  menu: "M3 7h18M3 17h18",
  pages: "M4 4h16v16H4zM4 9h16M10 9v11",
  users: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0",
  book: "M5 3h14v18H5zM9 3v18m3-13h4m-4 4h3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  up: "M12 20V4m-7 7 7-7 7 7",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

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

export function useClarity() {
  return useSyncExternalStore(subscribe, isClear);
}
export function turn(
  control: HTMLElement,
  work: Promise<unknown>,
  change: () => unknown,
) {
  if (
    !sweepPage({
      ...sweepFrom(control, "center"),
      ...RIPPLE,
      under: null,
      work,
      change,
    })
  )
    return work.then(change);
}
function SweepButton({ label }: { label: string }) {
  const clear = useClarity();
  return (
    <GlassButton
      size="lg"
      className="w-12 !px-0"
      title={label}
      aria-label={label}
      aria-pressed={clear}
      tint={0.12}
      onClick={(event) =>
        turn(event.currentTarget, document.fonts.ready, toggleClarity)
      }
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

function SiteSearch({ lang, nav, groups, router, path }: Props) {
  const zh = lang === "zh";
  const label = zh ? "搜索全站" : "Search site";
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const layers = useMemo<GlassSearchLayer[]>(
    () => [
      {
        value: "pages",
        label: zh ? "页面" : "Pages",
        icon: <Icon name="pages" />,
        items: [
          ...nav,
          ...groups.flatMap((g) =>
            g.items.filter(
              (i) =>
                i.link.startsWith("/" + lang + "/") &&
                !i.link.includes("/members/") &&
                !nav.some((n) => n.link === i.link),
            ),
          ),
        ].map((i) => ({ label: i.text, value: i.link })),
      },
      {
        value: "members",
        label: zh ? "成员" : "Members",
        icon: <Icon name="users" />,
        items: people.map((p) => ({
          value: "/zh/members/" + p.id,
          label: p.name,
          description: p.motto,
          keywords: [p.id, p.motto],
          icon: <img className="size-7 rounded-full" src={p.avatar} alt="" />,
        })),
      },
      {
        value: "text",
        label: zh ? "全文" : "Text",
        icon: <Icon name="book" />,
        search: (query, signal) => findSections(lang, query, signal),
      },
    ],
    [lang, nav, groups, zh],
  );
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const focus = () =>
      trigger.current?.querySelector("input")?.focus({ preventScroll: true });
    if (open) focus();
    function key(event: KeyboardEvent) {
      if (event.isComposing) return;
      const editing =
        event.target instanceof Element &&
        event.target.closest("input,textarea,[contenteditable]");
      if (
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") ||
        (!editing && event.key === "/")
      ) {
        event.preventDefault();
        setOpen(true);
        focus();
      } else if (open && event.key === "Escape") {
        setOpen(false);
        trigger.current?.querySelector("button")?.focus();
      }
    }
    function outside(event: Event) {
      if (!trigger.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <div ref={trigger} className="mast__search">
      <GlassButton
        size="lg"
        aria-label={label}
        title={label + " (Ctrl / ⌘ K)"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-12 !px-0"
      >
        <Icon name="search" />
      </GlassButton>
      {open && (
        <div className="finder">
          <GlassSearch
            arrive
            label={label}
            className="w-full!"
            placeholder={
              zh ? "搜索页面、成员与文档" : "Search pages, members and docs"
            }
            layers={layers}
            empty={zh ? "未找到相关内容" : "No matches"}
            onAction={({ value }) => {
              setOpen(false);
              return router.go(value);
            }}
          />
        </div>
      )}
    </div>
  );
}

function SocialItems({ lang }: { lang: string }) {
  return social[lang].map(({ label, link, icon }) => (
    <GlassMenuItem
      key={link}
      onSelect={() => {
        window.open(link, "_blank", "noopener,noreferrer");
      }}
    >
      <span
        className="network-icon"
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html: typeof icon === "string" ? socialIcons[icon].svg : icon.svg,
        }}
      />
      {label}
    </GlassMenuItem>
  ));
}

function translatedPath(path: string, lang: string, target: string) {
  // Individual bios and these community pages are only published in Chinese.
  if (path.startsWith("/zh/members/")) return "/en/members/";
  if (["/zh/about/wechat", "/zh/about/rules-qq"].includes(path))
    return "/en/about/contact";
  return path.startsWith("/" + lang + "/")
    ? path.replace("/" + lang + "/", "/" + target + "/")
    : "/" + target + "/";
}

export interface ReadingState {
  label?: string;
  links: Link[];
  current: string;
  top: string;
}
export function ReadingControls({
  label,
  links,
  current,
  top,
  router,
}: ReadingState & { router: Router }) {
  return (
    <>
      {links.length > 0 && (
        <GlassMenu>
          <GlassMenuTrigger className="reader__switcher">
            <Icon name="book" />
            {label}
          </GlassMenuTrigger>
          <GlassMenuContent className="site-menu" align="start">
            {links.map((item) => (
              <GlassMenuItem
                key={item.link}
                aria-current={item.link === current ? "page" : undefined}
                onSelect={() => router.go(item.link)}
              >
                {item.text}
              </GlassMenuItem>
            ))}
          </GlassMenuContent>
        </GlassMenu>
      )}
      <GlassButton asChild size="lg" className="w-12 px-0!">
        <a
          href="#VPContent"
          title={top}
          aria-label={top}
          className="reader__top"
        >
          <Icon name="up" />
        </a>
      </GlassButton>
    </>
  );
}

export function Navigation(props: Props) {
  const { nav, path, groups, lang, dark, toggle, router } = props;
  const zh = lang === "zh";
  const target = zh ? "en" : "zh";
  const translation = translatedPath(path, lang, target);
  const socialLabel = zh ? "社交链接" : "Social";
  const themeLabel = zh ? "深色模式" : "Dark mode";
  const changeThemeLabel = dark ? (zh ? "浅色模式" : "Light mode") : themeLabel;
  const active = nav.find((i) => i.link.split("/")[2] === path.split("/")[2]);
  const mode = <Icon name={dark ? "sun" : "moon"} />;
  return (
    <>
      <nav
        className="mast__links"
        aria-label={zh ? "主导航" : "Main navigation"}
        onClickCapture={(event) => {
          // A selected tab emits no value change. From an article, pressing it returns to the section.
          if (
            active &&
            active.link !== path &&
            event.target instanceof Element &&
            event.target.closest('[role="radio"][aria-checked="true"]')
          )
            router.go(active.link);
        }}
      >
        <GlassTabs
          size="lg"
          aria-label={zh ? "栏目" : "Sections"}
          value={active?.link ?? null}
          options={nav.map((i) => ({ label: i.text, value: i.link }))}
          onValueChange={(link) => router.go(link)}
          highlightClassName="bg-white dark:bg-[#20528b]"
        />
      </nav>
      <SiteSearch {...props} />
      <div className="mast__social">
        <GlassMenu>
          <GlassMenuTrigger
            aria-label={socialLabel}
            title={socialLabel}
            className="w-12 px-0!"
          >
            <Icon name="share" />
          </GlassMenuTrigger>
          <GlassMenuContent align="end" className="site-menu">
            <SocialItems lang={lang} />
          </GlassMenuContent>
        </GlassMenu>
      </div>
      <div className="mast__theme">
        <GlassButton
          size="lg"
          className="w-12 !px-0"
          role="switch"
          aria-checked={dark}
          aria-label={themeLabel}
          title={changeThemeLabel}
          onClick={(event) => toggle(event.nativeEvent)}
        >
          {mode}
        </GlassButton>
      </div>
      <div className="nav-sweep">
        <SweepButton label={zh ? "通透一下" : "Toggle clarity"} />
      </div>
      <div className="mast__language">
        <GlassActionButton
          size="lg"
          icon={<Icon name="globe" />}
          aria-label={zh ? "English" : "简体中文"}
          title={zh ? "English" : "简体中文"}
          tint={0.22}
          resetKey={path}
          resetAfter={1200}
          onAction={() => loadIndex(target).catch(() => undefined)}
          sweep={{
            ...RIPPLE,
            from: "center",
            change: () => router.go(translation),
          }}
        >
          {zh ? "EN" : "中文"}
        </GlassActionButton>
      </div>
      <div className="mast__menu">
        <GlassMenu>
          <GlassMenuTrigger
            className="w-12 px-0!"
            aria-label={zh ? "菜单" : "Menu"}
          >
            <Icon name="menu" />
          </GlassMenuTrigger>
          <GlassMenuContent align="end" className="site-menu">
            {nav.map((i) => (
              <GlassMenuItem key={i.link} onSelect={() => router.go(i.link)}>
                {i.text}
              </GlassMenuItem>
            ))}
            <GlassMenuSeparator />
            <GlassMenuItem onClick={(e) => toggle(e.nativeEvent)}>
              {mode}
              {changeThemeLabel}
            </GlassMenuItem>
            {groups
              .filter((g) => !g.link)
              .flatMap((g) => g.items)
              .filter(
                (i) =>
                  i.link.startsWith("/") && !nav.some((n) => n.link === i.link),
              )
              .map((i) => (
                <GlassMenuItem key={i.link} onSelect={() => router.go(i.link)}>
                  {i.text}
                </GlassMenuItem>
              ))}
            <GlassMenuSeparator />
            <SocialItems lang={lang} />
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </>
  );
}
