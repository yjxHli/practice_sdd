const fs = require('fs');
const path = require('path');

const root = 'C:/Users/yjx/Desktop/project_sdd/client/src/pages';
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.tsx')) files.push(full);
  }
}
walk(root);

const corrupted = [];
const clean = [];

for (const f of files) {
  const raw = fs.readFileSync(f);
  // Try UTF-8 decoding
  const text = raw.toString('utf8');
  if (!text.includes("from '@/utils/message'")) continue;

  // Check for mojibake: look for common corruption markers
  // Original UTF-8 Chinese encoded as Latin-1 chars
  const mojibakePatterns = /[\\u00e7\\u00e8\\u00e9\\u00ee\\u00f0\\u00f1\\u00f2\\u00f3\\u00f4\\u00f5\\u00f6\\u00f9\\u00fa\\u00fb\\u00fc]/;
  const hasMojibake = mojibakePatterns.test(text);

  if (hasMojibake) {
    corrupted.push(path.relative(root, f));
  } else {
    clean.push(path.relative(root, f));
  }
}

console.log('=== CLEAN ===');
clean.forEach(c => console.log('  ' + c));
console.log('=== CORRUPTED ===');
corrupted.forEach(c => console.log('  ' + c));
