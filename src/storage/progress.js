const STATS_KEY = 'quizStats';
const OLD_RECORDS_KEY = 'quizWinstreaks';
const RECORDS_KEY = 'codiceRecords';

export function createProgress(storage) {
    const store = createSafeStore(storage);
    return {
        recordAnswer: (category, mode, correct) => recordAnswer(store, `${category}|${mode}`, correct),
        stats: () => readStats(store),
        record: (category, mode, seconds) => readRecord(store, category, mode, seconds),
        bestRecord: (category, mode) => readBestRecord(store, `${category}|${mode}`),
        saveRecord: (category, mode, seconds, correct) => {
            if (correct <= 0 || correct <= readRecord(store, category, mode, seconds)) return false;
            store.write(RECORDS_KEY, { ...store.read(RECORDS_KEY), [recordKey(category, mode, seconds)]: correct });
            return true;
        },
        reset: () => [STATS_KEY, OLD_RECORDS_KEY, RECORDS_KEY].forEach(store.remove)
    };
}

function readStats(store) {
    const entries = Object.entries(store.read(STATS_KEY));
    return Object.fromEntries(entries.filter(([, entry]) => isStatEntry(entry))
        .map(([key, { answered, correct }]) => [key, { answered, correct }]));
}

function recordAnswer(store, key, correct) {
    const entry = readStats(store)[key] ?? { answered: 0, correct: 0 };
    entry.answered++;
    if (correct) entry.correct++;
    store.write(STATS_KEY, { ...store.read(STATS_KEY), [key]: entry });
}

function readRecord(store, category, mode, seconds) {
    const key = recordKey(category, mode, seconds);
    const saved = toCount(store.read(RECORDS_KEY)[key]);
    // Só o Sem Pressão não tem tempo, por isso o recorde antigo vale para ele.
    return mode === 'lite' ? Math.max(saved, toCount(store.read(OLD_RECORDS_KEY)[key])) : saved;
}

function readBestRecord(store, key) {
    const everyTime = Object.entries(store.read(RECORDS_KEY))
        .filter(([saved]) => saved === key || saved.startsWith(`${key}|`))
        .map(([, value]) => toCount(value));
    return Math.max(toCount(store.read(OLD_RECORDS_KEY)[key]), ...everyTime);
}

// Quando o navegador recusa uma chave, ela passa a viver só na memória.
function createSafeStore(storage) {
    const memory = new Map();
    const memoryOnly = new Set();

    return {
        read(key) {
            if (!memoryOnly.has(key)) {
                try {
                    memory.set(key, parseObject(storage.getItem(key)));
                } catch {
                    memoryOnly.add(key);
                }
            }
            return memory.get(key) ?? {};
        },
        write(key, value) {
            memory.set(key, value);
            if (memoryOnly.has(key)) return;
            try {
                storage.setItem(key, JSON.stringify(value));
            } catch {
                memoryOnly.add(key);
            }
        },
        remove(key) {
            memory.delete(key);
            try {
                storage.removeItem(key);
                memoryOnly.delete(key);
            } catch {
                memoryOnly.add(key);
            }
        }
    };
}

function parseObject(text) {
    try {
        const value = JSON.parse(text);
        return isPlainObject(value) ? value : {};
    } catch {
        // Valor corrompido conta como ausente.
        return {};
    }
}

function recordKey(category, mode, seconds) {
    return mode === 'lite' ? `${category}|lite` : `${category}|${mode}|${seconds}`;
}

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value) {
    return Number.isInteger(value) && value >= 0;
}

function toCount(value) {
    return isCount(value) ? value : 0;
}

function isStatEntry(entry) {
    return isPlainObject(entry) && isCount(entry.answered) && isCount(entry.correct);
}
