export const PRODUCT_CATEGORIES = ['screen', 'interviews', 'chakra', 'engage', 'skillup'] as const
export const PLATFORM_CATEGORIES = ['library', 'settings'] as const
export const RELEASE_NOTES_SUBCATEGORY = 'release-notes'

export const PRODUCT_META: Record<string, { label: string; description: string }> = {
  screen:     { label: 'Screen',    description: 'Save time and accelerate your hiring' },
  interviews: { label: 'Interview', description: 'Conduct stellar technical interviews' },
  engage:     { label: 'Engage',    description: 'Promote your tech brand' },
  skillup:    { label: 'SkillUp',   description: 'Mobilize your tech talent' },
  chakra:     { label: 'Chakra',    description: 'Pre-screen with AI interviews' },
}

export function getSidebarArticles(articles: import('@/types/notion').ArticleMetadata[], context: {
  categorySlug?: string
  subcategorySlug?: string
  section?: 'platform' | 'release-notes'
}): import('@/types/notion').ArticleMetadata[] {
  if (context.section === 'platform') {
    return articles.filter(a => PLATFORM_CATEGORIES.includes(a.categorySlug as typeof PLATFORM_CATEGORIES[number]))
  }
  if (context.section === 'release-notes') {
    return articles.filter(a => a.categorySlug === 'general-help' && a.subcategorySlug === RELEASE_NOTES_SUBCATEGORY)
  }
  const slug = context.categorySlug
  if (!slug) return articles
  if ((PRODUCT_CATEGORIES as readonly string[]).includes(slug)) {
    return articles.filter(a => a.categorySlug === slug)
  }
  if ((PLATFORM_CATEGORIES as readonly string[]).includes(slug)) {
    return articles.filter(a => (PLATFORM_CATEGORIES as readonly string[]).includes(a.categorySlug))
  }
  if (slug === 'integrations') {
    return articles.filter(a => a.categorySlug === 'integrations')
  }
  if (slug === 'general-help') {
    // If viewing a release-notes article, scope sidebar to release notes
    if (context.subcategorySlug === RELEASE_NOTES_SUBCATEGORY) {
      return articles.filter(a => a.categorySlug === 'general-help' && a.subcategorySlug === RELEASE_NOTES_SUBCATEGORY)
    }
    // Otherwise show general help minus release notes
    return articles.filter(a => a.categorySlug === 'general-help' && a.subcategorySlug !== RELEASE_NOTES_SUBCATEGORY)
  }
  return articles.filter(a => a.categorySlug === slug)
}
