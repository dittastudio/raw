import type { SitemapUrlInput } from '#sitemap/types'
import { createApiClient } from '@storyblok/api-client'

export default defineSitemapEventHandler(async () => {
  const config = useRuntimeConfig().public

  const storyblokClient = createApiClient({
    accessToken: config.STORYBLOK_TOKEN,
    region: 'eu',
  })

  try {
    const pages: SitemapUrlInput[] = []

    const stories = await collectStoryblokItems((cv) =>
      storyblokClient.stories.iterate({
        query: {
          version: 'published',
          cv,
          per_page: 100,
          excluding_slugs: 'settings,posts*,people*',
          excluding_fields: 'blocks,hero,seo_title,category,author,seo_description,seo_image',
        },
      }),
    )

    for (const story of stories) {
      pages.push({
        loc: story.slug === 'home' ? '/' : `/${story.full_slug}`,
        lastmod: story.updated_at ?? undefined,
        _sitemap: 'pages',
      })
    }

    return pages
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      statusMessage: `Failed to fetch sitemap data: ${error.message}`,
      fatal: true,
    })
  }
})
