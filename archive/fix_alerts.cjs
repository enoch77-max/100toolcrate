const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');

code = code.replace(/catch\s*\(\s*e\s*\)\s*\{\s*console\.error\(e\);\s*alert\(\"([^\"]+)\"\);\s*\}/g, 'catch(e) { console.error(e); alert("$1. The file may be corrupt or invalid."); }');
code = code.replace(/catch\s*\(\s*e\s*\)\s*\{\s*alert\(\"([^\"]+)\"\);\s*\}/g, 'catch(e) { console.error(e); alert("$1. The file may be corrupt or invalid."); }');

fs.writeFileSync('assets/js/tools-logic.js', code);
console.log('updated tools-logic.js catch blocks');
