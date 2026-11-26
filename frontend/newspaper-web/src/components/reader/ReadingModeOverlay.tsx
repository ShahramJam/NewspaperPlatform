"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FullArticleDto } from "@/lib/types";

interface ReadingModeOverlayProps {
  article: FullArticleDto;
  isModal?: boolean;
}

type Theme = "paper" | "sepia" | "dark";

export function ReadingModeOverlay({ article, isModal = true }: ReadingModeOverlayProps) {
  const router = useRouter();
  const [fontSize, setFontSize] = useState<"text-lg" | "text-xl" | "text-2xl">("text-xl");
  const [theme, setTheme] = useState<Theme>("paper");

  const handleClose = () => {
    if (isModal) {
      router.back();
    } else {
      router.push("/");
    }
  };

  // Close on Escape key & lock background scroll while reading
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, []);

  const themeClasses: Record<Theme, string> = {
    paper: "bg-[#fcfbf9] text-stone-900 border-stone-300",
    sepia: "bg-[#f4ecd8] text-[#3b2f2f] border-[#d8ccb2]",
    dark: "bg-stone-950 text-stone-100 border-stone-800",
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex justify-center overflow-y-auto p-0 sm:p-6 md:p-10"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Reader Window */}
      <div
        className={`relative w-full max-w-3xl min-h-screen sm:min-h-0 sm:rounded-lg shadow-2xl border transition-colors ${themeClasses[theme]}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Google-Style Reading Mode Toolbar */}
        <div
          className={`sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b backdrop-blur-md ${themeClasses[theme]}`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-75">
            <span>Reading Mode</span>
            <span>·</span>
            <span>{article.section}</span>
          </div>

          {/* Typography & Theme Controls */}
          <div className="flex items-center gap-3">
            {/* Font Size Toggle */}
            <div className="flex items-center border rounded overflow-hidden text-xs font-bold">
              <button
                onClick={() => setFontSize("text-lg")}
                className={`px-2.5 py-1 ${fontSize === "text-lg" ? "bg-stone-500/20" : ""}`}
                title="Small text"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize("text-xl")}
                className={`px-2.5 py-1 ${fontSize === "text-xl" ? "bg-stone-500/20" : ""}`}
                title="Medium text"
              >
                A
              </button>
              <button
                onClick={() => setFontSize("text-2xl")}
                className={`px-2.5 py-1 ${fontSize === "text-2xl" ? "bg-stone-500/20" : ""}`}
                title="Large text"
              >
                A+
              </button>
            </div>

            {/* Theme Switcher */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setTheme("paper")}
                className="w-5 h-5 rounded-full bg-[#fcfbf9] border border-stone-400"
                title="Paper White"
              />
              <button
                onClick={() => setTheme("sepia")}
                className="w-5 h-5 rounded-full bg-[#f4ecd8] border border-stone-400"
                title="Warm Sepia"
              />
              <button
                onClick={() => setTheme("dark")}
                className="w-5 h-5 rounded-full bg-stone-900 border border-stone-500"
                title="Night Mode"
              />
            </div>

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="ml-2 px-3 py-1 rounded text-sm font-bold border hover:bg-stone-500/15 transition-colors"
            >
              ✕ Close
            </button>
          </div>
        </div>

        {/* Clean Reader Content */}
        <div className="px-6 sm:px-14 py-10">
          <h1 className="font-serif text-3xl sm:text-5xl font-black leading-tight mb-4">
            {article.headline}
          </h1>

          {article.subheadline && (
            <p className="font-serif italic text-xl opacity-80 mb-6 leading-snug">
              {article.subheadline}
            </p>
          )}

          <div className="flex items-center justify-between text-xs uppercase tracking-widest opacity-70 border-y py-3 mb-8">
            <span>By {article.byline}</span>
            <span>{article.estimatedReadMinutes} Min Read</span>
          </div>

          {article.heroImageUrl && (
            <figure className="mb-8">
              <img
                src={article.heroImageUrl}
                alt={article.headline}
                className="w-full max-h-96 object-cover rounded-xs"
              />
              {article.heroImageCaption && (
                <figcaption className="text-xs opacity-70 mt-2 italic">
                  {article.heroImageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div
            className={`font-serif ${fontSize} leading-relaxed space-y-6 prose max-w-none dark:prose-invert`}
            dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
          />

          <div className="mt-14 pt-6 border-t text-center">
            <button
              onClick={handleClose}
              className="px-6 py-2.5 border-2 border-current font-bold uppercase tracking-widest text-xs hover:opacity-75"
            >
              ← Return to Newspaper Edition
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
