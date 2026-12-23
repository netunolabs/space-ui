import { Link } from "react-router"

export function LicensesLink() {
  return (
    <Link
      to="/licenses"
      className="rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      Licenses
    </Link>
  )
}
