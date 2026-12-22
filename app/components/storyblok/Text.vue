<script lang="ts" setup>
import type { RichTextFieldValue } from '@storyblok/schema'
import type { StoryblokRichTextInput } from '@storyblok/vue'
import { StoryblokTextLink } from '#components'

interface Props {
  html?: RichTextFieldValue | null
}

const { html } = defineProps<Props>()

const render = useStoryblokRichText({
  components: {
    link: StoryblokTextLink,
  },
})

const richText = computed(() => (html ? () => render(html as StoryblokRichTextInput) : null))
</script>

<template>
  <component
    :is="richText"
    v-if="richText"
  />
</template>
