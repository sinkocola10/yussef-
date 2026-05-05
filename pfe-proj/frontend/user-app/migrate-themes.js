const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const replacements = [
    { regex: /bg-\[\#0B0B0E\]/g, replacement: 'bg-background' },
    { regex: /bg-\[\#141419\]/g, replacement: 'bg-card' },
    { regex: /border-\[\#212128\]/g, replacement: 'border-border-card' },
    { regex: /text-\[\#8A8B95\]/g, replacement: 'text-muted' },
    { regex: /text-white/g, replacement: 'text-foreground' }
];

function processDirectory(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let modified = false;

            for (const { regex, replacement } of replacements) {
                if (regex.test(content)) {
                    content = content.replace(regex, replacement);
                    modified = true;
                }
            }

            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    }
}

console.log('Starting migration script...');
processDirectory(srcDir);
console.log('Migration complete.');
