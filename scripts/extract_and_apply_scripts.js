const fs = require('fs');
const vm = require('vm');
const { organizerScript, financeScript } = require('./ultimate_client_scripts');

const p4 = fs.readFileSync('scripts/deployClientScriptsPart4.js', 'utf8');

function extractVar(content, varName) {
    const startMarker = `const ${varName} = \``;
    const startIdx = content.indexOf(startMarker);
    if (startIdx === -1) throw new Error('Could not find ' + varName);
    const codeStart = startIdx + startMarker.length;
    // Find closing backtick + semicolon on its own line
    let endIdx = content.indexOf('`;\r\n', codeStart);
    if (endIdx === -1) endIdx = content.indexOf('`;\n', codeStart);
    if (endIdx === -1) throw new Error('Could not find closing for ' + varName);
    return content.substring(codeStart, endIdx);
}

const registerScript = extractVar(p4, 'registerClientScript');
const participantScript = extractVar(p4, 'participantClientScript');
const vendorScript = extractVar(p4, 'vendorClientScript');

const allScripts = {
    organizer: organizerScript,
    finance: financeScript,
    register: registerScript,
    participant: participantScript,
    vendor: vendorScript,
};

console.log('=== VALIDATING ALL 5 BROWSER SCRIPTS WITH vm.Script ===');
for (const [name, code] of Object.entries(allScripts)) {
    if (code.includes("require('fs')")) {
        throw new Error(`Script [${name}] accidentally contains Node.js code!`);
    }
    try {
        new vm.Script(code);
        console.log(`  [PASS] ${name}: ${code.length} chars, syntax valid`);
    } catch (e) {
        console.error(`  [FAIL] ${name}: ${e.message}`);
        console.error(e.stack.split('\n').slice(0, 6).join('\n'));
        process.exit(1);
    }
}

const restPath = 'src/server/restEndpoints.ts';
const restContent = fs.readFileSync(restPath, 'utf8');
const marker = 'const CLIENT_SCRIPTS: Record<string, string> = ';
const p1 = restContent.indexOf(marker);
if (p1 === -1) throw new Error('Marker not found in restEndpoints.ts');
let p2 = restContent.indexOf(';\r\n', p1);
if (p2 === -1) p2 = restContent.indexOf(';\n', p1);
if (p2 === -1) throw new Error('Closing semicolon not found in restEndpoints.ts');

const newDeclaration = marker + JSON.stringify(allScripts) + ';';
const updated = restContent.substring(0, p1) + newDeclaration + restContent.substring(p2 + 1);
fs.writeFileSync(restPath, updated, 'utf8');
console.log('Successfully updated restEndpoints.ts with all 5 validated scripts!');
