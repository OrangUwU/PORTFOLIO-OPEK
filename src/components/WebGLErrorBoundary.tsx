'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

export default class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  public constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#070709] text-[#E8E6E1] p-6 text-center font-mono">
          <AlertTriangle className="w-7 h-7 text-[#FF4D00] mb-3" />
          <div className="text-xs font-bold tracking-[0.2em] text-[#FF4D00]">
            OPEK // WEBGL2 CONTEXT INTERRUPTED
          </div>
          <p className="text-[11px] text-[#E8E6E1]/70 max-w-sm mt-2 leading-relaxed">
            Hardware WebGL2 acceleration is unavailable or was reclaimed by the browser.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#FF4D00] text-[#070709] px-4 py-2 text-[10px] font-bold tracking-widest cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            RE-INITIALIZE SPATIAL ENGINE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
