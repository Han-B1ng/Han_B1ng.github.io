<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";
const props = defineProps<{ src: string; fallback: string }>();
const state = ref<"loading" | "ready" | "error">("loading");
const image = ref<HTMLImageElement>();
function syncLoaded() {
  const el = image.value;
  if (el && el.complete && el.naturalWidth > 0) state.value = "ready";
}
onMounted(syncLoaded);
watch(
  () => props.src,
  async () => {
    state.value = "loading";
    await nextTick();
    syncLoaded();
  },
);
</script>
<template>
  <span class="avatar-image" :class="`avatar-${state}`"
    ><img
      v-if="state !== 'error'"
      ref="image"
      :src="src"
      alt=""
      @load="state = 'ready'"
      @error="state = 'error'"
    /><span
      v-if="state !== 'ready'"
      class="avatar-placeholder"
      aria-hidden="true"
      >{{ fallback }}</span
    ></span
  >
</template>
