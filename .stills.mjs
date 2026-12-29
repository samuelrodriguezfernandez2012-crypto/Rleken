import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [comp, outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const BR = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({timeoutInMilliseconds: 150000, serveUrl, id: comp, browserExecutable: BR, chromiumOptions: {gl: 'swangle'}});
for (const f of frames) {
  await renderStill({timeoutInMilliseconds: 150000, composition, serveUrl, frame: Number(f), output: `${outDir}/f${String(f).padStart(5, '0')}.png`, scale: 0.3, browserExecutable: BR, chromiumOptions: {gl: 'swangle'}});
  console.log('ok', f);
}
