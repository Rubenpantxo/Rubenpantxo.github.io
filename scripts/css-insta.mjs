#!/usr/bin/env node
// Compila el Tailwind del Instagram Downloader y lo mete en el
// <style id="tailwind"> de apps/instagram-downloader/index_insta_down.html.
// Uso: npm run css:insta
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const HTML = 'apps/instagram-downloader/index_insta_down.html';
const CSS = 'CSS';
const tmp = path.join(CSS, `.tailwind-insta-${process.pid}.css`);
const fuente = path.join(CSS, `.tailwind-insta-${process.pid}.html`);
const entrada = path.join(CSS, `.tailwind-insta-${process.pid}.entrada.css`);
const html = fs.readFileSync(HTML, 'utf8');
const patron = /<style id="tailwind">[\s\S]*?<\/style>/;
if (!patron.test(html)) throw new Error('No encuentro <style id="tailwind"> en ' + HTML);

try {
    fs.writeFileSync(fuente, html.replace(patron, ''));
    const cssEntrada = fs.readFileSync(path.join(CSS, 'tailwind.insta.entrada.css'), 'utf8');
    fs.writeFileSync(entrada, cssEntrada + `\n@source "./${path.basename(fuente)}";\n`);
    execSync(`npx --no-install tailwindcss -i "${entrada}" -o "${tmp}" --minify`, { stdio: 'inherit' });
    const css = fs.readFileSync(tmp, 'utf8').trim();
    fs.writeFileSync(HTML, html.replace(patron, () => '<style id="tailwind">' + css + '</style>'));
    console.log('Tailwind incrustado: ' + Math.round(css.length / 1024) + ' KB');
} finally {
    for (const archivo of [tmp, fuente, entrada]) fs.rmSync(archivo, { force: true });
}
