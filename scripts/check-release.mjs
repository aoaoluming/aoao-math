import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync('release/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)?.[1];
if (!script || html.includes('src="./src/app.js"')) throw Error('Release is not bundled');
new vm.Script(script);
const manifest = JSON.parse(fs.readFileSync('assets/audio/manifest.json', 'utf8'));
for (const file of Object.values(manifest)) if (fs.statSync('assets/audio/' + file).size < 500) throw Error('Invalid audio file: ' + file);
console.log('Standalone script syntax valid; bundled audio files:', Object.keys(manifest).length);
