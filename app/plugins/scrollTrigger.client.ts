import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// ScrollTrigger remembers the browser's scrollRestoration value from when it loads ('auto')
// and puts it back on every refresh, including the window load event. Vue Router only saves
// scroll positions while it's 'manual', so going back would lose the visitor's place.
export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger)

  // Wait for the first navigation, as Nuxt does, so the browser still handles reloads.
  const stop = useRouter().beforeEach((_to, from) => {
    if (!from.matched.length) {
      return
    }

    stop()
    ScrollTrigger.clearScrollMemory('manual')
  })
})
