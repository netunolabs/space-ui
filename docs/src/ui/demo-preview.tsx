import type { DemoLoader } from "~/content/types"
import { CodeBlock } from "./code-block"
import { LazyDemo, Skeleton } from "./lazy-demo"

export function DemoPreview({
  load,
  name,
}: {
  load: DemoLoader
  name: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-rule">
      <LazyDemo
        load={load}
        fallback={
          <>
            <div className="flex min-h-36 items-center justify-center bg-background p-8">
              <Skeleton
                label={`Loading the ${name} example`}
                className="h-20 w-full max-w-sm"
              />
            </div>
            <div className="h-40 border-t border-rule bg-soft" />
          </>
        }
      >
        {(demo) => (
          <>
            <div
              data-demo=""
              className="flex min-h-36 items-center justify-center bg-background p-8"
            >
              <demo.Component />
            </div>
            <CodeBlock
              code={demo.code}
              file={demo.file}
              className="rounded-none border-0 border-t"
            />
          </>
        )}
      </LazyDemo>
    </div>
  )
}

export function DemoCode({ load }: { load: DemoLoader }) {
  return (
    <LazyDemo
      load={load}
      fallback={
        <Skeleton label="Loading the code" className="h-56 rounded-xl" />
      }
    >
      {(demo) => <CodeBlock code={demo.code} file={demo.file} />}
    </LazyDemo>
  )
}
