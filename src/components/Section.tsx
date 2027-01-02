/** A ruled section: its heading in the sheet's first column, its content in the other three. */
const Section: React.FC<{
  id?: string
  title: string
  aside?: React.ReactNode
  children: React.ReactNode
}> = ({ id, title, aside, children }) => (
  <section id={id} className="section">
    <div className="sheet section-grid">
      <div className="section-head">
        <h2 className="heading">{title}</h2>
        {aside}
      </div>
      <div className="section-body">{children}</div>
    </div>
  </section>
)

export default Section
