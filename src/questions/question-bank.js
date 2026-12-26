import { CATEGORIES, MODES, sourceCategories } from '../game/catalog.js';

export function createQuestionBank({ fetchJson, categories = CATEGORIES }) {
    const files = new Map();

    function loadFile(path) {
        if (!files.has(path)) {
            const request = Promise.resolve()
                .then(() => fetchJson(path))
                .then(content => requireQuestions(content, path))
                .catch(error => {
                    files.delete(path);
                    throw error;
                });
            files.set(path, request);
        }
        return files.get(path);
    }

    async function load(category, mode) {
        const files = MODES[mode].levels.flatMap(level => sourceCategories(category, categories)
            .filter(source => categories[source].levels.includes(level))
            .map(source => ({ source, level })));
        if (files.length === 0) throw new Error(`Sem banco para ${category} no modo ${mode}`);
        const banks = await Promise.all(files.map(async ({ source, level }) => {
            const questions = await loadFile(`questions/${source}/${level}.json`);
            return questions.map(question => ({ ...question, level, category: source }));
        }));
        return banks.flat();
    }

    return { load };
}

function requireQuestions(content, path) {
    if (!Array.isArray(content) || content.length === 0) throw new Error(`Banco vazio ou inválido: ${path}`);
    return content;
}
