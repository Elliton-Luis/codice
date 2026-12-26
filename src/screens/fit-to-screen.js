const BASE_ROOT = 16;
const MIN_ROOT = 4;
// Só telas muito baixas ou estreitas usam os valores abaixo de 1.
const TEXT_FLOORS = [1, 0.9, 0.8, 0.7, 0.6, 0.5];
const MAX_ROOT = 30;
const SEARCH_STEPS = 7;
const REFERENCE = { portrait: [390, 740], landscape: [1080, 640] };

const pageStarts = new WeakMap();
let current = null;
let scheduled = false;

// Acha o maior tamanho em que a tela visível cabe na janela. A unidade de tudo é o rem.
export function fitScreen(screen = current) {
    if (!screen) return;
    current = screen;
    const base = baseRoot();
    const items = pageItems(screen);
    for (const floor of TEXT_FLOORS) {
        document.documentElement.style.setProperty('--floor', floor);
        const allFits = items.length === 0 ? shrinkUntilFits(screen, base, MIN_ROOT) : fitPages(screen, items, base);
        if (allFits) return;
    }
}

export function watchWindow() {
    const refit = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            fitScreen();
        });
    };
    window.addEventListener('resize', refit);
    document.fonts?.ready.then(refit);
    document.querySelectorAll('.pager').forEach(pager => {
        pager.querySelector('.pager-previous').addEventListener('click', () => turnPage(-1));
        pager.querySelector('.pager-next').addEventListener('click', () => turnPage(1));
    });
}

function baseRoot() {
    const { innerWidth: width, innerHeight: height } = window;
    const [referenceWidth, referenceHeight] = REFERENCE[width > height ? 'landscape' : 'portrait'];
    return Math.min(MAX_ROOT, BASE_ROOT * Math.min(width / referenceWidth, height / referenceHeight));
}

function setRoot(size) {
    document.documentElement.style.fontSize = `${size}px`;
}

function fits(screen) {
    return screen.scrollHeight <= screen.clientHeight + 1 && screen.scrollWidth <= screen.clientWidth + 1;
}

function shrinkUntilFits(screen, largest, smallest) {
    setRoot(largest);
    if (fits(screen)) return true;
    let [low, high] = [Math.min(smallest, largest), largest];
    for (let step = 0; step < SEARCH_STEPS; step++) {
        const middle = (low + high) / 2;
        setRoot(middle);
        if (fits(screen)) low = middle;
        else high = middle;
    }
    setRoot(low);
    return fits(screen);
}

function pageItems(screen) {
    return [...screen.querySelectorAll('[data-page-item]')].filter(item => !item.classList.contains('hidden'));
}

function showItems(screen, items, visible) {
    items.forEach(item => item.classList.toggle('off-page', !visible.includes(item)));
    screen.querySelectorAll('[data-page-group]').forEach(group => {
        group.classList.toggle('off-page', !group.querySelector('[data-page-item]:not(.off-page):not(.hidden)'));
    });
}

function fitPages(screen, items, base) {
    const pager = screen.querySelector('.pager');
    const smallestReadable = base * Number(screen.dataset.fitFloor);
    pager.classList.add('hidden');
    showItems(screen, items, items);
    if (shrinkUntilFits(screen, base, smallestReadable)) return true;
    pager.classList.remove('hidden');
    let root = smallestReadable;
    let pages = splitPages(screen, items, root);
    while (!pages && root > MIN_ROOT) {
        root = Math.max(MIN_ROOT, root * 0.9);
        pages = splitPages(screen, items, root);
    }
    showPage(screen, items, pages ?? items.map(item => [item]));
    return pages !== null;
}

// Devolve null se um item sozinho não cabe neste tamanho.
function splitPages(screen, items, root) {
    setRoot(root);
    const pages = [[]];
    for (const item of items) {
        const page = pages.at(-1);
        showItems(screen, items, [...page, item]);
        if (fits(screen)) {
            page.push(item);
            continue;
        }
        if (page.length === 0) return null;
        pages.push([item]);
        showItems(screen, items, [item]);
        if (!fits(screen)) return null;
    }
    return pages;
}

function showPage(screen, items, pages) {
    const pager = screen.querySelector('.pager');
    const start = pageStarts.get(screen);
    const index = Math.max(0, pages.findIndex(page => page.includes(start)));
    showItems(screen, items, pages[index]);
    pager.querySelector('.pager-status').textContent = `Página ${index + 1} de ${pages.length}`;
    pager.querySelector('.pager-previous').disabled = index === 0;
    pager.querySelector('.pager-next').disabled = index === pages.length - 1;
    pager.turn = step => {
        const next = pages[index + step];
        if (!next) return;
        pageStarts.set(screen, next[0]);
        showPage(screen, items, pages);
    };
}

function turnPage(step) {
    current?.querySelector('.pager').turn?.(step);
}

export function goToFirstPage(screen) {
    pageStarts.delete(screen);
}
