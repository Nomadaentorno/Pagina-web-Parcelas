const fs = require('node:fs');
const path = require('node:path');

// Bundle the downloaded public artwork for both file:// previews and web hosting.
const dir = path.join(__dirname, 'planos');
const statusFile = path.join(dir, 'estados.svg');
const metadata = fs.readFileSync(statusFile, 'utf8').match(/<metadata id="sn-status-data">([\s\S]*?)<\/metadata>/);
if (!metadata) throw new Error('No se encontraron los estados de parcelas');
const states = JSON.parse(metadata[1]);
const artwork = Object.fromEntries(fs.readdirSync(dir)
  .filter(file => file.endsWith('.svg') && file !== 'estados.svg')
  .map(file => [path.basename(file, '.svg'), fs.readFileSync(path.join(dir, file), 'utf8')]));
const data = { capturedAt: fs.statSync(statusFile).mtime.toISOString(), states, artwork };
fs.writeFileSync(path.join(__dirname, 'planos-data.js'), 'const officialPlans = ' + JSON.stringify(data) + ';\n');
