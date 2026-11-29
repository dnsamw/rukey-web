export type ServiceFaq = {
  question: string
  answer: string
}

export type Service = {
  id: string
  name: string
  slug: string
  short_description: string
  full_description: string
  benefits: string[]
  includes: string[]
  faqs: ServiceFaq[]
  image_url: string
  icon_name: string
  order: number
  is_active: boolean
}
