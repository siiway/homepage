<script setup lang="ts">
import GlassMount from "./GlassMount.vue";
import { useData } from "vitepress";
import { computed, ref } from "vue";
import { data as people } from "../data/portraits.data";
const { lang } = useData();
const zh = computed(() => lang.value === "zh");
const query = ref("");
const members = computed(() => {
  const term = query.value.trim().toLowerCase();
  return people.filter(({ name, motto, id }) =>
    [name, motto, id].some((text) => text.toLowerCase().includes(term)),
  );
});
</script>

<template>
  <div class="directory-bar">
    <h2>{{ zh ? "成员列表" : "Team directory" }}</h2>
    <GlassMount
      part="filter"
      class="directory-filter"
      @query="query = $event"
    />
  </div>
  <div class="members-grid">
    <a
      v-for="member in members"
      :key="member.id"
      :href="'/zh/members/' + member.id"
      class="member-card tile"
      :class="{ sub: member.sub }"
    >
      <GlassMount part="tile" class="tile__surface" />
      <img :src="member.avatar" alt="" width="62" height="62" loading="lazy" />
      <div>
        <strong>{{ member.name }}</strong
        ><span>{{ member.motto || "暂无座右铭" }}</span>
      </div>
      <span class="vpi-arrow-right" aria-hidden="true" />
    </a>
  </div>
  <p v-if="!members.length" role="status">
    {{ zh ? "没有匹配的成员" : "No matching members" }}
  </p>
</template>
