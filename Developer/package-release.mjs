// Stage the standalone app and public documentation; omit developer sources and test artifacts.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const top = new URL('../', import.meta.url);
const out = new URL('release-output/', import.meta.url);
mkdirSync(out, { recursive: true });
for (const name of ['Yukari_Data_Tools.html', 'Manuals', 'Sample Data', 'LICENSE', 'README.md', 'CHANGELOG.md', 'CITATION.cff']) {
  cpSync(new URL(name, top), new URL(name, out), { recursive: true });
}
mkdirSync(new URL('Developer/', out), { recursive: true });
cpSync(new URL('Developer/Images/', top), new URL('Developer/Images/', out), { recursive: true });
for (const path of ['README.md', 'Manuals/README_EN.md', 'Manuals/README_ID.md']) {
  const url = new URL(path, out);
  const content = readFileSync(url, 'utf8').split('\n').filter(line => !line.includes('](Developer/)') && !line.includes('](../Developer/)')).join('\n');
  writeFileSync(url, content);
}
