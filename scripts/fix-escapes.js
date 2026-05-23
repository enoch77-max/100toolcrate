import fs from 'fs';
['assets/js/search.js', 'assets/js/tools-logic.js'].forEach(f => {
    let s = fs.readFileSync(f, 'utf8');
    s = s.replace(/\\\`/g, '`').replace(/\\\$/g, '$');
    fs.writeFileSync(f, s);
    console.log('Fixed', f);
});
