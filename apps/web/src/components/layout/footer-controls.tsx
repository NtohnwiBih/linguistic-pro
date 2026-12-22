"use client";

import { useEffect, useState } from "react";
import { Sun, Moon, Monitor, Globe, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Theme = "light" | "dark" | "system";
const themes = [{ v: "light", I: Sun, l: "Light" }, { v: "system", I: Monitor, l: "System" }, { v: "dark", I: Moon, l: "Dark" }] as const;
const languages = [{ v: "en", l: "English" }, { v: "fr", l: "Français" }, { v: "es", l: "Español" }, { v: "de", l: "Deutsch" }];

function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function FooterControls() {
  const [theme, setTheme] = useState<Theme>("system");
  const [lang, setLang] = useState("en");

  useEffect(() => {
    setTheme((localStorage.getItem("theme") as Theme) || "system");
    setLang(localStorage.getItem("lang") || "en");
  }, []);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);

  const changeLang = (value: string) => {
    setLang(value);
    localStorage.setItem("lang", value);
    document.documentElement.lang = value;
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Language"
          className="group flex h-9 items-center gap-2 rounded-full border border-footer-foreground/20 px-3 text-sm transition hover:border-footer-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Globe className="h-4 w-4 opacity-70" />
          {languages.find((l) => l.v === lang)?.l}
          <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform group-data-[state=open]:rotate-180" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={8} className="min-w-40 rounded-xl p-1.5 shadow-soft">
          <DropdownMenuRadioGroup value={lang} onValueChange={changeLang}>
            {languages.map((l) => (
              <DropdownMenuRadioItem key={l.v} value={l.v} className="cursor-pointer rounded-lg py-2">
                {l.l}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <div role="radiogroup" aria-label="Theme" className="flex rounded-full border border-footer-foreground/20 p-1">
        {themes.map(({ v, I, l }) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={theme === v}
            aria-label={l}
            title={l}
            onClick={() => { setTheme(v); localStorage.setItem("theme", v); }}
            className={`grid h-7 w-7 place-items-center rounded-full transition ${theme === v ? "bg-footer-foreground text-footer" : "opacity-60 hover:opacity-100"}`}
          >
            <I className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}