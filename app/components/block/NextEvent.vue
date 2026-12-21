<script lang="ts" setup>
import type { Block, StoryOf } from '#storyblok-schema'
import type { Themes } from '@/types/app'

interface Props {
  block: Block<'block_next_event'>
}

const { block } = defineProps<Props>()
const storyblokClient = useStoryblokClient()

interface EventPost {
  uuid: string
  name: string
  full_slug: string
  preview_image: Block<'post'>['preview_image'] | Block<'post'>['hero'] | Block<'event'>['preview_image']
  preview_text: Block<'post'>['preview_text'] | Block<'event'>['preview_text']
  eventDatetime: Block<'post'>['event_datetime'] | Block<'event'>['event_datetime']
  jaaPartnership: Block<'post'>['jaa_partnership'] | Block<'event'>['jaa_partnership']
}

const { data: event } = await useAsyncData(
  () => `next-event`,
  async () => {
    const today = new Date().toISOString().split('T')[0] // Format: YYYY-MM-DD

    const { data } = await storyblokClient.stories.list({
      query: {
        page: 1,
        per_page: 1,
        sort_by: 'content.event_datetime:asc',
        version: 'published',
        excluding_fields: 'blocks,seo_title,seo_description,seo_image',
        filter_query: {
          __or: [{ component: { in: 'event' } }, { category: { in: 'events' } }],
          event_datetime: {
            gt_date: `${today} 00:01`, // Only events after today
          },
        },
      },
      throwOnError: true,
    })

    return data.stories as StoryOf<'post' | 'event'>[]
  },
  {
    transform: (payload: StoryOf<'post' | 'event'>[]): EventPost | undefined => {
      const events = payload.map((post) => ({
        uuid: post.uuid,
        name: post.name,
        full_slug: post.full_slug,
        preview_image: post.content.preview_image?.filename ? post.content.preview_image : undefined,
        preview_text: post.content.preview_text,
        eventDatetime: post.content.event_datetime,
        jaaPartnership: post.content.jaa_partnership,
      }))

      return events.length ? events[0] : undefined
    },
  },
)
</script>

<template>
  <div
    v-editable="block"
    class="wrapper-max grid grid-cols-(--app-grid) gap-x-(--app-inner-gutter) gap-y-10 md:gap-y-20"
  >
    <div class="col-span-full md:col-start-1 md:col-span-3">
      <p class="type-h5">Coming up</p>
    </div>

    <div class="col-span-full md:col-start-4 md:col-span-9">
      <div class="w-full flex flex-col gap-6">
        <EffectTextReveal :delay="500">
          <p class="type-h2">
            <span class="is-outlined block">Next event</span>

            <time
              v-if="event?.eventDatetime"
              :datetime="event.eventDatetime"
            >
              {{ formatDateDMY(event.eventDatetime) }}
            </time>
          </p>
        </EffectTextReveal>

        <EffectTextReveal :delay="1000">
          <h2 class="type-h4 max-w-[30em] text-balance">
            {{ event?.name ? event.name : `There are no upcoming events at this time. Please check back soon.` }}
          </h2>
        </EffectTextReveal>
      </div>
    </div>

    <div
      v-if="event?.preview_image"
      class="col-start-1 col-span-full md:col-span-7 max-md:order-1 flex flex-col gap-6 md:gap-10"
    >
      <NuxtImg
        v-if="event.preview_image.filename && storyblokAssetType(event.preview_image.filename) === 'image'"
        class="block w-full h-auto"
        :src="event.preview_image.filename"
        :alt="event.preview_image.alt || event.name || event.preview_text || ''"
        :width="storyblokImageDimensions(event.preview_image.filename).width"
        :height="storyblokImageDimensions(event.preview_image.filename).height"
        sizes="
          xs:100vw
          sm:100vw
          md:66vw
          lg:66vw
          xl:800px
        "
        loading="lazy"
      />

      <UiPartnershipButton
        v-if="event.jaaPartnership"
        :theme="(block.theme as Themes) ?? 'light'"
      />
    </div>

    <div
      v-if="event"
      class="flex flex-col gap-6 md:gap-10 col-start-2 sm:col-start-5 md:col-start-9 col-span-full"
    >
      <p
        v-if="event.preview_text"
        class="type-p text-pretty max-w-[24em] whitespace-pre-wrap"
      >
        {{ event.preview_text }}
      </p>

      <NuxtLink :to="`/${event.full_slug}`">
        <UiButton> Book tickets </UiButton>
      </NuxtLink>
    </div>
  </div>
</template>
