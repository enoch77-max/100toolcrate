const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');

code = code.replace(/replace\(\/\[\^a-z0-9 -\]\/g, ''\)\.replace\(\/s\+\/g, '-'\)/g, "replace(/[^a-z0-9 -]/g, '').replace(/\\s+/g, '-')");
code = code.replace(/replace\(\/\\\/\\\*\[s\\S\]\*\?\\\*\\\/\/g/g, "replace(/\\/\\*[\\s\\S]*?\\*\\//g");
code = code.replace(/replace\(\/s\+\/g, ' '/g, "replace(/\\s+/g, ' '");
code = code.replace(/replace\(\/s\*\(\[\{\}\\|;:,\]\)s\*\//g, "replace(/\\s*([{}|;:,])\\s*/");
code = code.replace(/replace\(\/s\*\(\[\{\}\\|;:,=\+\*\/\(\)<>!&-\]\)s\*\//g, "replace(/\\s*([{}|;:,=+*/()<>!&-])\\s*/");

// I'll just use general regexes to fix all `s+` and `s*` that are meant to be `\s+` and `\s*` in the minifiers.
code = code.replace(/(replace\()\/s\+?([^/]*\/g)/g, "$1/\\s+$2");
code = code.replace(/(replace\()\/s\*([^/]*\/g)/g, "$1/\\s*$2");
code = code.replace(/\[s\\S\]/g, "[\\s\\S]");

fs.writeFileSync('assets/js/tools-logic.js', code);
