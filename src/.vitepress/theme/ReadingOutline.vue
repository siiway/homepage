<script setup lang="ts">
import GlassMount from "./GlassMount.vue";
import { useData } from "vitepress";
import { computed, ref, watch } from "vue";
import {
  useWindowScroll,
  useEventListener,
  useResizeObserver,
} from "@vueuse/core";

const props = defineProps<{
  article?: HTMLElement;
  links: { text: string; link: string }[];
  label?: string;
  current: string;
}>();
const { theme } = useData();
const { y } = useWindowScroll();
const active = ref("");
const progress = ref(0);
const items = ref<{ id: string; text: string; offset: number }[]>([]);
const outline = computed(() => theme.value.outline?.label ?? "On this page");

function track() {
  active.value =
    items.value.filter((item) => item.offset <= y.value + 136).at(-1)?.id ?? "";
  const article = props.article;
  if (article)
    progress.value = Math.min(
      1,
      (y.value + innerHeight) /
        Math.max(1, article.getBoundingClientRect().bottom + y.value),
    );
}
function measure() {
  if (!props.article) return;
  items.value = Array.from(
    props.article.querySelectorAll<HTMLElement>(
      "h2[id],h1:not(:first-of-type)[id]",
    ),
    (el) => ({
      id: el.id,
      text: el.innerText.trim(),
      offset: el.getBoundingClientRect().top + window.scrollY,
    }),
  );
  track();
}
useResizeObserver(() => props.article, measure);
useEventListener("resize", measure);
watch(y, track);
</script>

<template>
  <aside class="reader">
    <div class="reader__progress" aria-hidden="true">
      <div :style="{ transform: 'scaleX(' + progress + ')' }" />
    </div>
    <GlassMount
      part="reader"
      class="reader__tools"
      :reading="{
        label,
        links,
        current,
        top: theme.returnToTopLabel ?? 'Back to top',
      }"
    />
    <nav v-if="items.length" class="reader__sections" :aria-label="outline">
      <strong>{{ outline }}</strong>
      <a
        v-for="item in items"
        :key="item.id"
        :href="'#' + item.id"
        :aria-current="active === item.id ? 'location' : undefined"
        >{{ item.text }}</a
      >
    </nav>
  </aside>
</template>
