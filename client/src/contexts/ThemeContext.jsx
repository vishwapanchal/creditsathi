import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem("cs_theme");
    if (stored) return stored;
    if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
    return "light";
  });
  const [transitioning, setTransitioning] = useState(false);
  const overlayRef = useRef(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("cs_theme", theme);
  }, [theme]);

  const toggleTheme = useCallback((e) => {
    // Get click origin for circular reveal
    const x = e?.clientX ?? window.innerWidth / 2;
    const y = e?.clientY ?? 40;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Set CSS custom properties for the animation origin
    document.documentElement.style.setProperty("--theme-reveal-x", `${x}px`);
    document.documentElement.style.setProperty("--theme-reveal-y", `${y}px`);
    document.documentElement.style.setProperty("--theme-reveal-r", `${endRadius}px`);

    setTransitioning(true);

    // Add stagger class to all cards and components
    const elements = document.querySelectorAll(".card, .stats-card, .table-container, .page-title, .page-subtitle, .btn-primary, .btn-ghost");
    elements.forEach((el, i) => {
      el.style.transition = `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s`;
      el.style.opacity = "0";
      el.style.transform = "translateY(8px) scale(0.98)";
    });

    // After elements fade out, switch theme
    setTimeout(() => {
      setTheme((t) => (t === "dark" ? "light" : "dark"));

      // Fade elements back in with stagger
      setTimeout(() => {
        elements.forEach((el, i) => {
          el.style.transition = `opacity 0.4s ease ${i * 0.05}s, transform 0.4s ease ${i * 0.05}s`;
          el.style.opacity = "1";
          el.style.transform = "translateY(0) scale(1)";
        });

        // Clean up
        setTimeout(() => {
          elements.forEach((el) => {
            el.style.transition = "";
            el.style.opacity = "";
            el.style.transform = "";
          });
          setTransitioning(false);
        }, elements.length * 50 + 500);
      }, 50);
    }, elements.length * 40 + 200);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === "dark", transitioning }}>
      {/* Circular reveal overlay */}
      {transitioning && (
        <div
          ref={overlayRef}
          className="theme-transition-overlay"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            pointerEvents: "none",
            background: theme === "dark"
              ? "radial-gradient(circle at var(--theme-reveal-x, 50%) var(--theme-reveal-y, 50%), transparent 0%, rgba(0,0,0,0.15) 100%)"
              : "radial-gradient(circle at var(--theme-reveal-x, 50%) var(--theme-reveal-y, 50%), transparent 0%, rgba(255,255,255,0.15) 100%)",
            animation: "theme-reveal-pulse 0.6s ease-out",
          }}
        />
      )}
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
