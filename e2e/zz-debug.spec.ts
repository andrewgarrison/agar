import { test } from '@playwright/test';

test('TEMP: why no webgl2', async ({ page }) => {
  await page.goto('/');
  const info = await page.evaluate(() => {
    const out: string[] = [];
    for (const kind of ['webgl2', 'webgl']) {
      const canvas = document.createElement('canvas');
      canvas.addEventListener('webglcontextcreationerror', (event) => {
        out.push(`${kind} error: ${(event as WebGLContextEvent).statusMessage}`);
      });
      const gl = canvas.getContext(kind) as WebGLRenderingContext | null;
      out.push(`${kind}: ${gl === null ? 'null' : String(gl.getParameter(gl.VERSION))}`);
      if (gl !== null) {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        out.push(`renderer: ${ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER))}`);
      }
    }
    return out.join(' | ');
  });
  console.log(`WEBGL-DEBUG ${test.info().project.name}: ${info}`);
});
