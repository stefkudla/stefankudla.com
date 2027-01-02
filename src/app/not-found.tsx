import Link from 'next/link'

const PageNotFound = () => (
  <div className="sheet page-head min-h-[70vh]">
    <h1 className="title">Page not found</h1>
    <p className="lead">This address doesn&apos;t lead anywhere.</p>
    <Link href="/" className="button mt-8">
      Go to the homepage
    </Link>
  </div>
)

export default PageNotFound
