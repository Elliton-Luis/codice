const OPTION_COUNT = 4;
const LONG_ANSWER_RATIO = 1.5;
// Acima destes tamanhos, o texto não cabe com folga nas telas pequenas.
const MAX_LENGTHS = { question: 260, explanation: 270, reference: 150 };
const MAX_OPTION_LENGTH = 130;
const TEXT_FIELDS = ['question', 'explanation', 'reference'];

export function validateBanks(banks) {
    const report = { errors: [], warnings: [] };
    const seen = { ids: new Map(), questions: new Map() };
    for (const { category, level, questions } of banks) {
        const bankName = `${category}/${level}`;
        if (!Array.isArray(questions) || questions.length === 0) {
            report.errors.push(`${bankName}: banco vazio ou que não é lista`);
            continue;
        }
        questions.forEach((question, index) => checkQuestion(question, { bankName, index, seen, report }));
    }
    return report;
}

function checkQuestion(question, { bankName, index, seen, report }) {
    if (typeof question !== 'object' || question === null) {
        report.errors.push(`${bankName} posição ${index + 1}: a pergunta não é um objeto`);
        return;
    }
    const where = `${bankName} id ${question.id ?? `ausente (posição ${index + 1})`}`;
    const fail = message => report.errors.push(`${where}: ${message}`);
    checkFields(question, fail);
    checkRepeated(question, { where, seen, fail });
    if (isLongAnswer(question)) {
        report.warnings.push(`${where}: a resposta certa é muito maior que as opções erradas`);
    }
}

function checkFields({ id, options, answer, ...question }, fail) {
    for (const field of TEXT_FIELDS) {
        if (!isFilledText(question[field])) fail(`campo "${field}" ausente ou vazio`);
        else if (question[field].length > MAX_LENGTHS[field]) fail(`campo "${field}" passa de ${MAX_LENGTHS[field]} letras`);
    }
    if (!Number.isInteger(id) || id < 1) fail('"id" deve ser um inteiro positivo');
    if (!Number.isInteger(answer) || answer < 0 || answer >= OPTION_COUNT) fail('"answer" deve ser um inteiro de 0 a 3');
    if (!hasValidOptions(options)) {
        fail(`"options" deve ter exatamente ${OPTION_COUNT} textos preenchidos`);
    } else if (new Set(options.map(normalize)).size < options.length) {
        fail('há opções iguais');
    }
    if (hasValidOptions(options) && options.some(option => option.length > MAX_OPTION_LENGTH)) {
        fail(`há opção com mais de ${MAX_OPTION_LENGTH} letras`);
    }
}

function checkRepeated({ id, question }, { where, seen, fail }) {
    if (Number.isInteger(id)) {
        if (seen.ids.has(id)) fail(`"id" repetido, já usado em ${seen.ids.get(id)}`);
        else seen.ids.set(id, where);
    }
    if (!isFilledText(question)) return;
    const text = normalize(question);
    if (seen.questions.has(text)) fail(`pergunta repetida, já existe em ${seen.questions.get(text)}`);
    else seen.questions.set(text, where);
}

function isLongAnswer({ options, answer }) {
    if (!hasValidOptions(options) || !options[answer]) return false;
    const wrongLengths = options.filter((_, index) => index !== answer).map(option => option.trim().length);
    return options[answer].trim().length >= LONG_ANSWER_RATIO * Math.max(...wrongLengths);
}

function isFilledText(value) {
    return typeof value === 'string' && value.trim() !== '';
}

function hasValidOptions(options) {
    return Array.isArray(options) && options.length === OPTION_COUNT && options.every(isFilledText);
}

function normalize(text) {
    return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
}
