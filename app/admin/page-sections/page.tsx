'use client'

import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import AdminShell from '@/components/admin/layout/AdminShell'
import PageHeader from '@/components/admin/ui/PageHeader'
import Toast from '@/components/admin/ui/Toast'
import {
  defaultQuoteBannerConfig,
  defaultVisionMissionValuesConfig,
  type QuoteBannerConfig,
  type VisionMissionValuesConfig,
} from '@/types/page-config'

// Sections that were fixed in the code before: the "Get a Free Quote" banner at the bottom of
// most pages, and Vision / Mission / Values on the home page. Each is one site_settings row.

const inputClass =
  'w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all'
const labelClass = 'block text-xs font-semibold text-[var(--color-secondary)] mb-1.5'
const sectionClass = 'bg-white rounded-2xl border border-gray-100 shadow-sm p-6'

export default function PageSectionsAdminPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState<QuoteBannerConfig>(defaultQuoteBannerConfig)
  const [vmv, setVmv] = useState<VisionMissionValuesConfig>(defaultVisionMissionValuesConfig)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supabase
          .from('site_settings')
          .select('key, value')
          .in('key', ['quote_banner', 'vision_mission_values'])
        for (const row of data ?? []) {
          if (row.key === 'quote_banner') setBanner({ ...defaultQuoteBannerConfig, ...row.value })
          if (row.key === 'vision_mission_values') setVmv({ ...defaultVisionMissionValuesConfig, ...row.value })
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [supabase])

  const saveKey = async (key: string, value: object) => {
    const { data, error } = await supabase
      .from('site_settings')
      .update({ value, updated_at: new Date().toISOString() })
      .eq('key', key)
      .select('id')
    if (error) return error
    if (data && data.length) return null
    const { error: insertError } = await supabase.from('site_settings').insert({ key, value })
    return insertError
  }

  const handleSave = async () => {
    setSaving(true)
    const errors = await Promise.all([saveKey('quote_banner', banner), saveKey('vision_mission_values', vmv)])
    if (errors.every((e) => !e)) {
      await fetch('/api/revalidate', { method: 'POST' })
      setToast({ message: 'Page sections saved!', type: 'success' })
    } else {
      setToast({ message: 'Failed to save. Please try again.', type: 'error' })
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <AdminShell>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-[var(--color-primary)] rounded-full animate-spin" />
        </div>
      </AdminShell>
    )
  }

  const highlightMissing = banner.highlight.trim() !== '' && !banner.heading.includes(banner.highlight)

  return (
    <AdminShell>
      <div className="max-w-5xl mx-auto space-y-6">
        <PageHeader
          title="Page Sections"
          subtitle="Edit the Get a Free Quote banner and the Vision, Mission & Values section."
          action={
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[var(--color-primary)] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[var(--color-primary-dark)] transition-colors shadow-md disabled:opacity-60"
            >
              <Save size={15} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          }
        />

        {/* Quote banner */}
        <div className={sectionClass}>
          <h2 className="font-bold text-[var(--color-secondary)] mb-1">Get a Free Quote banner</h2>
          <p className="text-xs text-gray-400 mb-5">
            The dark banner near the bottom of the home, about, services, service and careers pages.
            The phone button uses the number in Site Settings.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Badge</label>
              <input
                className={inputClass}
                value={banner.badge}
                onChange={(e) => setBanner((p) => ({ ...p, badge: e.target.value }))}
                placeholder="Free Site Walk-Through"
              />
            </div>
            <div>
              <label className={labelClass}>Button label</label>
              <input
                className={inputClass}
                value={banner.button_label}
                onChange={(e) => setBanner((p) => ({ ...p, button_label: e.target.value }))}
                placeholder="Get a Free Quote"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Heading</label>
              <input
                className={inputClass}
                value={banner.heading}
                onChange={(e) => setBanner((p) => ({ ...p, heading: e.target.value }))}
                placeholder="Same Cleaners. Fixed Price. No Lock-In."
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Words to highlight in colour (optional)</label>
              <input
                className={inputClass}
                value={banner.highlight}
                onChange={(e) => setBanner((p) => ({ ...p, highlight: e.target.value }))}
                placeholder="Fixed Price."
              />
              {highlightMissing ? (
                <p className="text-xs text-amber-600 mt-1">These words are not in the heading, so nothing is highlighted.</p>
              ) : null}
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Text</label>
              <textarea
                rows={3}
                className={`${inputClass} resize-none`}
                value={banner.text}
                onChange={(e) => setBanner((p) => ({ ...p, text: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Vision, Mission & Values */}
        <div className={sectionClass}>
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-bold text-[var(--color-secondary)]">Vision, Mission &amp; Values (home page)</h2>
            <label className="inline-flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={vmv.is_enabled}
                onChange={(e) => setVmv((p) => ({ ...p, is_enabled: e.target.checked }))}
              />
              Show on home page
            </label>
          </div>
          <p className="text-xs text-gray-400 mb-5">Leave a card&apos;s text empty to hide that card.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Eyebrow label</label>
              <input
                className={inputClass}
                value={vmv.eyebrow}
                onChange={(e) => setVmv((p) => ({ ...p, eyebrow: e.target.value }))}
              />
            </div>
            <div>
              <label className={labelClass}>Title</label>
              <input
                className={inputClass}
                value={vmv.title}
                onChange={(e) => setVmv((p) => ({ ...p, title: e.target.value }))}
              />
            </div>
            {(['vision', 'mission', 'values'] as const).map((key) => (
              <div key={key} className="sm:col-span-2">
                <label className={labelClass}>Our {key.charAt(0).toUpperCase() + key.slice(1)}</label>
                <textarea
                  rows={3}
                  className={`${inputClass} resize-none`}
                  value={vmv[key]}
                  onChange={(e) => setVmv((p) => ({ ...p, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {toast ? <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null}
    </AdminShell>
  )
}
