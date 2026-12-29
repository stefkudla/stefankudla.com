import type { Metadata } from 'next'
import JsonLd from './JsonLd'
import { pageGraph, type PageType } from '@/lib/structured-data'

/** A static page's structured data, built from the metadata it already has. */
const PageGraph: React.FC<{
  metadata: Metadata
  type?: PageType
  /** Its name in the breadcrumb. Absent on the homepage. */
  crumb?: string
}> = ({ metadata, type, crumb }) => (
  <JsonLd
    data={pageGraph({
      type,
      crumb,
      title: metadata.title as string,
      description: metadata.description as string,
      url: metadata.alternates?.canonical as string,
    })}
  />
)

export default PageGraph
