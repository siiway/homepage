<script setup lang="ts">
import { useData } from "vitepress";
import { useWindowScroll } from "@vueuse/core";
import GlassMount from "./GlassMount.vue";

const { lang } = useData();
const { y } = useWindowScroll();
</script>

<template>
  <header class="mast" :class="{ 'mast--compact': y > 20 }">
    <a
      class="mast__brand"
      :href="lang === 'zh' ? '/zh/' : '/en/'"
      aria-label="SiiWay Team"
    >
      <img src="/favicon.svg" alt="" width="30" height="30" /><span
        >SiiWay Team</span
      >
    </a>
    <GlassMount part="navigation" class="mast__dock" />
  </header>
</template>
