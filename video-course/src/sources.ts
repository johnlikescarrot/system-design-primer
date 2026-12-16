import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { outputDir, repoDir } from './paths.js';

const walk = async (directory: string): Promise<string[]> => {
  const entries = await readdir(directory, { withFileTypes: true }); const result: string[] = [];
  for (const entry of entries) { const file = path.join(directory, entry.name); if (entry.isDirectory()) result.push(...await walk(file)); else if (entry.name.endsWith('.md') || entry.name.endsWith('.ipynb')) result.push(file); }
  return result.sort();
};
const files = ['README.md', 'README-ja.md', 'README-zh-Hans.md', 'README-zh-TW.md', 'TRANSLATIONS.md', 'CONTRIBUTING.md', 'LICENSE.txt', 'generate-epub.sh', 'epub-metadata.yaml', ...await walk(path.join(repoDir, 'solutions')), ...await walk(path.join(repoDir, 'resources'))];
const links = (text: string) => { const found = [...text.matchAll(/\[([^\]\n]+)\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)].map(match => ({ label: match[1].replace(/\s+/g, ' ').trim(), url: match[2] })); const seen = new Set<string>(); return found.filter(item => { const key = `${item.label}|${item.url}`; if (seen.has(key)) return false; seen.add(key); return true; }); };
const inventory = [];
for (const relative of files) { const file = path.isAbsolute(relative) ? relative : path.join(repoDir, relative); const name = path.relative(repoDir, file); const text = await readFile(file, 'utf8'); const headings = [...text.matchAll(/^#{1,4} (.+)$/gm)].map(match => match[1]); inventory.push({ file: name, headings, links: links(text), bytes: Buffer.byteLength(text) }); }
await mkdir(outputDir, { recursive: true });
await writeFile(path.join(outputDir, 'source-inventory.json'), JSON.stringify({ source: 'https://github.com/johnlikescarrot/system-design-primer', baseline: 'ae9bbd7b02d90b9866215de185217d33f39ab733', files: inventory }, null, 2) + '\n');
const markdown = `# System Design / Field Manual — source index\n\nAuthoritative source: [johnlikescarrot/system-design-primer](https://github.com/johnlikescarrot/system-design-primer), original work by Donne Martin, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The English README is primary; translations follow it. Links below are preserved from the repository, including external references, so readers can inspect the original material. External content is not claimed as current company architecture.\n\n${inventory.map(item => `## ${item.file}\n\n${item.links.length ? item.links.map(link => `- [${link.label.replace(/\[/g, '\\[').replace(/\]/g, '\\]')}](${link.url})`).join('\n') : 'No Markdown links.'}`).join('\n\n')}\n`;
await writeFile(path.join(outputDir, 'source-index.md'), markdown);
console.log(`Indexed ${inventory.length} source files and ${inventory.reduce((sum, item) => sum + item.links.length, 0)} links.`);
