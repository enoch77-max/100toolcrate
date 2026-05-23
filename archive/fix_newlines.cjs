const fs = require('fs');
let code = fs.readFileSync('assets/js/tools-logic.js', 'utf8');

// Placeholder for literal '\n' which were encoded as `'\\n'`
code = code.replace(/'\\n'/g, "__TEMP_S_NL__");
code = code.replace(/"\\n"/g, "__TEMP_D_NL__");
code = code.replace(/'\\n\\n'/g, "__TEMP_S_NL2__");
code = code.replace(/"\\n\\n"/g, "__TEMP_D_NL2__");
code = code.replace(/\/\\n\+\//g, "__TEMP_R_NL__");
code = code.replace(/\\n\[Text/g, "__TEMP_T_NL__"); // the regex text extractor truncation

// Now replace literal \n with real newline
code = code.replace(/\\n/g, '\n');

// Restore the literal \n
code = code.replace(/__TEMP_S_NL__/g, "'\\n'");
code = code.replace(/__TEMP_D_NL__/g, '"\\n"');
code = code.replace(/__TEMP_S_NL2__/g, "'\\n\\n'");
code = code.replace(/__TEMP_D_NL2__/g, '"\\n\\n"');
code = code.replace(/__TEMP_R_NL__/g, "/\\n+/");
code = code.replace(/__TEMP_T_NL__/g, "\\n[Text");

fs.writeFileSync('assets/js/tools-logic.js', code);
