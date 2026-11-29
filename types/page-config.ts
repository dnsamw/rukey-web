export type SectionVisibilityMap = Record<string, boolean>

export type AboutMilestone = {
  year: string
  event: string
}

export type AboutTeamMember = {
  name: string
  role: string
  initials: string
  color: string
}

export type AboutPageConfig = {
  sections: SectionVisibilityMap
  hero: {
    eyebrow: string
    title: string
    description: string
  }
  story: {
    label: string
    title: string
    paragraph_1: string
    paragraph_2: string
    image_url: string
    years_trusted: string
    client_count: string
    badges: string[]
  }
  timeline: {
    label: string
    title: string
    items: AboutMilestone[]
  }
  team: {
    label: string
    title: string
    members: AboutTeamMember[]
  }
}

export type ContactOffice = {
  area: string
  address: string
  is_main: boolean
  is_visible: boolean
}

export type BusinessHour = {
  day: string
  hours: string
}

export type ContactPageConfig = {
  sections: SectionVisibilityMap
  hero: {
    eyebrow: string
    title: string
    description: string
  }
  contact: {
    label: string
    title: string
    subtitle: string
    service_options: string[]
  }
  map: {
    label: string
    title: string
    subtitle: string
  }
  offices: ContactOffice[]
  business_hours: BusinessHour[]
}

export type CareersPerk = {
  // Icon name from lib/utils/perkIcons (older perks may hold an emoji; it is mapped from the label)
  icon: string
  label: string
}

export type CareersPageConfig = {
  sections: SectionVisibilityMap
  hero: {
    eyebrow: string
    title: string
    description: string
  }
  perks: {
    label: string
    title: string
    items: CareersPerk[]
  }
  jobs: {
    label: string
    title: string
    show_open_roles: boolean
  }
  fallback: {
    title: string
    message: string
    button_label: string
    email: string
  }
}

export const defaultAboutPageConfig: AboutPageConfig = {
  sections: {
    hero: true,
    story: true,
    timeline: true,
    team: true,
    banner: true,
    get_quote: true,
  },
  hero: {
    eyebrow: 'Our Story',
    title: 'About Rukey',
    description:
      'Over a decade of delivering trusted, professional facility services across Victoria and beyond.',
  },
  story: {
    label: 'Who We Are',
    title: "Victoria's Cleaning Specialists Since 2012",
    paragraph_1:
      'Rukey Facility Services was founded in Melbourne in 2012 with a simple mission - to deliver cleaning services so reliable and thorough that our clients never have to think about it again.',
    paragraph_2:
      "From a small team of five, we've grown into one of Victoria's most trusted facility management companies - serving 500+ clients across offices, schools, hospitals, gyms and government buildings. Every member of our team is trained, vetted and shares our commitment to excellence.",
    image_url:
      'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=900&q=80',
    years_trusted: '12+',
    client_count: '500+',
    badges: [
      'ISO 9001 Certified',
      'Eco-Friendly Products',
      'Fully Insured',
      'Police Checked Staff',
    ],
  },
  timeline: {
    label: 'Our Journey',
    title: 'How We Got Here',
    items: [
      { year: '2012', event: 'Founded in Melbourne with a team of 5' },
      { year: '2015', event: 'Expanded into education and healthcare sectors' },
      { year: '2018', event: 'Opened regional offices across Victoria' },
      { year: '2021', event: 'Achieved ISO 9001 quality certification' },
      { year: '2024', event: '500+ active clients across Australia' },
    ],
  },
  team: {
    label: 'Meet the Team',
    title: 'The People Behind Rukey',
    members: [
      {
        name: 'Michael Chen',
        role: 'Founder & CEO',
        initials: 'MC',
        color: '#1E3A5F',
      },
      {
        name: 'Angela Torres',
        role: 'Operations Manager',
        initials: 'AT',
        color: '#F97316',
      },
      {
        name: 'James Patel',
        role: 'Head of Training',
        initials: 'JP',
        color: '#10B981',
      },
      {
        name: 'Rachel Kim',
        role: 'Client Relations',
        initials: 'RK',
        color: '#A855F7',
      },
    ],
  },
}

export const defaultContactPageConfig: ContactPageConfig = {
  sections: {
    hero: true,
    contact_form: true,
    business_hours: true,
    map: true,
    banner: true,
  },
  hero: {
    eyebrow: "We'd Love to Hear From You",
    title: 'Contact Us',
    description:
      'Have a question, want a quote, or just want to learn more? Our friendly team is here to help.',
  },
  contact: {
    label: 'Contact Us',
    title: 'Get In Touch',
    subtitle:
      'Have a question or ready to get started? Reach out and our friendly team will get back to you within one business day.',
    service_options: [
      'Office Cleaning',
      'School & Education',
      'Medical & Healthcare',
      'Gym & Fitness',
      'Council & Government',
      'Retail & Commercial',
      'Industrial',
      'Window Cleaning',
      'Other',
    ],
  },
  map: {
    label: 'Find Us',
    title: 'Our Main Office',
    subtitle:
      'Visit us or get in touch - our team is ready to help with your facility cleaning needs.',
  },
  offices: [
    {
      area: 'Braeside',
      address: '17 Citrus Street Braeside, VIC 3195',
      is_main: true,
      is_visible: true,
    },
  ],
  business_hours: [
    { day: 'Monday - Friday', hours: '7:00 AM - 6:00 PM' },
    { day: 'Saturday', hours: '8:00 AM - 4:00 PM' },
    { day: 'Sunday', hours: 'By Appointment' },
  ],
}

