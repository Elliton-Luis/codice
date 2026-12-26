import { sourceCategories } from './catalog.js';

// Devolve a lista de erros do catálogo; lista vazia quer dizer catálogo certo.
export function validateCatalog(categories, collections) {
    const errors = [];
    for (const [id, { levels, includes }] of Object.entries(categories)) {
        if (Boolean(levels) === Boolean(includes)) errors.push(`tema ${id}: use "levels" ou "includes", só um dos dois`);
        for (const source of includes ?? []) {
            if (!categories[source]?.levels) errors.push(`tema ${id}: "${source}" não é um tema com "levels"`);
        }
    }
    for (const [id, collection] of Object.entries(collections)) {
        errors.push(...checkCollection(id, collection, categories));
    }
    const shown = Object.values(collections).flatMap(collection => collection.categories);
    for (const id of Object.keys(categories)) {
        if (!shown.includes(id)) errors.push(`tema ${id}: não está em nenhuma janela`);
    }
    return errors;
}

function checkCollection(id, { categories: members }, categories) {
    const unknown = members.filter(member => !categories[member]);
    if (unknown.length > 0) return [`janela ${id}: tema desconhecido ${unknown.join(', ')}`];
    if (members.length === 0) return [`janela ${id}: sem temas`];
    if (members.length === 1) return [];
    const [whole, ...others] = members;
    const covered = sourceCategories(whole, categories);
    const missing = others.filter(member => !sourceCategories(member, categories).every(source => covered.includes(source)));
    return missing.length > 0 ? [`janela ${id}: o primeiro tema deve incluir ${missing.join(', ')}`] : [];
}
