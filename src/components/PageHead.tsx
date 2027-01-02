const PageHead: React.FC<{
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
}> = ({ title, children, action }) => (
  <div className="sheet page-head">
    <h1 className="title">{title}</h1>
    {children && <p className="lead">{children}</p>}
    {action && <p className="mt-5">{action}</p>}
  </div>
)

export default PageHead
