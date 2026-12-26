export const LEVELS = ['easy', 'medium', 'hard'];
export const LEVEL_LABELS = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

// Um tema tem `levels` (os arquivos dele) ou `includes` (junta outros temas, como "Bíblia toda").
export const CATEGORIES = {
    biblia: { label: 'Bíblia', description: 'Livros, personagens e passagens', color: '#B07A22', symbol: 'book', levels: ['easy', 'medium', 'hard'] },
    santos: { label: 'Santos', description: 'Vidas, virtudes e martírios', color: '#2C6491', symbol: 'saint', levels: ['easy', 'medium', 'hard'] },
    concilios: { label: 'Concílios', description: 'Definições e decisões da Igreja', color: '#98263A', symbol: 'mitre', levels: ['easy', 'medium', 'hard'] },
    heresias: { label: 'Heresias', description: 'Os erros e a resposta da Igreja', color: '#5B4A8C', symbol: 'flame', levels: ['easy', 'medium', 'hard'] },
    historia_toda: { label: 'História toda', description: 'Todos os temas de História', color: '#8A5A2B', symbol: 'scroll', includes: ['concilios', 'heresias'] },
    igreja: { label: 'Igreja', description: 'Missa, sacramentos e estrutura', color: '#357351', symbol: 'church', levels: ['easy', 'medium', 'hard'] }
};

// Janelas da tela inicial. Com um tema só, a janela abre direto a dificuldade.
// Com dois ou mais, o primeiro deve ser o tema "toda", que inclui os outros.
export const COLLECTIONS = {
    biblia: { label: 'Bíblia', description: 'Livros, personagens e passagens', color: '#B07A22', symbol: 'book', categories: ['biblia'] },
    santos: { label: 'Santos', description: 'Vidas, virtudes e martírios', color: '#2C6491', symbol: 'saint', categories: ['santos'] },
    historia: { label: 'História', description: 'Concílios e heresias', color: '#98263A', symbol: 'mitre', categories: ['historia_toda', 'concilios', 'heresias'] },
    igreja: { label: 'Igreja', description: 'Missa, sacramentos e estrutura', color: '#357351', symbol: 'church', categories: ['igreja'] }
};

export const MODES = {
    facil: { label: 'Fácil', levels: ['easy'], timed: true },
    medio: { label: 'Médio', levels: ['medium'], timed: true },
    dificil: { label: 'Difícil', levels: ['hard'], timed: true },
    hardcore: { label: 'Hardcore', levels: ['hard'], timed: true },
    lite: { label: 'Sem Pressão', levels: LEVELS, timed: false }
};

export const CUSTOM_TIME_LIMITS = { min: 10, max: 600 };

// Temas que têm arquivos: o próprio tema, ou os temas que ele inclui.
export function sourceCategories(category, categories = CATEGORIES) {
    if (!Object.hasOwn(categories, category)) return [];
    return categories[category].includes ?? [category];
}

export function availableModes(category, categories = CATEGORIES) {
    const declared = sourceCategories(category, categories).flatMap(source => categories[source].levels);
    return Object.keys(MODES).filter(mode => {
        const { levels } = MODES[mode];
        const isDeclared = level => declared.includes(level);
        // Sem Pressão percorre os níveis que existirem; os outros modos exigem o seu.
        return mode === 'lite' ? levels.some(isDeclared) : levels.every(isDeclared);
    });
}
