<script lang="ts" setup>
import type { Block, Relation } from '#storyblok-schema'

interface Props {
  block: Block<'block_projects_selected'>
}

const { block } = defineProps<Props>()

const projects = computed(() =>
  Array.isArray(block.projects)
    ? (block.projects as Relation<'project'>[]).filter((item) => typeof item !== 'string')
    : [],
)

const setSizes = (isLarge: boolean) => {
  if (isLarge) {
    return `
      xs:100vw
      sm:100vw
      md:100vw
      lg:100vw
      xl:1380px
    `
  }

  return `
    xs:100vw
    sm:100vw
    md:50vw
    lg:50vw
    xl:680px
  `
}
</script>

<template>
  <div
    v-editable="block"
    class="w-full"
  >
    <div class="flex flex-col gap-16 overflow-hidden">
      <div class="wrapper-max flex flex-col gap-(--app-vertical-spacing) md:gap-22">
        <p
          v-if="block.title"
          class="type-h5"
        >
          {{ block.title }}
        </p>

        <div
          v-if="projects?.length"
          :key="`projects-key-${$route.fullPath}`"
          class="w-full flex flex-col items-start justify-center gap-22"
        >
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-x-(--app-inner-gutter) gap-y-10 md:gap-y-12 w-full">
            <li
              v-for="(project, index) in projects"
              :key="project.uuid"
              :class="{
                'md:col-span-2': index % 3 === 2 && projects.length % 2 === 1,
              }"
            >
              <CardProject
                :slug="project.full_slug"
                :tagline="project.content.preview_text"
                :headline="project.content.preview_headline || project.name"
                :logo="project.content.preview_logo"
                :max-width="project.content.preview_max_width"
              >
                <template
                  v-if="project.content.preview_media?.[0]"
                  #media
                >
                  <NuxtImg
                    v-if="
                      isImageComponent(project.content.preview_media[0]) &&
                      project.content.preview_media[0].image?.filename &&
                      storyblokAssetType(project.content.preview_media[0].image.filename) === 'image'
                    "
                    class="block w-full object-cover aspect-video"
                    :src="project.content.preview_media[0].image.filename"
                    :alt="
                      project.content.preview_media[0].image.alt ||
                      project.content.preview_headline ||
                      project.name ||
                      ''
                    "
                    :width="16"
                    :height="9"
                    :sizes="setSizes(index % 3 === 2 && projects.length % 2 === 1)"
                    loading="lazy"
                  />

                  <UiMuxVideo
                    v-else-if="
                      isMuxVideoAutoplayComponent(project.content.preview_media[0]) &&
                      project.content.preview_media[0].video?.playbackId
                    "
                    class="block w-full object-cover aspect-video"
                    :playback-id="project.content.preview_media[0].video.playbackId"
                    :poster="
                      project.content.preview_media[0].poster?.filename
                        ? storyblokImage(project.content.preview_media[0].poster.filename, {
                            width: 1600,
                            height: 900,
                            format: 'webp',
                            quality: 80,
                          })
                        : null
                    "
                    playsinline
                    autoplay
                    muted
                    loop
                  />
                </template>
              </CardProject>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
