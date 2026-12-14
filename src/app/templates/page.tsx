import type { Metadata } from "next"
import Link from "next/link"
import { GalleryGrid } from "@/components/gallery/GalleryGrid"
import { USE_CASES } from "@/lib/gallery"
import { TEMPLATES } from "@/templates/registry"

export const metadata: Metadata = {
  title: "Free design templates — Paperlume",
  description:
    "Flyers, posts, stories, menus, cards and banners that look designed. Pick a template, edit every word, export print-ready. Free, unlimited, no watermark.",
}

/**
 * The public gallery (Stage 9, Growth): every template, grouped by
 * what people come to make, each one a link into the editor.
 */
export default function TemplatesPage() {
  return (
    <main className="min-h-dvh bg-bg">
      <div className="mx-auto grid max-w-[1100px] gap-10 px-4 py-10">
        <header className="grid gap-3">
          <Link href="/" className="text-[15px] font-[800] tracking-[-0.01em]">
            Paperlume
          </Link>
          <h1 className="text-[34px] font-[800] leading-[1.1] tracking-[-0.025em]">
            Free templates that look designed
          </h1>
          <p className="max-w-[680px] text-[15.5px] leading-[1.6] text-fg-2">
            {TEMPLATES.length} layouts for flyers, posts, stories, menus, cards and banners. Pick one, click any text
            to make it yours, and export print-ready PDF, PNG or SVG. Everything runs in your browser: unlimited
            designs, no watermark, no account.
          </p>
          <nav className="flex flex-wrap gap-2" aria-label="Use cases">
            {USE_CASES.map((u) => (
              <Link
                key={u.slug}
                href={`/maker/${u.slug}`}
                className="press rounded-full border border-hair bg-card px-3.5 py-1.5 text-[13px] font-[650] hover:border-hair-2"
              >
                {u.title.replace(/^Free /, "").replace(/ maker$/, "")}
              </Link>
            ))}
          </nav>
        </header>

        {USE_CASES.map((u) => (
          <section key={u.slug} className="grid gap-4">
            <div>
              <h2 className="text-[21px] font-[780] tracking-[-0.02em]">
                <Link href={`/maker/${u.slug}`} className="hover:underline">
                  {u.heading}
                </Link>
              </h2>
              <p className="mt-1 max-w-[680px] text-[14px] leading-[1.55] text-fg-3">{u.blurb}</p>
            </div>
            <GalleryGrid templateIds={u.templateIds} />
          </section>
        ))}

        <footer className="border-t border-hair pt-6 text-[13px] text-fg-3">
          Made with Paperlume. <Link href="/" className="font-[650] text-fg-2 hover:text-fg">Open the editor</Link> —
          free, in your browser.
        </footer>
      </div>
    </main>
  )
}
