<script lang="ts" setup>
import type { StoryOf } from '#storyblok-schema'
import { VueLenis } from 'lenis/vue'

const story = await useStory<StoryOf<'settings'>>('/settings')
const route = useRoute()
const cookiesDialog = useTemplateRef('cookiesDialog')
const appStore = useAppStore()
const { initialize } = useGtag()

const decide = (decision: 'accept' | 'decline') => {
  if (decision === 'accept') {
    appStore.setAcceptedCookies(true)
    initialize()
  } else {
    appStore.setAcceptedCookies(false)
  }

  cookiesDialog.value?.close()
}

// Returning visitors who already accepted don't see the dialog, so start gtag for them here.
onMounted(() => {
  if (appStore.cookieConsent === 'accepted' && !storyblokEditor(route.query)) {
    initialize()
  }
})

const globalClasses = computed(() => ({
  'is-storyblok-editor': storyblokEditor(route.query),
}))

useHead({
  htmlAttrs: {
    class: globalClasses,
  },
})

useSeoMeta({
  titleTemplate: (title) => (title ? `${title} - RAW` : 'RAW'),
  robots: 'index, follow',
})

watch(
  () => route.fullPath,
  async () => {
    await wait(500)
    appStore.setHeaderMenu(false)
  },
)
</script>

<template>
  <VueLenis
    root
    :options="{
      lerp: 0.5,
    }"
  >
    <AppHeader :navigation="story.content.navigation" />

    <NuxtPage />

    <AppStatement
      v-if="story.content?.statement"
      :statement="story.content.statement"
      :media="story.content.statement_media?.[0]"
      :title="story.content.cta_title"
      :link="story.content.cta_link"
    />

    <AppFooter
      :text="story.content.newsletter_text"
      :subtext="story.content.newsletter_subtext"
      :links="story.content.links"
      :email="story.content.company_email"
      :telephone="story.content.company_telephone"
      :address="story.content.company_address"
      :logos="story.content.logos"
    />

    <ClientOnly>
      <UiCookies
        v-if="!storyblokEditor(route.query)"
        ref="cookiesDialog"
        :immediate="!appStore.hasDecidedCookies"
      >
        <div class="flex flex-col gap-5 items-start">
          <h6 class="type-h4 text-pretty">Cookies</h6>

          <p class="type-p">
            We use cookies to personalise content and ads. You consent to our cookies if you continue to use our
            website. Read our
            <NuxtLink
              to="/privacy-policy"
              class="text-link"
            >
              Privacy Policy
            </NuxtLink>
          </p>

          <div class="flex gap-5 w-full">
            <button
              type="button"
              @click="decide('accept')"
            >
              <UiButton
                theme="dark"
                type="outline"
                class="w-full p-0 m-0"
              >
                Accept
              </UiButton>
            </button>
          </div>
        </div>
      </UiCookies>
    </ClientOnly>

    <DevOnly>
      <DevGuide />
    </DevOnly>
  </VueLenis>
</template>
