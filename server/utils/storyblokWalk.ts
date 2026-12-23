import { PaginationError } from '@storyblok/api-client'

const MAX_ATTEMPTS = 4

// The client stops a walk with `snapshot-changed` if anything is published part-way through.
// Start again from the new snapshot, so a publish during a build doesn't fail it.
export const collectStoryblokItems = async <T>(walk: (cv?: number) => AsyncIterable<T>): Promise<T[]> => {
  let cv: number | undefined

  for (let attempt = 1; ; attempt++) {
    const items: T[] = []

    try {
      for await (const item of walk(cv)) {
        items.push(item)
      }

      return items
    } catch (error) {
      const isSnapshotChange = error instanceof PaginationError && error.reason === 'snapshot-changed'

      if (!isSnapshotChange || attempt >= MAX_ATTEMPTS) {
        throw error
      }

      cv = error.cv
    }
  }
}
