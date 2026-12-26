export const LEVELS = ['easy', 'medium', 'hard'];
export const LEVEL_LABELS = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

// Um tema tem `levels` (os arquivos dele) ou `includes` (junta outros temas, como "Bíblia toda").
export const CATEGORIES = {
    biblia: { label: 'Bíblia toda', description: 'Todos os temas da Bíblia', color: '#B07A22', symbol: 'book', includes: ['antigo', 'evangelhos', 'paulinas', 'atos'] },
    antigo: { label: 'Antigo Testamento', description: 'Patriarcas, reis e profetas', color: '#98263A', symbol: 'tablets', levels: ['easy', 'medium', 'hard'] },
    novo: { label: 'Novo Testamento', description: 'Evangelhos, cartas e Apocalipse', color: '#2C6491', symbol: 'chalice', includes: ['evangelhos', 'paulinas', 'atos'] },
    evangelhos: { label: 'Evangelhos', description: 'A vida e as palavras de Jesus', color: '#357351', symbol: 'cross', levels: ['easy', 'medium', 'hard'] },
    paulinas: { label: 'Cartas Paulinas', description: 'As cartas de São Paulo', color: '#6A3F86', symbol: 'scroll', levels: ['easy', 'medium', 'hard'] },
    atos: { label: 'Atos e Apocalipse', description: 'Também Hebreus e outras cartas', color: '#B4552A', symbol: 'flame', levels: ['easy', 'medium', 'hard'] },
    santos: { label: 'Todos os Santos', description: 'Todos os temas dos Santos', color: '#2C6491', symbol: 'saint', includes: ['martires', 'doutores', 'religiosos'] },
    martires: { label: 'Apóstolos e Mártires', description: 'Testemunhas de Cristo', color: '#98263A', symbol: 'palm', levels: ['easy', 'medium', 'hard'] },
    doutores: { label: 'Doutores e Papas', description: 'Mestres e pastores da Igreja', color: '#B07A22', symbol: 'book', levels: ['easy', 'medium', 'hard'] },
    religiosos: { label: 'Religiosos e Missionários', description: 'Fundadores e santos do povo', color: '#357351', symbol: 'church', levels: ['easy', 'medium', 'hard'] },
    historia_toda: { label: 'História toda', description: 'Todos os temas de História', color: '#8A5A2B', symbol: 'scroll', includes: ['primitiva', 'concilios', 'heresias'] },
    primitiva: { label: 'Igreja Primitiva', description: 'Mártires, Padres e primeiras comunidades', color: '#2B6E74', symbol: 'fish', levels: ['easy', 'medium', 'hard'] },
    concilios: { label: 'Concílios', description: 'Definições e decisões da Igreja', color: '#98263A', symbol: 'mitre', levels: ['easy', 'medium', 'hard'] },
    heresias: { label: 'Heresias', description: 'Os erros e a resposta da Igreja', color: '#5B4A8C', symbol: 'flame', levels: ['easy', 'medium', 'hard'] },
    igreja: { label: 'Igreja toda', description: 'Todos os temas da Igreja', color: '#357351', symbol: 'church', includes: ['missa', 'vida'] },
    missa: { label: 'Missa e Sacramentos', description: 'A liturgia e os sete sinais', color: '#B07A22', symbol: 'chalice', levels: ['easy', 'medium', 'hard'] },
    vida: { label: 'Fé e Vida da Igreja', description: 'Doutrina, oração e ano litúrgico', color: '#2C6491', symbol: 'flame', levels: ['easy', 'medium', 'hard'] }
};

// Janelas da tela inicial. Com um tema só, a janela abre direto a dificuldade.
// Com dois ou mais, o primeiro deve ser o tema "toda", que inclui os outros.
export const COLLECTIONS = {
    biblia: { label: 'Bíblia', description: 'Livros, personagens e passagens', color: '#B07A22', symbol: 'book', categories: ['biblia', 'antigo', 'novo', 'evangelhos', 'paulinas', 'atos'] },
    santos: { label: 'Santos', description: 'Vidas, virtudes e martírios', color: '#2C6491', symbol: 'saint', categories: ['santos', 'martires', 'doutores', 'religiosos'] },
    historia: { label: 'História', description: 'Igreja primitiva, concílios e heresias', color: '#98263A', symbol: 'mitre', categories: ['historia_toda', 'primitiva', 'concilios', 'heresias'] },
    igreja: { label: 'Igreja', description: 'Missa, sacramentos e vida cristã', color: '#357351', symbol: 'church', categories: ['igreja', 'missa', 'vida'] }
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
