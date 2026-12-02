import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {weekendVariants,weekendIntros,weekendBridges,weekendEndings} from '../src/weekend-model.js';
test('all saved question combinations and story lines have local Mandarin audio',()=>{
 const manifest=JSON.parse(fs.readFileSync('assets/audio/manifest.json','utf8'));
 const lines=[...weekendIntros,...weekendBridges,...weekendEndings,...[4,5,6,7,8].flatMap(l=>weekendVariants(l).flat().map(q=>q.prompt))];
 for(const line of lines){assert(manifest[line],line);assert(fs.statSync(`assets/audio/${manifest[line]}`).size>500,line);}
});
