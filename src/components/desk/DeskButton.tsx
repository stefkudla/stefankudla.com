'use client'

const open = () => dispatchEvent(new Event('desk:open'))

/** Opens the desk's screen. The desk itself can be pressed too. */
const DeskButton: React.FC = () => (
  <>
    <button type="button" className="text-link" onClick={open}>
      Look at my screen
    </button>
    <span className="desk-hit" onClick={open} aria-hidden="true" />
  </>
)

export default DeskButton
