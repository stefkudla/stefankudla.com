/** A 3D scene's moment for a panel, as a picture. scripts/render-stills.mjs makes them. */
const Still: React.FC<{ name: string; first?: boolean; eager?: boolean }> = ({
  name,
  first,
  eager,
}) => (
  // Already sized and compressed; the optimizer would only add a request hop.
  <picture>
    {/* The same query as .panel-still's in site.css. */}
    <source
      media="(max-width: 899px) and (orientation: portrait)"
      srcSet={`/images/stage/phone/${name}.webp`}
      width={1040}
      height={800}
    />
    { }
    <img
      className="panel-still"
      data-still={first || undefined}
      src={`/images/stage/${name}.webp`}
      alt=""
      width={2080}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
    />
  </picture>
)

export default Still
