const fs = require('fs');
const buf = fs.readFileSync('./assets/logo.png');
console.log('Logo width:', buf.readUInt32BE(16), 'px');
console.log('Logo height:', buf.readUInt32BE(20), 'px');
const aspect = buf.readUInt32BE(16) / buf.readUInt32BE(20);
console.log('Aspect ratio:', aspect.toFixed(2));
