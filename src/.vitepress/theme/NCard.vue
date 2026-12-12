<script setup lang="ts">
import GlassMount from "./GlassMount.vue";
import { siGithub } from "simple-icons";
import { computed, shallowRef } from "vue";
import { withBase } from "vitepress";

const props = defineProps<{
  title?: string;
  link?: string;
  icon?: string;
  leftIcon?: string;
  rightIcon?: string;
}>();

const target = shallowRef<HTMLDivElement | null>(null);
const leadingIcon = computed(
  () =>
    props.leftIcon ??
    (props.icon === "vpi-social-github" ? siGithub.svg : props.icon),
);
const isExternal = computed(() => /^https?:\/\//.test(props.link ?? ""));
const href = computed(() => {
  if (!props.link) return undefined;
  return isExternal.value ? props.link : withBase(props.link);
});

function isRawSvg(icon?: string): icon is string {
  return !!icon && /^\s*<svg[\s>]/i.test(icon);
}
</script>

<template>
  <component
    :is="href ? 'a' : 'div'"
    class="siiway-n-card"
    :class="{ 'is-link': href }"
    :href="href"
    :target="isExternal ? '_blank' : undefined"
    :rel="isExternal ? 'noopener noreferrer' : undefined"
  >
    <GlassMount part="pane" @content="target = $event" />
    <Teleport :to="target ?? 'body'" :disabled="!target">
      <div class="card-copy">
        <template v-if="title || leadingIcon || rightIcon">
          <span class="siiway-n-card-title">
            <span
              v-if="isRawSvg(leadingIcon)"
              class="siiway-n-card-icon is-raw-svg"
              v-html="leadingIcon"
              aria-hidden="true"
            />
            <span
              v-else-if="leadingIcon"
              class="siiway-n-card-icon"
              :class="leadingIcon"
              aria-hidden="true"
            />
            <span class="siiway-n-card-title-text">{{ title }}</span>
            <span
              v-if="isRawSvg(rightIcon)"
              class="siiway-n-card-icon is-right is-raw-svg"
              v-html="rightIcon"
              aria-hidden="true"
            />
            <span
              v-else-if="rightIcon"
              class="siiway-n-card-icon is-right"
              :class="rightIcon"
              aria-hidden="true"
            />
          </span>
        </template>
        <slot />
      </div>
    </Teleport>
  </component>
</template>

<style scoped>
.siiway-n-card {
  display: block;
  margin: 16px 0;
  color: inherit;
  text-decoration: none;
}

.card-copy {
  padding: 24px;
}
.siiway-n-card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  color: var(--vp-c-text-1);
  font-size: 18px;
  font-weight: 700;
}

.siiway-n-card-title-text {
  min-width: 0;
}

.siiway-n-card-icon {
  width: 1.1em;
  height: 1.1em;
  flex: 0 0 auto;
  color: var(--vp-c-brand-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.siiway-n-card-icon.is-raw-svg :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.siiway-n-card-icon.is-right {
  margin-left: auto;
  color: var(--vp-c-text-3);
}

.siiway-n-card.is-link:hover {
  color: var(--vp-c-brand-1);
}
</style>
