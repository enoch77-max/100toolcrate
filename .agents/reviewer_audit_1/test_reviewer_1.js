import fs from 'fs';
import path from 'path';

const projectRoot = 'd:\\Websites\\100toolcrate-main';

const searchJsPath = path.join(projectRoot, 'assets/js/search.js');
const mainJsPath = path.join(projectRoot, 'assets/js/main.js');
const generatorJsPath = path.join(projectRoot, 'generator.js');
const toolsHtmlPath = path.join(projectRoot, 'tools.html');

const searchJs = fs.readFileSync(searchJsPath, 'utf8');
const mainJs = fs.readFileSync(mainJsPath, 'utf8');
const generatorJs = fs.readFileSync(generatorJsPath, 'utf8');
const toolsHtml = fs.readFileSync(toolsHtmlPath, 'utf8');

console.log('=== REVIEWER 1 VERIFICATION SUITE ===');

// Check 1: search.js heading selector
const h4h3Count = (searchJs.match(/querySelector\(['"]h4,\s*h3['"]\)/g) || []).length;
console.log(`[CHECK 1.1] search.js 'h4, h3' selector count: ${h4h3Count} (expected: 3)`);
if (h4h3Count !== 3) throw new Error('Expected 3 occurrences of querySelector("h4, h3") in search.js');

// Check 2: search.js Cmd+K / Ctrl+K
const hasCmdK = searchJs.includes('e.metaKey || e.ctrlKey') && searchJs.includes("e.key.toLowerCase() === 'k'");
console.log(`[CHECK 1.2] search.js Cmd+K/Ctrl+K handler present: ${hasCmdK}`);
if (!hasCmdK) throw new Error('Cmd+K / Ctrl+K keydown handler missing in search.js');

// Check 3: search.js #all-tools-grid support
const hasAllToolsGrid = searchJs.includes("document.getElementById('all-tools-grid')");
const hasFeaturedToolsCheck = searchJs.includes("toolsGrid.id === 'featured-tools'");
console.log(`[CHECK 1.3] search.js #all-tools-grid support: ${hasAllToolsGrid && hasFeaturedToolsCheck}`);
if (!hasAllToolsGrid || !hasFeaturedToolsCheck) throw new Error('#all-tools-grid handling invalid in search.js');

// Check 4: search.js ?cat= URL parameter
const hasCatParam = searchJs.includes("urlParams.get('cat')") && searchJs.includes('catParam.toLowerCase()');
console.log(`[CHECK 1.4] search.js ?cat= handling present: ${hasCatParam}`);
if (!hasCatParam) throw new Error('?cat= URL parameter handling missing in search.js');

// Check 5: main.js .nav-dropdown selector
const hasNavDropdown = mainJs.includes("querySelectorAll('.nav-dropdown')") && mainJs.includes("querySelector('.nav-dropdown-trigger')");
console.log(`[CHECK 2.1] main.js .nav-dropdown selector present: ${hasNavDropdown}`);
if (!hasNavDropdown) throw new Error('.nav-dropdown / .nav-dropdown-trigger selector missing in main.js');

// Check 6: main.js isTopHub check
const hasIsTopHub = mainJs.includes('isTopHub') && mainJs.includes("'/tools.html'") && mainJs.includes("'/blog/index.html'");
console.log(`[CHECK 2.2] main.js isTopHub check present: ${hasIsTopHub}`);
if (!hasIsTopHub) throw new Error('isTopHub check missing or incomplete in main.js');

// Check 7: main.js site_nav_stack deduplication
const hasDeduplication = mainJs.includes('existingIndex !== -1') && mainJs.includes('stack.slice(0, existingIndex + 1)');
console.log(`[CHECK 2.3] main.js site_nav_stack deduplication present: ${hasDeduplication}`);
if (!hasDeduplication) throw new Error('site_nav_stack deduplication logic missing in main.js');

// Check 8: generator.js .filter-pills in tools.html template
const hasFilterPillsInGen = generatorJs.includes('class="filter-pills" id="tools-categories"');
console.log(`[CHECK 3.1] generator.js #tools-categories filter-pills present: ${hasFilterPillsInGen}`);
if (!hasFilterPillsInGen) throw new Error('.filter-pills #tools-categories missing in generator.js');

// Check 9: tools.html disk file contains #tools-categories
const hasFilterPillsInToolsHtml = toolsHtml.includes('id="tools-categories"');
console.log(`[CHECK 3.2] tools.html contains #tools-categories container: ${hasFilterPillsInToolsHtml}`);
if (!hasFilterPillsInToolsHtml) throw new Error('tools.html on disk missing #tools-categories');

console.log('\nALL 9 CHECKS PASSED SUCCESSFULLY!');
