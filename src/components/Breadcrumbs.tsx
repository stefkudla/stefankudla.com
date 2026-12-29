import Link from 'next/link'
import JsonLd from './JsonLd'
import { breadcrumbList, type Crumb } from '@/lib/structured-data'

/**
 * Visible breadcrumb trail plus its `BreadcrumbList`, so the markup a reader
 * sees and the graph a crawler reads can never disagree — they are built from
 * the same array.
 *
 * The last crumb is the current page: rendered as text, not a link, and marked
 * `aria-current="page"`.
 */
const Breadcrumbs: React.FC<{ crumbs: Crumb[]; pageUrl: string }> = ({
  crumbs,
  pageUrl,
}) => (
  <>
    <nav aria-label="Breadcrumb" className="mb-6 min-[900px]:max-w-[62%]">
      <ol className="flex min-w-0 flex-nowrap items-center overflow-hidden text-fore-subtle">
        {crumbs.map((crumb, index) => (
          <li
            key={crumb.name}
            className="flex min-w-0 shrink-0 items-center last:shrink"
          >
            {index > 0 && (
              <span aria-hidden className="px-2">
                /
              </span>
            )}
            {crumb.href ? (
              <Link
                href={crumb.href}
                className="text-link inline-flex min-h-[1.5rem] items-center"
              >
                {crumb.name}
              </Link>
            ) : (
              <span aria-current="page" className="truncate">
                {crumb.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
    <JsonLd data={breadcrumbList(crumbs, pageUrl)} />
  </>
)

export default Breadcrumbs
