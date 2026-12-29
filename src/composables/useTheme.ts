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

  function toggleTheme(): void {
    theme.value = theme.value === "dark" ? "light" : "dark";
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
