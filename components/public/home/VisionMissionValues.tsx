import { Eye, Target, Heart } from 'lucide-react'
import type { VisionMissionValuesConfig } from '@/types/page-config'

// Text is edited in admin → Page Sections.
type Props = { config: VisionMissionValuesConfig }

const cards = [
  { key: 'vision', icon: Eye, title: 'Our Vision', color: 'bg-blue-50', iconBg: 'bg-[var(--color-secondary)]' },
  { key: 'mission', icon: Target, title: 'Our Mission', color: 'bg-orange-50', iconBg: 'bg-[var(--color-primary)]' },
  { key: 'values', icon: Heart, title: 'Our Values', color: 'bg-green-50', iconBg: 'bg-emerald-500' },
] as const

export default function VisionMissionValues({ config }: Props) {
  if (!config.is_enabled) return null
  const items = cards
    .map((card) => ({ ...card, description: config[card.key] }))
    .filter((item) => item.description.trim() !== '')

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block text-[var(--color-primary)] font-semibold text-sm uppercase tracking-widest mb-2">
            {config.eyebrow}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-secondary)]">
            {config.title}
          </h2>
          <div className="mt-4 h-1 w-16 bg-[var(--color-primary)] rounded-full mx-auto" />
        </div>

        <div className={`grid grid-cols-1 gap-8 ${items.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          {items.map(({ icon: Icon, title, color, iconBg, description }) => (
            <div
              key={title}
              className={`${color} rounded-2xl p-8 flex flex-col items-start group hover:shadow-lg transition-shadow duration-300`}
            >
              {/* Icon */}
              <div className={`${iconBg} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={26} className="text-white" />
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-[var(--color-secondary)] mb-4">{title}</h3>

              {/* Divider */}
              <div className="w-10 h-1 bg-[var(--color-primary)] rounded-full mb-4" />

              {/* Description */}
              <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
