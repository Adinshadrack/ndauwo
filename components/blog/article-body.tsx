"use client";

import type { MouseEvent } from "react";

import { useRouter } from "@/i18n/navigation";

interface ArticleBodyProps {
  /** Sanitised HTML straight from the CMS. */
  html: string;
  className?: string;
}

/**
 * The article body, rendered from stored CMS markup.
 *
 * Bodies arrive as HTML, so an internal link inside one is a bare `<a href="/tours/…">`.
 * A bare anchor inside `dangerouslySetInnerHTML` escapes the router: the browser
 * makes a full document request, throws away the cached shell and resets scroll,
 * which is the one place on the site where a link feels slower than the rest.
 * Intercepting the click here makes those links behave like every other internal
 * link, while leaving anything the browser should own — external URLs, modified
 * clicks (new tab, download), explicit targets — completely alone.
 */
export function ArticleBody({ html, className }: ArticleBodyProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = (event.target as HTMLElement).closest("a");
    if (!anchor) return;

    const href = anchor.getAttribute("href");

    // "//example.com" is protocol-relative, so it has to be excluded explicitly.
    if (!href || !href.startsWith("/") || href.startsWith("//")) return;
    if (anchor.target && anchor.target !== "_self") return;
    if (anchor.hasAttribute("download")) return;

    event.preventDefault();
    router.push(href);
  }

  return (
    <div
      className={className}
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
