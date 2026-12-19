'use client';

import React from 'react';
import { spatialState } from '@/lib/spatialState';
import Editorial2DView from '@/components/Editorial2DView';

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/**
 * Automatic graceful WebGL fallback: if WebGL2 fails or throws,
 * seamlessly presents the full high-contrast Swiss [2D VIEW] portfolio.
 */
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

  public componentDidCatch(): void {
    spatialState.setViewMode('2d');
  }

  public render() {
    if (this.state.hasError) {
      return <Editorial2DView />;
    }

    return this.props.children;
  }
}
