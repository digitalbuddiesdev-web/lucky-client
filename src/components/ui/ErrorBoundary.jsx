import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbf9f6] flex items-center justify-center px-4">
          <div className="max-w-md w-full rounded-[8px] bg-white p-8 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.08)] text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ed7328]/15 text-[#ed7328]">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h1 className="font-display text-[36px] text-[#234386] leading-none">
              Something Went Wrong
            </h1>
            <p className="text-sm text-black/65 leading-relaxed">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 rounded-[32px] bg-[#234386] px-6 py-3 font-nav text-[11px] font-medium tracking-[0.14em] text-white hover:bg-[#1a3369] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
