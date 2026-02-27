"use client";

import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div
          style={{
            padding: 24,
            margin: 16,
            borderRadius: 8,
            background: "rgba(202,52,49,0.08)",
            border: "1px solid rgba(202,52,49,0.3)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: "#ca3431", marginBottom: 8 }}>Something went wrong</div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 12 }}>
            {this.state.error?.message || "An unexpected error occurred"}
          </div>
          <button
            onClick={function () {
              window.location.reload();
            }}
            style={{
              padding: "8px 20px",
              borderRadius: 6,
              border: "none",
              background: "#ca3431",
              color: "#fff",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
