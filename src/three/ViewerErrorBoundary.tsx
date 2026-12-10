import { Component, type ReactNode } from 'react'

// React only catches render errors (such as a failed model download) in a class component.
export class ViewerErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="absolute inset-0 grid place-items-center p-8 text-center">
        <div>
          <p className="font-display text-xl uppercase">3D view unavailable</p>
          <p className="mt-2 max-w-sm text-sm text-muted">
            The motorcycle model could not be loaded or your browser cannot display WebGL. Your configuration and prices
            still work.
          </p>
          <button type="button" className="mt-4 text-sm underline underline-offset-4" onClick={() => this.setState({ failed: false })}>
            Try again
          </button>
        </div>
      </div>
    )
  }
}
