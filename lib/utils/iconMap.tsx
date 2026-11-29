import {
  Building2, GraduationCap, Heart, Dumbbell,
  Landmark, ShoppingBag, Factory, Wind,
  HeartHandshake, Building, Sparkles,
  type LucideIcon,
} from 'lucide-react'

const iconMap: Record<string, LucideIcon> = {
  Building2,
  GraduationCap,
  Heart,
  Dumbbell,
  Landmark,
  ShoppingBag,
  Factory,
  Wind,
  HeartHandshake,
  Building,
  Sparkles,
}

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Building2
}