import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { GalleryGrid } from "@/components/gallery/GalleryGrid"
import { USE_CASES, findUseCase } from "@/lib/gallery"

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const useCase = findUseCase(slug)
  if (!useCase) return {}
  return {
    title: `${useCase.title} — Paperlume`,
    description: useCase.blurb,
    openGraph: { title: `${useCase.title} — Paperlume`, description: useCase.blurb },
  }
}

/**
 * One SEO page per use case (Stage 9, Growth): the templates for the
 * job, what they do, and a straight link into the editor.
 */
export default async function MakerPage({ params }: Props) {
  const { slug } = await params
  const useCase = findUseCase(slug)
  if (!useCase) notFound()
  const others = USE_CASES.filter((u) => u.slug !== slug).slice(0, 6)

  return (
    <main className="min-h-dvh bg-bg">
      <div className="mx-auto grid max-w-[1100px] gap-8 px-4 py-10">
        <header className="grid gap-3">
          <Link href="/templates" className="text-[15px] font-[800] tracking-[-0.01em]">
            Paperlume templates
          </Link>
          <h1 className="text-[34px] font-[800] leading-[1.1] tracking-[-0.025em]">{useCase.title}</h1>
          <p className="max-w-[680px] text-[15.5px] leading-[1.6] text-fg-2">{useCase.blurb}</p>
          <p className="max-w-[680px] text-[14px] leading-[1.6] text-fg-3">
            Pick a template and it opens in the editor with sample words you can replace. Change colours, fonts and
            photos, then export print-ready PDF with bleed and crop marks, or PNG and SVG for the web. Free and
            unlimited, with no watermark and no account: everything runs in your browser.
          </p>
        </header>

        <GalleryGrid templateIds={useCase.templateIds} />

        <section className="grid gap-3">
          <h2 className="text-[19px] font-[780] tracking-[-0.02em]">More to make</h2>
          <nav className="flex flex-wrap gap-2" aria-label="More use cases">
            {others.map((u) => (
              <Link
                key={u.slug}
                href={`/maker/${u.slug}`}
                className="press rounded-full border border-hair bg-card px-3.5 py-1.5 text-[13px] font-[650] hover:border-hair-2"
              >
                {u.title}
              </Link>
            ))}
            <Link
              href="/templates"
              className="press rounded-full border border-hair bg-card px-3.5 py-1.5 text-[13px] font-[650] hover:border-hair-2"
            >
              All templates
            </Link>
          </nav>
        </section>

        <footer className="border-t border-hair pt-6 text-[13px] text-fg-3">
          Made with Paperlume. <Link href="/" className="font-[650] text-fg-2 hover:text-fg">Open the editor</Link> —
          free, in your browser.
        </footer>
      </div>
    </main>
  )
}
