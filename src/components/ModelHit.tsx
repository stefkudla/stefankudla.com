'use client'

import { useRef } from 'react'
import { model } from './model'

/**
 * Where a page's 3D model can be pressed. It's for pointers only: each page
 * also has a control with words on it that does the same.
 */
const ModelHit: React.FC<{ onPress?: (mouse: boolean) => void }> = ({
  onPress,
}) => {
  // A mouse presses as it goes down. A finger might be about to scroll.
  const pressed = useRef(false)
  const press = (event: React.MouseEvent, mouse: boolean) => {
    if (model.current?.press(event.clientX, event.clientY)) onPress?.(mouse)
  }
  return (
    <span
      className="model-hit"
      aria-hidden="true"
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return
        const over = model.current?.over(event.clientX, event.clientY)
        event.currentTarget.style.cursor = over ? 'pointer' : ''
      }}
      onMouseDown={event => event.preventDefault()} // what has focus keeps it
      onPointerDown={event => {
        pressed.current = event.pointerType === 'mouse'
        if (pressed.current && event.button === 0) press(event, true)
      }}
      onClick={event => {
        if (!pressed.current) press(event, false)
        pressed.current = false
      }}
    />
  )
}

export default ModelHit
