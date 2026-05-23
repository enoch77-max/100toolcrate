const fs = require('fs');
let gen = fs.readFileSync('generator.js', 'utf8');

const lines = gen.split('\n');

const newLines = [
  ...lines.slice(0, 372),
  ...lines.slice(739)
];

fs.writeFileSync('generator.js', newLines.join('\n'));
console.log('Fixed garbage lines!');
