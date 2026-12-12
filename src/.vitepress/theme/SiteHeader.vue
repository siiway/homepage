<script setup lang="ts">
import { useData, useRoute } from "vitepress";
import { VPNavBarSearch } from "vitepress/theme";
import { computed, inject, ref, watch } from "vue";
import { onClickOutside, onKeyStroke, useWindowScroll } from "@vueuse/core";
import GlassMount from "./GlassMount.vue";
import NavSocialLinks from "./NavSocialLinks.vue";

const { lang, theme, isDark } = useData();
const route = useRoute();
const { y } = useWindowScroll();
const toggle = inject<(event: MouseEvent) => void>("toggle-appearance");
const zh = computed(() => lang.value === "zh");
const section = computed(() => route.path.split("/")[2]);
const translation = computed(() =>
  route.path.replace(/^\/(zh|en)\//, zh.value ? "/en/" : "/zh/"),
);
const open = ref(false);
const header = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
watch(
  () => route.path,
  () => (open.value = false),
);
onClickOutside(header, () => (open.value = false));
onKeyStroke("Escape", () => {
  if (open.value) trigger.value?.focus();
  open.value = false;
});
</script>

<template>
  <header class="mast" :class="{ 'mast--compact': y > 20 }" ref="header">
    <a class="mast__brand" :href="zh ? '/zh/' : '/en/'">
      <img src="/favicon.svg" alt="" width="28" height="30" />SiiWay Team
    </a>
    <nav class="mast__links" :aria-label="zh ? '主导航' : 'Main navigation'">
      <a
        v-for="item in theme.nav"
        :key="item.link"
        :href="item.link"
        :aria-current="item.link.split('/')[2] === section ? 'page' : undefined"
        >{{ item.text }}</a
      >
    </nav>
    <VPNavBarSearch />
    <a
      class="mast__language"
      :href="translation"
      :hreflang="zh ? 'en' : 'zh'"
      :aria-label="zh ? 'English' : '简体中文'"
    >
      <span class="vpi-languages" />{{ zh ? "EN" : "中" }}
    </a>
    <NavSocialLinks />
    <button
      class="mast__icon"
      role="switch"
      :aria-checked="isDark"
      :aria-label="zh ? '深色模式' : 'Dark mode'"
      @click="toggle?.($event)"
    >
      <span class="vpi-sun" /><span class="vpi-moon" />
    </button>
    <GlassMount part="sweep" class="nav-sweep" />
    <button
      ref="trigger"
      class="mast__icon mast__menu"
      :aria-expanded="open"
      aria-controls="site-menu"
      :aria-label="zh ? '菜单' : 'Menu'"
      @click="open = !open"
    >
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        fill="none"
        aria-hidden="true"
      >
        <path :d="open ? 'M5 5L19 19M5 19L19 5' : 'M3 7H21M3 17H21'" />
      </svg>
    </button>
    <Transition name="unfold">
      <nav
        id="site-menu"
        v-show="open"
        class="mast__drawer"
        :aria-label="zh ? '网站导航' : 'Site navigation'"
        @click="open = false"
      >
        <a v-for="item in theme.nav" :key="item.link" :href="item.link">{{
          item.text
        }}</a>
        <a :href="translation" class="mast__locale"
          ><span class="vpi-languages" />{{ zh ? "English" : "简体中文" }}</a
        >
        <template v-for="group in theme.sidebar" :key="group.text">
          <strong v-if="!group.link">{{ group.text }}</strong>
          <template v-if="!group.link"
            ><a
              v-for="item in group.items"
              :key="item.link"
              :href="item.link"
              >{{ item.text }}</a
            ></template
          >
        </template>
      </nav>
    </Transition>
  </header>
</template>
