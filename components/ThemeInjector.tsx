import type { SiteSettingsData } from '@/lib/data/fetchers'
import { isHexColour } from '@/lib/security/validate'

type Props = {
  theme: SiteSettingsData['theme']
}

// Brand colours, used when a stored value is missing or not a plain hex colour.
const FALLBACK: SiteSettingsData['theme'] = {
  primary: '#00ABC2',
  primary_dark: '#00B9D1',
  secondary: '#0C1E27',
  secondary_dark: '#081419',
}

/**
 * Writes the theme colours as CSS variables. The values come from the database and are
 * placed in a raw <style> tag, so each one must be a hex colour: any other text could
 * close the tag and inject markup into every page.
 */
export default function ThemeInjector({ theme }: Props) {
  const colour = (key: keyof Props['theme']) =>
    isHexColour(theme?.[key]) ? theme[key] : FALLBACK[key]

  const css = `
    :root {
      --color-primary:        ${colour('primary')};
      --color-primary-dark:   ${colour('primary_dark')};
      --color-secondary:      ${colour('secondary')};
      --color-secondary-dark: ${colour('secondary_dark')};
    }
  `.trim()

  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
