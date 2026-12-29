import { onMounted, ref, watch } from "vue";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "monopulse-theme";
const theme = ref<ThemeMode>("light");
let initialized = false;

function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", mode === "dark");
}

export function useTheme() {
  if (!initialized) {
    initialized = true;
    onMounted(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        theme.value = saved;
      }
      applyTheme(theme.value);
    });

    watch(theme, (next) => {
      applyTheme(next);
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, next);
      }
    });
  }

  function toggleTheme(event?: MouseEvent): void {
    const next: ThemeMode = theme.value === "dark" ? "light" : "dark";
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!doc.startViewTransition || prefersReduced) {
      theme.value = next;
      return;
    }

    const x = event ? event.clientX : window.innerWidth - 48;
    const y = event ? event.clientY : 32;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      theme.value = next;
      applyTheme(next);
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 600,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    });
  }

  function setTheme(mode: ThemeMode): void {
    theme.value = mode;
  }

  return {
    theme,
    toggleTheme,
    setTheme,
  };
}
