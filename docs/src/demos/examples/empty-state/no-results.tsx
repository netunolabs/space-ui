import { useState } from "react"

import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"

const files = ["Brand guide.pdf", "Holiday photos", "Price list.xlsx"]

export default function EmptyStateNoResults() {
  const [query, setQuery] = useState("invoice")
  const found = files.filter((file) =>
    file.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <Input aria-label="Search files" value={query} onValueChange={setQuery} />
      <div aria-live="polite" className="grid min-h-48 rounded-xl border">
        {found.length > 0 ? (
          <ul className="grid content-start gap-2 p-4">
            {found.map((file) => (
              <li key={file}>{file}</li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={`No files for "${query}"`}
            description="Check the spelling or search for another word."
          >
            <Button size="sm" variant="outline" onClick={() => setQuery("")}>
              Clear the search
            </Button>
          </EmptyState>
        )}
      </div>
    </div>
  )
}
