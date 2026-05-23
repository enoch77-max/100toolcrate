const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');

code = code.replace(/alert\('Error'\)/g, 'alert("Error processing file. The file may be corrupt or invalid.")');

fs.writeFileSync('assets/js/tools-logic.js', code);
console.log('Fixed more error alerts');
