'use client'

import ModelHit from './ModelHit'
import { model } from './model'

/** Opens and closes the mailbox, which can be pressed too. */
const Mailbox: React.FC = () => (
  <>
    <button
      type="button"
      className="model-control text-link"
      onClick={() => model.current?.type()}
    >
      Open or close the mailbox
    </button>
    <ModelHit />
  </>
)

export default Mailbox
