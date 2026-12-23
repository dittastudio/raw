import { createApiClient, StoryblokVue } from '@storyblok/vue'

// The module would create a new client for every page it renders, each with its own
// rate limiter and cache, so a full prerender goes over Storyblok's request limit (429).
// Sharing one client keeps the whole build within it.
const createClient = (accessToken: string) =>
  createApiClient({
    accessToken,
    region: 'eu',
    inlineRelations: true,
    inlineLinks: true,
  })

let client: ReturnType<typeof createClient> | undefined

export default defineNuxtPlugin(({ vueApp }) => {
  client ??= createClient(useRuntimeConfig().public.STORYBLOK_TOKEN)

  vueApp.use(StoryblokVue, { client })
})
