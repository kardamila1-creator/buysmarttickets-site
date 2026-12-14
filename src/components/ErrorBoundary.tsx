import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('Application Error:', error, info.componentStack);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full max-w-full items-center justify-center overflow-x-clip bg-[#FAFAF9] p-4 text-center sm:p-6">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="font-display text-xl font-extrabold text-[#0F2B6B] break-words sm:text-2xl">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 break-words">
              Please reload the page to restore your ticket search session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-center text-sm font-bold text-white hover:bg-[#E04812] whitespace-normal sm:w-auto"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
