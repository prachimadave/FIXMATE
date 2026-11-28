import fs from 'fs';
import path from 'path';

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    // Ignore node_modules, dist, .git, .system_generated
    if (file === 'node_modules' || file === 'dist' || file === '.git' || file === '.system_generated') {
      continue;
    }
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else {
      arrayOfFiles.push(fullPath);
    }
  }

  return arrayOfFiles;
}

const patterns = [
  { name: 'Google API Key', regex: /AIza[0-9A-Za-z-_]{35}/ },
  { name: 'OpenAI Secret Key', regex: /sk-[0-9a-zA-Z]{32,}/ },
  { name: 'AWS Access Key', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'Private Key Header', regex: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Hardcoded Secret Assignment', regex: /(secret|password|api_key|apiKey)\s*[:=]\s*["'][a-zA-Z0-9_\-]{16,}["']/i },
  { name: 'Bearer Token', regex: /bearer\s+[a-zA-Z0-9_\-\.]{25,}/i }
];

const allFiles = getAllFiles(process.cwd());
console.log(`Scanning ${allFiles.length} files across the project for exposed secrets...`);

let leaks = [];

for (const filePath of allFiles) {
  // Skip scratch test scripts that check regexes or .env (which is ignored by git)
  if (filePath.endsWith('.env')) continue;
  if (filePath.includes('test_security_audit.js') || filePath.includes('scan_secrets_prepush.js')) continue;

  const content = fs.readFileSync(filePath, 'utf-8');

  for (const p of patterns) {
    const match = content.match(p.regex);
    if (match) {
      // Whitelist harmless placeholder
      if (match[0].includes('your_gemini_api_key_here')) continue;
      leaks.push({
        file: path.relative(process.cwd(), filePath),
        pattern: p.name,
        snippet: match[0].slice(0, 40)
      });
    }
  }
}

if (leaks.length === 0) {
  console.log('✅ ZERO SECRETS FOUND: No API keys, passwords, or credentials detected in any project file.');
  process.exit(0);
} else {
  console.error('❌ SECRETS FOUND:');
  console.error(JSON.stringify(leaks, null, 2));
  process.exit(1);
}
