import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, COLLECTIONS } from '../src/game/catalog.js';
import { validateCatalog } from '../src/game/validate-catalog.js';
import { validateBanks } from '../src/questions/validate-questions.js';

const DEFAULT_FOLDER = fileURLToPath(new URL('../questions', import.meta.url));
const folder = process.argv[2] ? resolve(process.argv[2]) : DEFAULT_FOLDER;

function readBanks() {
    const banks = [];
    const errors = [];
    for (const [category, { levels = [] }] of Object.entries(CATEGORIES)) {
        for (const level of levels) {
            try {
                const text = readFileSync(join(folder, category, `${level}.json`), 'utf8');
                banks.push({ category, level, questions: JSON.parse(text.replace(/^\uFEFF/, '')) });
            } catch (error) {
                const reason = error.code === 'ENOENT' ? 'arquivo ausente' : `JSON inválido ou ilegível (${error.message})`;
                errors.push(`${category}/${level}: ${reason}`);
            }
        }
    }
    return { banks, errors };
}

function printSection(title, lines) {
    console.log(`\n${title}: ${lines.length}`);
    lines.forEach(line => console.log(`  ${line}`));
}

const { banks, errors: readErrors } = readBanks();
const { errors, warnings } = validateBanks(banks);
const allErrors = [...validateCatalog(CATEGORIES, COLLECTIONS), ...readErrors, ...errors];

banks.forEach(({ category, level, questions }) => {
    console.log(`${category}/${level}: ${Array.isArray(questions) ? questions.length : 0}`);
});
printSection('Avisos', warnings);
printSection('Erros', allErrors);
process.exitCode = allErrors.length > 0 ? 1 : 0;
