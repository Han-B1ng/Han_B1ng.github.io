<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Icon from "../Icon.vue";
import { useSectionDiscovery } from "../composables/useSectionDiscovery";
import type { Localized } from "../config";
import type { Words } from "../i18n";

export type CommerceTrack = {
  id: "custom" | "catalog" | "concierge";
  index: string;
  glyph: string;
  title: Localized;
  subtitle: Localized;
  url: string;
};

defineProps<{
  t: Words;
  text: (value: Localized) => string;
  entering: boolean;
}>();

const emit = defineEmits<{
  "bind-bar": [el: HTMLElement | undefined];
  "bind-header": [el: HTMLElement | undefined];
}>();

const tracks: CommerceTrack[] = [
  {
    id: "custom",
    index: "01",
    glyph: "</>",
    title: {
      zh: "定制开发与自动化",
      en: "Custom Dev & Automation",
    },
    subtitle: {
      zh: "网站开发 · 接口工作流 · AI 助手集成",
      en: "Web engineering · API workflows · AI assistant integration",
    },
    url: "https://shop.hanb1ng.com/services",
  },
  {
    id: "catalog",
    index: "02",
    glyph: "G",
    title: {
      zh: "精选 AI 订阅与数字商品",
      en: "AI Subscriptions & Digital Goods",
    },
    subtitle: {
      zh: "ChatGPT Plus · Claude · Cursor 等实时目录",
      en: "Live catalog for ChatGPT Plus · Claude · Cursor & more",
    },
    url: "https://shop.hanb1ng.com/products",
  },
  {
    id: "concierge",
    index: "03",
    glyph: "✦",
    title: {
      zh: "24h 智能顾问与工单中心",
      en: "24h AI Concierge & Tickets",
    },
    subtitle: {
      zh: "在线选品对比 · 需求留档与进度查询",
      en: "Product comparison · inquiry logging & progress tracking",
    },
    url: "https://shop.hanb1ng.com/support",
  },
];

const root = ref<HTMLElement>();
const { desktopGate, revealed, motionQuery } = useSectionDiscovery({
  root,
  itemSelector: ".commerce-showcase, .commerce-track",
});

const activeTrackId = ref<CommerceTrack["id"] | null>(null);

watch(revealed, (isRevealed) => {
  if (!isRevealed) activeTrackId.value = null;
});

const activeTrack = computed(
  () => tracks.find((track) => track.id === activeTrackId.value) ?? null,
);

const emblemGlyph = computed(() => activeTrack.value?.glyph ?? "h.");
const emblemIndex = computed(() => activeTrack.value?.index ?? "00");
const emblemKey = computed(() => activeTrack.value?.id ?? "brand");

function spotlight(event: PointerEvent) {
  if (motionQuery.matches) return;
  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
  el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
}

function setActive(id: CommerceTrack["id"]) {
  activeTrackId.value = id;
}

function clearActive(id: CommerceTrack["id"]) {
  if (activeTrackId.value === id) activeTrackId.value = null;
}

function bindBar(el: unknown) {
  emit("bind-bar", el instanceof HTMLElement ? el : undefined);
}

function bindHeader(el: unknown) {
  emit("bind-header", el instanceof HTMLElement ? el : undefined);
}
</script>

<template>
  <section
    id="commerce"
    class="commerce-section"
    aria-labelledby="commerce-title"
  >
    <div
      class="section-bar"
      :ref="bindBar"
      :class="{ 'is-entering': entering }"
    >
      <div class="section-bar-inner">
        <span class="section-index">01 /</span
        ><span class="section-bar-title">{{ t.commerceBarTitle }}</span>
      </div>
    </div>

    <div
      class="section-header"
      :ref="bindHeader"
      :class="{ 'is-entering': entering }"
    >
      <div>
        <h2 id="commerce-title">{{ t.commerceTitle }}</h2>
      </div>
      <p class="section-hint">{{ t.commerceHint }}</p>
    </div>

    <div
      ref="root"
      class="commerce-bento"
      :class="{ 'is-desktop-gated': desktopGate, 'is-revealed': revealed }"
      :inert="desktopGate && !revealed"
    >
      <article
        class="commerce-showcase"
        :class="{ 'is-track-linked': Boolean(activeTrack) }"
        :style="{ '--stagger': '0ms' }"
        @pointermove="spotlight"
        @pointerdown="spotlight"
      >
        <div class="commerce-showcase-head">
          <div class="commerce-live-badge">
            <span class="commerce-live-dot" aria-hidden="true"></span>
            <span>LIVE · SHOP.HANB1NG.COM</span>
          </div>

          <div
            class="commerce-emblem"
            :data-active-track="emblemKey"
            aria-hidden="true"
          >
            <span class="commerce-emblem-index">{{ emblemIndex }}</span>
            <div class="commerce-emblem-core">
              <Transition name="emblem-morph" mode="out-in">
                <span
                  :key="emblemKey"
                  class="commerce-emblem-glyph"
                  :class="{
                    'is-brand': !activeTrack,
                    'is-code': activeTrack?.id === 'custom',
                  }"
                  >{{ emblemGlyph }}</span
                >
              </Transition>
            </div>
          </div>
        </div>

        <div class="commerce-copy">
          <h3>{{ t.commerceHeadline }}</h3>
          <p>{{ t.commerceBody }}</p>
        </div>

        <div class="commerce-actions">
          <a
            class="primary-button commerce-primary-cta"
            href="https://shop.hanb1ng.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{{ t.commercePrimaryCta }}</span>
            <Icon name="arrow" />
          </a>
          <a
            class="secondary-button commerce-secondary-cta"
            href="https://shop.hanb1ng.com/services"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{{ t.commerceSecondaryCta }}</span>
            <Icon name="arrow" />
          </a>
        </div>
      </article>

      <div class="commerce-tracks" role="list">
        <a
          v-for="(track, index) in tracks"
          :key="track.id"
          role="listitem"
          class="commerce-track"
          :class="{ 'is-active': activeTrackId === track.id }"
          :style="{ '--stagger': `${(index + 1) * 45}ms` }"
          :href="track.url"
          target="_blank"
          rel="noopener noreferrer"
          @pointerenter="setActive(track.id)"
          @pointerleave="clearActive(track.id)"
          @focus="setActive(track.id)"
          @blur="clearActive(track.id)"
          @pointermove="spotlight"
          @pointerdown="spotlight"
        >
          <span
            class="commerce-track-badge"
            :class="{ 'is-code': track.id === 'custom' }"
            aria-hidden="true"
          >
            <span>{{ track.glyph }}</span>
          </span>

          <span class="commerce-track-body">
            <span class="commerce-track-meta">
              <span class="commerce-track-index">{{ track.index }}</span>
              <span class="commerce-track-title">{{ text(track.title) }}</span>
            </span>
            <span class="commerce-track-subtitle">{{
              text(track.subtitle)
            }}</span>
          </span>

          <span class="card-link commerce-track-arrow" aria-hidden="true">
            <Icon name="arrow" />
          </span>
        </a>
      </div>
    </div>
  </section>
</template>
