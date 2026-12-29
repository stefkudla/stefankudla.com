const PageHead: React.FC<{ title: string; children?: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="sheet page-head">
    <h1 className="title">{title}</h1>
    {children && <p className="lead">{children}</p>}
  </div>
)

export default PageHead
