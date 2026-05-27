const fs = require('fs');
const path = require('path');

// Try built-in TextDecoder first (Node.js supports GBK)
function tryDecode(bytes) {
  // Try GBK
  try {
    const decoder = new TextDecoder('gbk');
    const text = decoder.decode(bytes);
    // If we see Chinese chars that make sense, it worked
    if (/[\u4e00-\u9fff]/.test(text)) return { text, encoding: 'gbk' };
  } catch {}
  // Try latin1 (ISO-8859-1) - common mojibake source
  try {
    const decoder = new TextDecoder('latin1');
    const text = decoder.decode(bytes);
    if (/[\u00e7\u00e8\u00e9]/.test(text)) return { text, encoding: 'latin1' };
  } catch {}
  return null;
}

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

let fixed = 0;
let notFixed = 0;

for (const f of files) {
  const raw = fs.readFileSync(f);
  const utf8 = raw.toString('utf8');
  if (!utf8.includes("from '@/utils/message'")) continue;

  // Try to decode as corrupted encoding and re-encode as UTF-8
  let fixedContent = null;

  // Strategy 1: The file was written as GBK but read as UTF-8
  try {
    const decoded = new TextDecoder('gbk').decode(raw);
    if (/[\u4e00-\u9fff]/.test(decoded) && /手机|密码|登录|注册|用户/.test(decoded)) {
      fixedContent = decoded;
      console.log(`  GBK decode OK: ${path.relative(root, f)}`);
    }
  } catch {}

  // Strategy 2: double-encoded UTF-8 → Latin-1 → UTF-8
  if (!fixedContent) {
    try {
      const latin1 = new TextDecoder('latin1').decode(raw);
      // Convert back: take the latin1 chars and treat them as raw bytes
      const buf = Buffer.from(latin1, 'latin1');
      const reUtf8 = buf.toString('utf8');
      if (/[\u4e00-\u9fff]/.test(reUtf8)) {
        fixedContent = reUtf8;
        console.log(`  Latin-1 roundtrip OK: ${path.relative(root, f)}`);
      }
    } catch {}
  }

  if (fixedContent) {
    fs.writeFileSync(f, fixedContent, 'utf8');
    fixed++;
  } else {
    notFixed++;
    console.log(`  FAILED: ${path.relative(root, f)}`);
  }
}

console.log(`\nFixed: ${fixed}, Not fixed: ${notFixed}`);
