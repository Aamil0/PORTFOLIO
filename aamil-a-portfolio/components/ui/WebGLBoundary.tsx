'use client';

import { Component, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  fallback: ReactNode;
};

type State = {
  failed: boolean;
};

/**
 * Catches WebGL / renderer failures and shows a designed fallback instead of
 * breaking the page.
 */
export class WebGLBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(): void {
    // The fallback is the visible result. No error needs to reach the user.
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}
