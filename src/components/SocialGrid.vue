<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import Icon from "../Icon.vue";
import { useSectionDiscovery } from "../composables/useSectionDiscovery";
import type { Localized, SocialCard } from "../config";
import type { Words } from "../i18n";
defineProps<{
  cards: SocialCard[];
  t: Words;
  text: (value: Localized) => string;
  copiedValue: string;
}>();
defineEmits<{ open: [card: SocialCard]; copy: [value: string] }>();
const root = ref<HTMLElement>();
const columns = ref(5);
function measureColumns() {
  if (root.value)
    columns.value = getComputedStyle(root.value).gridTemplateColumns.split(
      " ",
    ).length;
}
const { desktopGate, revealed, motionQuery } = useSectionDiscovery({
  root,
  itemSelector: ".social-card",
  onConfigure: measureColumns,
});
function spotlight(event: PointerEvent) {
  if (motionQuery.matches) return;
  const el = event.currentTarget as HTMLElement,
    rect = el.getBoundingClientRect();
  el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
  el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
}
onMounted(() => {
  window.addEventListener("resize", measureColumns);
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", measureColumns);
});
</script>
<template>
  <div
    class="social-grid"
    ref="root"
    :class="{ 'is-desktop-gated': desktopGate, 'is-revealed': revealed }"
    :inert="desktopGate && !revealed"
  >
    <article
      v-for="(card, index) in cards"
      :key="card.id"
      class="social-card"
      :style="{
        '--stagger': `${Math.floor(index / columns) * 65 + (index % columns) * 20}ms`,
      }"
      @pointermove="spotlight"
      @pointerdown="spotlight"
    >
      <div class="social-top">
        <span class="social-icon"><Icon :name="card.icon" /></span
        ><span class="card-number">{{
          String(index + 1).padStart(2, "0")
        }}</span>
      </div>
      <div class="social-body">
        <h3>{{ text(card.name) }}</h3>
        <p>{{ text(card.subtitle) }}</p>
      </div>
      <div class="social-bottom">
        <span class="social-status">{{ card.account || t.pending }}</span
        ><button
          v-if="card.url && card.qrImage"
          class="card-link card-qr-link"
          @click="$emit('open', card)"
          :aria-label="`${t.viewQr} ${text(card.name)}`"
        >
          <Icon name="qr" /></button
        ><button
          v-if="card.url"
          class="card-link"
          @click="$emit('open', card)"
          :aria-label="`${t.details} ${text(card.name)}`"
          ><Icon name="arrow" /></button
        ><button
          v-else
          class="card-link"
          :disabled="!card.account && !card.qrImage"
          @click="$emit('open', card)"
          :aria-label="`${t.details} ${text(card.name)}`"
        >
          <Icon name="arrow" />
        </button>
      </div>
      <button
        v-if="card.account && card.copy"
        class="card-copy"
        @click="$emit('copy', card.account)"
        :aria-label="`${t.copy} ${text(card.name)}`"
      >
        <Icon :name="copiedValue === card.account ? 'check' : 'copy'" />
      </button>
    </article>
  </div>
</template>
