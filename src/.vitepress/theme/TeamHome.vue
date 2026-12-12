<script setup lang="ts">
import { useData } from "vitepress";
import { ref } from "vue";
import { usePreferredReducedMotion } from "@vueuse/core";
import GlassMount from "./GlassMount.vue";
import Typewriter from "./Typewriter.vue";
import typewriter from "../data/typewriter";

const { lang } = useData();
const scene = ref<HTMLElement>();
const content = ref<HTMLDivElement | null>(null);
const motion = usePreferredReducedMotion();
function trackPointer(event: PointerEvent) {
  if (event.pointerType !== "mouse" || motion.value === "reduce") return;
  scene.value?.style.setProperty("--drift-x", String(event.clientX / innerWidth - 0.5));
  scene.value?.style.setProperty("--drift-y", String(event.clientY / innerHeight - 0.5));
}
</script>

<template>
  <main ref="scene" class="tide" @pointermove="trackPointer">
    <div class="tide__water" aria-hidden="true">
      <img src="/tide.webp" alt="" />
    </div>
    <div class="tide__stage">
      <section class="tide__copy">
        <GlassMount part="pane" @content="content = $event" />
        <!-- Keep the static heading inline until the card can host its foreground. -->
        <Teleport :to="content ?? 'body'" :disabled="!content">
          <div class="tide__foreground">
            <h1 class="tide__title">
              <span class="hero-word-siiway">SiiWay</span>{{ " " }}
              <span class="hero-word-team">Team</span>
            </h1>
            <Typewriter v-if="lang === 'zh'" />
            <p v-else class="hero-tagline">{{ typewriter.en.texts[0] }}</p>
            <GlassMount part="actions" class="tide__actions" />
          </div>
        </Teleport>
      </section>
      <div class="tide__art">
        <div class="tide__reflection" aria-hidden="true"></div>
        <img
          class="tide__mark"
          src="/siiway-crystal.webp"
          alt="SiiWay Logo"
          fetchpriority="high"
          width="1280"
          height="1280"
        />
        <img
          v-for="index in 5"
          :key="index"
          class="tide__drop"
          :class="'tide__drop--' + index"
          src="/water-drop.webp"
          alt=""
          width="200"
          height="200"
        />
      </div>
    </div>
  </main>
</template>
