import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/**
 * True when the visitor has turned animations off. The server cannot know this,
 * so it and the first browser render both answer false, then the browser corrects it.
 */
export const useStillMotion = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
