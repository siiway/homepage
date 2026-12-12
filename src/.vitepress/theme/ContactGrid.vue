<script setup lang="ts">
import GlassMount from "./GlassMount.vue";
import { useData } from "vitepress";
import { computed } from "vue";
import social, { socialIcons } from "../data/social-links";
const { lang } = useData();
const channels = computed(() => {
  const zh = lang.value === "zh";
  const links = social[lang.value] || [];
  return [
    {
      label: zh ? "官网" : "Website",
      link: zh ? "/" : "/en/",
      value: zh ? "本站" : "This",
      icon: "web" as const,
    },
    {
      label: "E-mail",
      link: "https://wss.moe/mail",
      value: "Email Protected",
      icon: "mail" as const,
    },
    ...[
      ["qq", "QQ 群", "Here"],
      ["pd", "QQ Channel（频道）", "siiwayofficial"],
      ["wx", "微信公众号", "siiway"],
      ["dc", "Discord", "SiiWay Team"],
      ["gh", "GitHub", "siiway"],
      ["tg", zh ? "Telegram 群组" : "Telegram Group", "siiway_chat"],
      ["tgc", zh ? "Telegram 频道" : "Telegram Channel", "siiway_chan"],
      ["yh", "云湖群组", "145008852"],
      ["fs", "飞书群组", "SiiWay Externals"],
    ]
      .filter(([id]) => zh || ["dc", "gh", "tg", "tgc"].includes(id))
      .map(([id, label, value]) => {
        const link = "https://wss.moe/" + id;
        const icon =
          links.find((item) => item.link === link)?.icon ??
          (id === "tg" ? ("telegram" as const) : ("cloud" as const));
        return { link, label, value, icon };
      }),
  ];
});
</script>

<template>
  <div class="channel-grid">
    <a
      v-for="item in channels"
      :key="item.link"
      class="tile channel"
      :href="item.link"
      :target="item.link.startsWith('http') ? '_blank' : undefined"
      rel="noopener"
    >
      <GlassMount part="tile" class="tile__surface" />
      <span class="channel__icon" aria-hidden="true">
        <span v-if="typeof item.icon === 'object'" v-html="item.icon.svg" />
        <svg
          v-else-if="!(item.icon in socialIcons)"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
        >
          <g v-if="item.icon === 'web'">
            <circle cx="12" cy="12" r="10" />
            <ellipse cx="12" cy="12" rx="4" ry="10" />
            <path d="M2 12H22" />
          </g>
          <g v-else-if="item.icon === 'mail'">
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="M3 6l9 7 9-7" />
          </g>
          <path
            v-else
            d="M6 19a5 5 0 1 1 0-10 7 7 0 0 1 13 1 4.6 4.6 0 0 1-1 9Z"
          />
        </svg>
        <span
          v-else
          v-html="socialIcons[item.icon as keyof typeof socialIcons].svg"
        />
      </span>
      <div>
        <strong>{{ item.label }}</strong
        ><span>{{ item.value }}</span>
      </div>
      <span class="vpi-arrow-right" aria-hidden="true" />
    </a>
  </div>
</template>
