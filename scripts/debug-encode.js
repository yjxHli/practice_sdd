const fs = require('fs');

const f = 'C:/Users/yjx/Desktop/project_sdd/client/src/pages/candidate/login/index.tsx';
const raw = fs.readFileSync(f);

// What encoding does the file actually have?
// Check BOM
console.log('First 4 bytes hex:', raw.slice(0,4).toString('hex'));

// Try UTF-8 decoding - what do we get?
const utf8text = raw.toString('utf8');

// Find the suspicious Chinese text
const match = utf8text.match(/placeholder="([^"]+)"/);
if (match) {
  const val = match[1];
  console.log('placeholder value:', val);
  console.log('char codes:', [...val].map(c => c.charCodeAt(0)));
  // This looks like Latin-1 chars that are actually UTF-8 bytes
  // For Chinese, UTF-8 bytes start with 0xE4-0xE9 range
  // In Latin-1 these become chars E4-E9
  for (const ch of val) {
    const code = ch.charCodeAt(0);
    console.log(`  char: '${ch}' code: ${code} (0x${code.toString(16)})`);
  }
}

// Now try the Latin-1 roundtrip
console.log('\n--- Latin-1 roundtrip test ---');
const latin1Text = raw.toString('latin1');
const buf = Buffer.from(latin1Text, 'latin1');
const reUtf8 = buf.toString('utf8');
const match2 = reUtf8.match(/placeholder="([^"]+)"/);
if (match2) {
  console.log('Fixed placeholder:', match2[1]);
  console.log('char codes:', [...match2[1]].map(c => c.charCodeAt(0)));
}

// Write fixed version
fs.writeFileSync(f + '.fixed', reUtf8, 'utf8');
console.log('\nWritten to: ' + f + '.fixed');
console.log('File sizes: original=' + raw.length + ' fixed=' + Buffer.byteLength(reUtf8, 'utf8'));
