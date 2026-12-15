import { Link } from "react-router"

import { DocPage } from "~/layout/doc-page"
import { PageHeader } from "~/ui/page-header"

export function NotFound() {
  return (
    <DocPage>
      <PageHeader
        title="Page not found"
        description="This page does not exist, or it moved."
      />
      <p className="doc-prose">
        Go back to the <Link to="/introduction">introduction</Link>, or use the
        search at the top.
      </p>
    </DocPage>
  )
}
