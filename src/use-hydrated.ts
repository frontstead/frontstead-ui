import * as React from "react"

const never = () => () => {}

/** False in the server's HTML and while React attaches to it, then true. */
export function useHydrated() {
  return React.useSyncExternalStore(
    never,
    () => true,
    () => false
  )
}
