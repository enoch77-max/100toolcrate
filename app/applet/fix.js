const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');
code = code.replace(/\/[\r\n]\+\//g, '/\\\\n+/');
code = code.replace(/split\('[\r\n]'\)/g, "split('\\\\n')");
code = code.replace(/join\('[\r\n]'\)/g, "join('\\\\n')");
code = code.replace(/\/\[\^a-z0-9[\r\n]\s\]\/g/g, '/[^a-z0-9\\\\s]/g');
code = code.replace(/split\(\/[\r\n]\+\/\)/g, 'split(/\\\\s+/)');
code = code.replace(/split\(\/\\\\s\+\/\)/g, 'split(/\\\\s+/)');
code = code.replace(/"# Markdown Input[\r\n]{2}Start/g, '"# Markdown Input\\\\n\\\\nStart');
code = code.replace(/<textarea id="mdIn"([^>]+)>([^<]*)<\/textarea>/g, (match) => match.replace(/\r?\n/g, '\\n'));
// For BEGIN:VCARD block
code = code.replace(/BEGIN:VCARD[\s\S]*END:VCARD/, function(m) { return m.replace(/\n/g, '\\n'); });
// CSS JS minifier logic fix
code = code.replace(/;[\r\n]    /g, ';\\n    ');
code = code.replace(/\{\r?\n    /g, '{\\n    ');
code = code.replace(/\}\r?\n\r?\n/g, '}\\n\\n');
code = code.replace(/>[\r\n]<\//g, '>\\n</');
code = code.replace(/>\r?\n</g, '>\\n<');
code = code.replace(/\\n    \\n/g, "\\n");
code = code.replace(/;\\n/g, ";\\n");

fs.writeFileSync('assets/js/tools-logic.js', code);
