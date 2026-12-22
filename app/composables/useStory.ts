import type { LivePreviewOptions, StoryblokStoryQuery } from '@storyblok/vue'
import type { Story } from '#storyblok-schema'

type UseAsyncDataOptions = Omit<Parameters<typeof useAsyncStoryblok>[1], 'api' | 'bridge'>

// Route paths are percent-encoded, and the Storyblok client encodes the slug again.
const decodeSlug = (slug: string) => {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

export async function useStory<T extends Story = Story>(
  slug: string = '',
  api: StoryblokStoryQuery = {},
  bridge: LivePreviewOptions = {},
  options: UseAsyncDataOptions = {},
) {
  const runtimeConfig = useRuntimeConfig()
  const route = useRoute()

  const isDraft = runtimeConfig.public.STORYBLOK_VERSION !== 'published'
  // const cv = useState('storyblok-cv', () => Date.now())

  const { story, error } = await useAsyncStoryblok(decodeSlug(storyblokSlug(slug)).replace(/^\/+/, ''), {
    api: {
      version: isDraft ? 'draft' : 'published',
      // cv: isDraft ? cv.value : undefined,
      from_release: typeof route.query?._storyblok_release === 'string' ? route.query?._storyblok_release : undefined,
      ...api,
    },
    bridge: {
      resolveLinks: 'url',
      preventClicks: true,
      ...bridge,
    },
    transform: (input) => {
      return input
    },
    deep: true,
    ...options,
  })

  if (error.value) {
    throw createError({
      statusCode: error.value.statusCode || 404,
      statusMessage: `Page not found${slug ? ` for: ${slug}` : ''}`,
      fatal: true,
      cause: error.value,
    })
  }

  return story as unknown as ComputedRef<T>
}
