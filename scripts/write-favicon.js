const fs = require('fs');
const path = require('path');

// 1x1 transparent PNG (base64)
const pngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAgMBAp4fQ0QAAAAASUVORK5CYII=';

const outPath = path.join(process.cwd(), 'favicon.png');
fs.writeFileSync(outPath, Buffer.from(pngBase64, 'base64'));
console.log('Wrote', outPath);
