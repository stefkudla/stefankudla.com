/**
 * What a page can do with the 3D model behind its title. The scene fills this
 * in while there's a model to touch, and the page's own controls use it.
 */
export type Touch = {
  /** Presses whatever is at this point of the window. False if that's nothing. */
  press: (x: number, y: number) => boolean
  /** Whether there's something to press at this point of the window. */
  over: (x: number, y: number) => boolean
  /** Does what a key would, or with no key what the model does. */
  type: (key?: string) => void
}

export const model: { current: Touch | null } = { current: null }
