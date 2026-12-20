let cached: boolean | null = null;

/**
 * Checks once whether the browser can create a WebGL context.
 * The test context is released immediately to avoid using a context slot.
 */
export function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (cached !== null) return cached;

  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) {
      cached = false;
      return cached;
    }
    const lose = gl.getExtension('WEBGL_lose_context');
    lose?.loseContext();
    cached = true;
    return cached;
  } catch {
    cached = false;
    return cached;
  }
}
