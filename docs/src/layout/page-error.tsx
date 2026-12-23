import { Component, type ErrorInfo, type ReactNode } from "react"

type Props = { resetKey: string; children: ReactNode; fallback?: ReactNode }
type State = { error: Error | null; resetKey: string }

// An error in a page stays in it: the navbar and the sidebar keep working, and changing routes clears the error.
export class PageErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  static getDerivedStateFromProps(
    props: Props,
    state: State,
  ): Partial<State> | null {
    return props.resetKey === state.resetKey
      ? null
      : { error: null, resetKey: props.resetKey }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (this.state.error === null) return this.props.children
    if (this.props.fallback) return this.props.fallback
    return (
      <div role="alert" className="mx-auto max-w-[720px]">
        <h1 className="text-[2rem] leading-tight font-medium tracking-[-0.03em]">
          This page failed to load
        </h1>
        <p className="mt-4 text-muted-foreground">
          Something broke while rendering it. Try another page, or reload.
        </p>
        <pre className="mt-6 overflow-x-auto rounded-xl border border-rule bg-soft px-4 py-3 font-mono text-[13px]">
          {this.state.error.message}
        </pre>
      </div>
    )
  }
}
