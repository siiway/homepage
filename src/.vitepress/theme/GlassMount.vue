<script setup lang="ts">
import { useData, useRouter } from "vitepress";
import { onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import type { GlassPart } from "./GlassControls";

const props = defineProps<{ part: GlassPart }>();
const emit = defineEmits<{ content: [node: HTMLDivElement | null] }>();
const host = ref<HTMLElement>();
const { lang } = useData();
const router = useRouter();
let dispose: (() => void) | undefined;

// VitePress owns navigation and page content. Only the glass islands need React.
onMounted(async () => {
  const { mountGlass } = await import("./GlassControls");
  if (!host.value) return;
  const root = mountGlass(host.value, (node) => emit("content", node));
  const stop = watchEffect(() => root.render(props.part, lang.value, router));
  dispose = () => {
    stop();
    root.unmount();
  };
});
onBeforeUnmount(() => dispose?.());
</script>

<template>
  <div ref="host" class="glass-mount" />
</template>
