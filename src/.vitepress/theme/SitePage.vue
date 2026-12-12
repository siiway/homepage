<script setup lang="ts">
import { useData } from "vitepress";
import { computed, ref, shallowRef } from "vue";
import { data as people } from "../data/portraits.data";
import GlassMount from "./GlassMount.vue";
import ReadingOutline from "./ReadingOutline.vue";

interface Link {
  text: string;
  link: string;
}
interface Group {
  text: string;
  link?: string;
  items: Link[];
}
const { page, lang, theme } = useData();
const zh = computed(() => lang.value === "zh");
const path = computed(
  () => "/" + page.value.relativePath.replace(/(index)?\.md$/, ""),
);
const category = computed(() => path.value.split("/")[2]);
const slug = computed(() => path.value.split("/").pop());
const landing = computed(
  () => !slug.value || path.value.endsWith("/about/contact"),
);
const member = computed(
  () =>
    category.value === "members" &&
    people.find((person) => person.id === slug.value),
);
const groups = computed<Group[]>(() => theme.value.sidebar ?? []);
const section = computed(() =>
  groups.value.find(
    (g) =>
      g.link === "/" + lang.value + "/" + category.value + "/" ||
      g.items.some((i) => i.link === path.value),
  ),
);
const about = computed(() =>
  groups.value.find((g) =>
    g.items.some((item) => item.link.endsWith("/about/contact")),
  ),
);
const sequence = computed(() => section.value?.items ?? []);
const position = computed(() =>
  sequence.value.findIndex((link) => link.link === path.value),
);
const previous = computed(() => sequence.value[position.value - 1]);
const next = computed(() => sequence.value[position.value + 1]);
const updated = computed(
  () =>
    page.value.lastUpdated &&
    new Date(page.value.lastUpdated).toISOString().slice(0, 10),
);
const copy = ref<HTMLElement>();
const target = shallowRef<HTMLDivElement | null>(null);
</script>

<template>
  <main
    class="folio VPDoc"
    :class="['folio--' + category, landing ? 'folio--landing' : 'folio--story']"
  >
    <div class="horizon" aria-hidden="true">
      <img src="/tide.webp" alt="" />
    </div>
    <div class="folio__wrap">
      <div class="folio__body">
        <nav v-if="!landing" class="crumb">
          <a :href="'/' + lang + '/'">SiiWay</a
          ><span class="vpi-chevron-right" />
          <a :href="section?.link ?? '/' + lang + '/about/contact'">{{
            section?.text ?? about?.text
          }}</a>
        </nav>
        <div v-if="member" class="identity">
          <GlassMount part="pane" @content="target = $event" />
          <Teleport :to="target ?? 'body'" :disabled="!target">
            <div class="identity__card">
              <img :src="member.avatar" alt="" width="100" height="100" />
              <div>
                <strong>{{ member.name }}</strong>
                <p v-if="member.motto">{{ member.motto }}</p>
              </div>
            </div>
          </Teleport>
        </div>
        <article class="paper vp-doc" ref="copy"><Content /></article>
        <nav
          v-if="category === 'about' && about"
          class="related"
          :aria-label="about.text"
        >
          <a
            v-for="item in about.items"
            :key="item.link"
            :href="item.link"
            :aria-current="item.link === path ? 'page' : undefined"
            >{{ item.text }}</a
          >
        </nav>
        <footer class="credits">
          <a
            v-if="theme.editLink"
            :href="theme.editLink.pattern.replace(':path', page.relativePath)"
            target="_blank"
            rel="noopener"
            ><span class="vpi-square-pen" />{{ theme.editLink.text }}</a
          >
          <span v-if="updated"
            >{{ theme.lastUpdated.text }}
            <time :datetime="updated">{{ updated }}</time></span
          >
        </footer>
        <nav v-if="!landing && section" class="journey">
          <a v-if="previous" :href="previous.link" class="tile"
            ><GlassMount part="tile" class="tile__surface" /><span
              class="vpi-arrow-left"
            />
            <div>
              {{ theme.docFooter?.prev ?? "Previous page"
              }}<strong>{{ previous.text }}</strong>
            </div></a
          >
          <a v-if="next" :href="next.link" class="tile journey__next"
            ><GlassMount part="tile" class="tile__surface" />
            <div>
              {{ theme.docFooter?.next ?? "Next page"
              }}<strong>{{ next.text }}</strong>
            </div>
            <span class="vpi-arrow-right"
          /></a>
        </nav>
      </div>
      <ReadingOutline
        v-if="!landing"
        :article="copy"
        :links="section ? sequence : []"
        :current="path"
        :label="section?.text"
      />
    </div>
    <nav
      v-if="groups.length"
      class="site-map"
      :aria-label="zh ? '站点地图' : 'Site map'"
    >
      <div v-for="group in groups" :key="group.text">
        <a v-if="group.link" :href="group.link"
          ><strong>{{ group.text }}</strong></a
        >
        <strong v-else>{{ group.text }}</strong>
        <template v-if="group.link?.endsWith('/members/')">
          <a class="site-map__faces" :href="group.link" :aria-label="group.text"
            ><img
              v-for="person in people.slice(0, 5)"
              :key="person.id"
              :src="person.avatar"
              alt=""
              width="36"
              height="36"
              loading="lazy"
          /></a>
        </template>
        <template v-else
          ><a v-for="item in group.items" :key="item.link" :href="item.link">{{
            item.text
          }}</a></template
        >
      </div>
    </nav>
  </main>
</template>
