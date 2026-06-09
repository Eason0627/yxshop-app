
import { Component, ReactNode, ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-6 bg-gradient-to-b from-gray-50 to-white">
          <div className="w-20 h-20 flex items-center justify-center mb-6">
            <i className="ri-error-warning-line text-6xl text-red-400"></i>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">出错了</h2>
          <p className="text-sm text-gray-500 text-center mb-6">页面遇到了一些问题</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-teal-400 to-cyan-500 text-white rounded-full font-medium shadow-lg active:scale-95 transition-transform"
          >
            刷新页面
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
