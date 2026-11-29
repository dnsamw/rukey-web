import Link from 'next/link'

export type LegalSection = { heading: string; body: React.ReactNode }

type Props = { title: string; updated: string; intro?: React.ReactNode; sections: LegalSection[] }

/** Layout shared by the Privacy Policy and Terms of Service pages. */
export default function LegalPage({ title, updated, intro, sections }: Props) {
  return (
    <>
      <section className="bg-[var(--color-secondary)] py-20 relative overflow-hidden">
        <div className="absolute -bottom-1 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 60L1440 60L1440 0C1440 0 1080 60 720 60C360 60 0 0 0 0L0 60Z" fill="white" />
          </svg>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">{title}</h1>
          <p className="text-gray-300 text-sm">Last updated {updated}</p>
          <nav className="mt-6 flex justify-center gap-2 text-sm">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">Home</Link>
            <span className="text-gray-600">/</span>
            <span className="text-[var(--color-primary)]">{title}</span>
          </nav>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {intro ? <div className="text-gray-600 leading-relaxed">{intro}</div> : null}
          {sections.map(({ heading, body }) => (
            <div key={heading}>
              <h2 className="text-xl font-bold text-[var(--color-secondary)] mb-3">{heading}</h2>
              <div className="text-gray-600 leading-relaxed space-y-3">{body}</div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
