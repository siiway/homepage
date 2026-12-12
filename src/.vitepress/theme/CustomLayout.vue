<script setup lang="ts">
import { useData } from "vitepress";
import AprilFools from "./AprilFools.vue";
import EasterEgg from "./EasterEgg.vue";
import LangRedirect from "./LangRedirect.vue";
import SiteHeader from "./SiteHeader.vue";
import SitePage from "./SitePage.vue";
import RouteEnhancements from "./RouteEnhancements.vue";
import ThemeLayout from "./ThemeLayout.vue";

const { frontmatter, page, theme, lang } = useData();
</script>

<template>
  <Content v-if="frontmatter.layout === false" />
  <ThemeLayout v-else>
    <div class="site" :class="frontmatter.pageClass">
      <a class="skip" href="#VPContent">{{
        lang === "zh" ? "跳到正文" : "Skip to content"
      }}</a>
      <SiteHeader />
      <div id="VPContent" class="VPContent" tabindex="-1">
        <LangRedirect v-if="page.isNotFound" />
        <Content v-else-if="frontmatter.layout === 'home'" />
        <SitePage v-else :key="page.relativePath" />
      </div>
      <footer class="site-foot" v-if="theme.footer">
        <p v-html="theme.footer.copyright" />
        <p v-html="theme.footer.message" />
      </footer>
      <RouteEnhancements />
      <AprilFools />
      <EasterEgg />
    </div>
  </ThemeLayout>
</template>
