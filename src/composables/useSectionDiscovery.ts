import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";

export interface SectionDiscoveryOptions {
  root: Ref<HTMLElement | undefined>;
  itemSelector: string;
  onConfigure?: () => void;
}

export function useSectionDiscovery({
  root,
  itemSelector,
  onConfigure,
}: SectionDiscoveryOptions) {
  const desktopQuery = window.matchMedia("(min-width: 761px)");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopGate = ref(desktopQuery.matches && !motionQuery.matches);
  const revealed = ref(window.scrollY > 4 || motionQuery.matches);
  let observer: IntersectionObserver | undefined;
  let topTimer: ReturnType<typeof setTimeout> | undefined;

  function reveal() {
    clearTimeout(topTimer);
    topTimer = undefined;
    revealed.value = true;
  }

  function wheel(event: WheelEvent) {
    if (
      event.deltaY > 0 &&
      !event.ctrlKey &&
      !document.querySelector('[role="dialog"]')
    )
      reveal();
  }

  function scroll() {
    if (window.scrollY > 4) {
      reveal();
      return;
    }
    if (
      window.scrollY <= 2 &&
      desktopGate.value &&
      revealed.value &&
      !topTimer
    ) {
      topTimer = setTimeout(() => {
        topTimer = undefined;
        if (
          window.scrollY <= 2 &&
          desktopGate.value &&
          !document.querySelector('[role="dialog"]')
        )
          revealed.value = false;
      }, 180);
    }
  }

  function configure() {
    clearTimeout(topTimer);
    topTimer = undefined;
    observer?.disconnect();
    desktopGate.value = desktopQuery.matches && !motionQuery.matches;
    onConfigure?.();
    const items = root.value?.querySelectorAll(itemSelector);
    items?.forEach((item) => item.classList.remove("scroll-enter", "in-view"));
    if (motionQuery.matches) {
      reveal();
      return;
    }
    if (desktopQuery.matches) {
      scroll();
      return;
    }
    // Mobile keeps only a normal, once-per-card viewport fade.
    if (!("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer?.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    items?.forEach((item) => {
      item.classList.add("scroll-enter");
      observer?.observe(item);
    });
  }

  onMounted(() => {
    configure();
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    desktopQuery.addEventListener("change", configure);
    motionQuery.addEventListener("change", configure);
  });

  onBeforeUnmount(() => {
    clearTimeout(topTimer);
    observer?.disconnect();
    window.removeEventListener("wheel", wheel);
    window.removeEventListener("scroll", scroll);
    desktopQuery.removeEventListener("change", configure);
    motionQuery.removeEventListener("change", configure);
  });

  return { desktopGate, revealed, motionQuery };
}
