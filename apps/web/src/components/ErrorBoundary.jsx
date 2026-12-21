import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Voyagera UI error:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 py-16 bg-background text-foreground">
        <div className="w-full max-w-md rounded-2xl border border-sapphire/30 bg-card/90 p-6 text-center shadow-2xl space-y-4">
          <h2 className="text-xl font-semibold">Something went wrong on this page</h2>
          <p className="text-sm text-muted-foreground">
            An unexpected error interrupted rendering. You can retry without losing your place or head back home.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="rounded-lg bg-gradient-to-r from-sapphire to-emerald px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}