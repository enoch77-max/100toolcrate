const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');
code = code.replace(/\/\n\+\//g, "/\\\\n+/");
fs.writeFileSync('assets/js/tools-logic.js', code);
