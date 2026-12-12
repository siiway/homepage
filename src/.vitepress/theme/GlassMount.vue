<script setup lang="ts">
import { useData, useRouter } from "vitepress";
import { inject, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import type { GlassPart } from "./GlassControls";
import type { ReadingState } from "./Navigation";

const props = defineProps<{ part: GlassPart; reading?: ReadingState }>();
const emit = defineEmits<{
  content: [node: HTMLDivElement | null];
  query: [text: string];
}>();
const host = ref<HTMLElement>();
const { lang, theme, isDark } = useData();
const router = useRouter();
const toggle = inject<(event: MouseEvent) => void>("toggle-appearance")!;
let dispose: (() => void) | undefined;

// Keep Vue in charge of routing, locale and persisted appearance.
onMounted(async () => {
  const { mountGlass } = await import("./GlassControls");
  if (!host.value) return;
  const root = mountGlass(
    host.value,
    (node) => emit("content", node),
    (text) => emit("query", text),
  );
  const stop = watchEffect(() => {
    const navigation =
      props.part === "navigation"
        ? {
            path: router.route.path,
            dark: isDark.value,
            toggle,
            nav: theme.value.nav ?? [],
            groups: theme.value.sidebar ?? [],
          }
        : undefined;
    root.render(
      props.part,
      lang.value === "zh" ? "zh" : "en",
      router,
      navigation,
      props.reading,
    );
  });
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
