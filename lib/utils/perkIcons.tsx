import {
  Briefcase,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  GraduationCap,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

// Icons offered for careers perks (admin → Careers Page). Perks store the icon name.
export const PERK_ICONS: Record<string, LucideIcon> = {
  Clock,
  Users,
  CalendarCheck,
  Briefcase,
  GraduationCap,
  TrendingUp,
  ShieldCheck,
  Wallet,
  Leaf,
  HeartHandshake,
  Car,
  Sparkles,
  CheckCircle2,
}

export const PERK_ICON_NAMES = Object.keys(PERK_ICONS)

// Older perks stored an emoji. Pick an icon from the label instead, so they still look right.
const LABEL_HINTS: [RegExp, string][] = [
  [/hour|flexib|roster|shift/i, 'Clock'],
  [/team|support|friendly|people/i, 'Users'],
  [/ongoing|stable|steady|secure|permanent|employment/i, 'CalendarCheck'],
  [/train|learn|induction|skill/i, 'GraduationCap'],
  [/growth|career|progress|promot/i, 'TrendingUp'],
  [/insur|safe|safety|protect/i, 'ShieldCheck'],
  [/pay|wage|salary|rate/i, 'Wallet'],
  [/eco|green|environment/i, 'Leaf'],
  [/car|travel|vehicle/i, 'Car'],
]

export function perkIconName(icon: string, label: string): string {
  if (PERK_ICONS[icon]) return icon
  return LABEL_HINTS.find(([pattern]) => pattern.test(label))?.[1] ?? 'CheckCircle2'
}

export function getPerkIcon(icon: string, label: string): LucideIcon {
  return PERK_ICONS[perkIconName(icon, label)]
}