export const defaultCareersPageConfig: CareersPageConfig = {
  sections: {
    hero: true,
    perks: true,
    jobs: true,
    fallback: true,
    banner: true,
    get_quote: true,
  },
  hero: {
    eyebrow: 'Join Our Team',
    title: 'Careers at Rukey',
    description:
      "Join a locally owned Melbourne cleaning team. Steady work, a supportive crew and full training from day one.",
  },
  perks: {
    label: 'Why Work With Us',
    title: 'What We Offer Our Team',
    items: [
      { icon: 'Clock', label: 'Flexible Hours' },
      { icon: 'CalendarCheck', label: 'Stable Employment' },
      { icon: 'TrendingUp', label: 'Career Growth' },
      { icon: 'ShieldCheck', label: 'Full Insurance Cover' },
      { icon: 'Leaf', label: 'Eco-Friendly Workplace' },
      { icon: 'Users', label: 'Supportive Team' },
    ],
  },
  jobs: {
    label: 'Open Positions',
    title: 'Current Opportunities',
    show_open_roles: true,
  },
  fallback: {
    title: "Don't see a role that fits?",
    message:
      "If you're enthusiastic about working in our company, feel free to contact us.",
    button_label: 'Send Your Resume',
    email: 'careers@rukey.com.au',
  },
}

// ─── Why Choose Us ───────────────────────────────────────────────────────────

export type WhyChooseUsReason = {
  icon: string
  title: string
  description: string
}

export type WhyChooseUsConfig = {
  eyebrow: string
  title: string
  image_url: string
  reasons: WhyChooseUsReason[]
  testimonial: {
    quote: string
    author_name: string
    author_role: string
    author_initials: string
  }
}

export const defaultWhyChooseUsConfig: WhyChooseUsConfig = {
  eyebrow: 'Why Us',
  title: 'The Rukey Difference',
  image_url: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=900&q=80',
  reasons: [
    { icon: 'Clock', title: 'Flexible Scheduling', description: 'We work around your hours — early mornings, evenings, weekends and public holidays.' },
    { icon: 'Leaf', title: 'Eco-Friendly Products', description: 'We use environmentally responsible, non-toxic cleaning products safe for people and the planet.' },
    { icon: 'Users', title: 'Trained & Vetted Staff', description: 'All our cleaners are police-checked, fully trained, and covered by comprehensive insurance.' },
    { icon: 'Headphones', title: 'Dedicated Support', description: 'A dedicated account manager for every client — reachable whenever you need us.' },
    { icon: 'ClipboardCheck', title: 'Quality Audits', description: 'Regular on-site quality checks ensure our standards never slip, every single visit.' },
    { icon: 'Star', title: 'Tailored Programs', description: 'No cookie-cutter contracts — every cleaning program is built around your specific needs.' },
  ],
  testimonial: {
    quote: 'Rukey transformed our office — the team is reliable, thorough and an absolute pleasure to work with.',
    author_name: 'Sarah J.',
    author_role: 'Operations Manager, Melbourne',
    author_initials: 'SJ',
  },
}

// ─── Stats Bar ───────────────────────────────────────────────────────────────

export type StatItem = {
  id: string
  icon: string
  value: string
  label: string
  is_visible: boolean
}

export type StatsBarConfig = {
  is_enabled: boolean
  stats: StatItem[]
}

export const defaultStatsBarConfig: StatsBarConfig = {
  is_enabled: true,
  stats: [
    { id: 'clients', icon: 'Users', value: '500+', label: 'Happy Clients', is_visible: true },
    { id: 'experience', icon: 'Building2', value: '12+', label: 'Years Experience', is_visible: true },
    { id: 'satisfaction', icon: 'ThumbsUp', value: '98%', label: 'Satisfaction Rate', is_visible: true },
    { id: 'availability', icon: 'Clock', value: '24/7', label: 'Available Service', is_visible: true },
  ],
}

// ─── Get a Quote banner (shown at the bottom of most pages) ──────────────────

export type QuoteBannerConfig = {
  badge: string
  heading: string
  highlight: string // part of the heading shown in the accent colour; leave empty for none
  text: string
  button_label: string
}

export const defaultQuoteBannerConfig: QuoteBannerConfig = {
  badge: 'Free Site Walk-Through',
  heading: 'Same Cleaners. Fixed Price. No Lock-In.',
  highlight: 'Fixed Price.',
  text: "Book a free walk-through and get a fixed-price quote built around your hours and budget. If something's not right, you call the owner directly.",
  button_label: 'Get a Free Quote',
}

// ─── Vision, Mission & Values (home page) ────────────────────────────────────

export type VisionMissionValuesConfig = {
  is_enabled: boolean
  eyebrow: string
  title: string
  vision: string
  mission: string
  values: string
}

export const defaultVisionMissionValuesConfig: VisionMissionValuesConfig = {
  is_enabled: true,
  eyebrow: 'Who We Are',
  title: 'Driven by Purpose, Guided by Values',
  vision:
    "To be Australia's most trusted and recognised facility services provider — known for excellence, innovation, and our unwavering commitment to cleaner, healthier environments.",
  mission:
    "To deliver consistently outstanding cleaning solutions through well-trained staff, eco-friendly products, and personalised service programs that exceed our clients' expectations every time.",
  values:
    'Integrity, reliability, and care are at the heart of everything we do. We treat every facility as our own — with respect for people, property, and the environment.',
}
