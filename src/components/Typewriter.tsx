'use client'

import { useRef } from 'react'
import ModelHit from './ModelHit'
import { model } from './model'

/**
 * Types on the typewriter. Its keys can be pressed, and this field takes what
 * comes from a real keyboard, or a phone's, and hands it over a letter at a time.
 */
const Typewriter: React.FC = () => {
  const field = useRef<HTMLInputElement>(null)
  return (
    <>
      <span className="model-control typewriter">
        <input
          ref={field}
          id="typewriter"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="enter"
          onInput={event => {
            for (const letter of event.currentTarget.value)
              model.current?.type(letter)
            event.currentTarget.value = ''
          }}
          onKeyDown={event => {
            if (event.key === 'Enter') model.current?.type('\n')
          }}
        />
        <label htmlFor="typewriter" className="text-link">
          Type on the typewriter
        </label>
      </span>
      <ModelHit
        onPress={mouse =>
          mouse && field.current?.focus({ preventScroll: true })
        }
      />
    </>
  )
}

export default Typewriter
