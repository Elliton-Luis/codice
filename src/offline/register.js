import { CATEGORIES } from '../game/catalog.js';
import { HTML2CANVAS } from '../screens/stats-export.js';

// Liga o modo sem internet. Se o navegador recusar, o jogo segue só com internet.
export function registerOffline() {
    if (!('serviceWorker' in navigator)) return;
    const start = async () => {
        try {
            await navigator.serviceWorker.register('service-worker.js');
            const { active } = await navigator.serviceWorker.ready;
            active.postMessage({ store: filesToStore() });
        } catch (error) {
            console.warn('Jogo sem modo offline:', error);
        }
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
}

// Os arquivos desta visita chegaram antes do service worker, por isso vão numa lista.
function filesToStore() {
    const loaded = performance.getEntriesByType('resource')
        .map(({ name }) => name)
        .filter(name => name.startsWith(location.origin));
    const banks = Object.entries(CATEGORIES)
        .flatMap(([id, { levels = [] }]) => levels.map(level => `questions/${id}/${level}.json`));
    const others = ['./', 'manifest.webmanifest', 'img/icons/icon-192.png', HTML2CANVAS.url];
    return [...new Set([...loaded, ...banks, ...others].map(path => new URL(path, document.baseURI).href))];
}
