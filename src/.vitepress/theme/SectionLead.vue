<script setup lang="ts">
import { shallowRef } from "vue";
import GlassMount from "./GlassMount.vue";

defineProps<{ art: "people" | "send" | "code" }>();
const foreground = shallowRef<HTMLDivElement | null>(null);
</script>

<template>
  <header class="lead">
    <div class="lead__copy">
      <GlassMount part="pane" @content="foreground = $event" />
      <Teleport :disabled="!foreground" :to="foreground ?? 'body'">
        <div class="lead__text"><slot /></div>
      </Teleport>
    </div>
    <div class="lead__art" aria-hidden="true">
      <img
        class="lead__object"
        :src="'/crystal-' + art + '.webp'"
        alt=""
        width="704"
        height="704"
      />
      <img
        v-for="n in 3"
        :key="n"
        class="lead__bead"
        src="/water-drop.webp"
        alt=""
      />
    </div>
  </header>
</template>
