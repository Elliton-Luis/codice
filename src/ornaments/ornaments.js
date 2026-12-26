import { SYMBOLS } from './symbols.js';

const GOLD = '#D2AC5B';
const LIGHT_GOLD = '#F0D28C';
const DARK_GOLD = '#8E6B2E';
const LEAD = '#16060C';
const WINE = '#7A1D2B';
const JEWELS = ['#A32638', '#2F6690', '#C48A2C', '#3C7A57'];
const PETALS = 12;
const RAYS = 14;
const RAY_TINTS = [['#000', 0.03], ['#fff', 0.2], ['#000', 0.16], ['#fff', 0.09]];
const WINDOW_OUTLINE = 'M5 147 V58 C5 32 27 13 50 4 C73 13 95 32 95 58 V147Z';

let clipCount = 0;

// Só recebe desenhos deste arquivo e valores do catálogo, nunca texto de pergunta.
function createSvg(viewBox, className, content) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = content;
    return svg;
}

export function createRosette() {
    const petals = Array.from({ length: PETALS }, (_, index) => {
        const turn = `transform="rotate(${index * 360 / PETALS})"`;
        const halfTurn = `transform="rotate(${(index + 0.5) * 360 / PETALS})"`;
        return `<path d="M0 -36 C15 -48 17 -72 0 -88 C-17 -72 -15 -48 0 -36Z" ${turn} fill="${JEWELS[index % 4]}" stroke="${GOLD}" stroke-width="1.6"/>
            <path d="M0 -66 C7 -70 7 -77 0 -84 C-7 -77 -7 -70 0 -66Z" ${turn} fill="#fff" opacity=".2"/>
            <circle cy="-86" r="5.5" ${halfTurn} fill="${JEWELS[(index + 2) % 4]}" stroke="${GOLD}" stroke-width="1.3"/>`;
    }).join('');
    return createSvg('-102 -102 204 204', 'rosette', `
        <circle r="99" fill="${LEAD}" stroke="${GOLD}" stroke-width="3"/>
        <circle r="94" fill="none" stroke="${DARK_GOLD}"/>${petals}
        <circle r="31" fill="#5C1522" stroke="${GOLD}" stroke-width="2.4"/>
        <circle r="26" fill="none" stroke="${DARK_GOLD}"/>
        <path d="M-2.6 -19 H2.6 V-7.2 H11.8 V-2 H2.6 V19 H-2.6 V-2 H-11.8 V-7.2 H-2.6Z" fill="${LIGHT_GOLD}"/>`);
}

export function createStainedWindow({ color, symbol }) {
    const clip = `window-clip-${++clipCount}`;
    const edge = turn => `${(50 + 130 * Math.sin(turn)).toFixed(1)} ${(84 - 130 * Math.cos(turn)).toFixed(1)}`;
    const rays = Array.from({ length: RAYS }, (_, index) => {
        const [tint, opacity] = RAY_TINTS[index % RAY_TINTS.length];
        const [from, to] = [index, index + 1].map(step => edge(step / RAYS * 2 * Math.PI));
        return `<path d="M50 84 L${from} L${to}Z" fill="${tint}" fill-opacity="${opacity}" stroke="${LEAD}" stroke-width="1.4"/>`;
    }).join('');
    return createSvg('0 0 100 150', 'stained-window', `
        <defs><clipPath id="${clip}"><path d="${WINDOW_OUTLINE}"/></clipPath></defs>
        <g clip-path="url(#${clip})"><rect width="100" height="150" fill="${color}"/>${rays}
            <circle cx="50" cy="84" r="43" fill="none" stroke="${LEAD}" stroke-width="1.6"/></g>
        <path d="${WINDOW_OUTLINE}" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
        <path d="M10 142 V59 C10 36 29 19 50 10 C71 19 90 36 90 59 V142Z" fill="none" stroke="${GOLD}" stroke-opacity=".45" stroke-width=".8"/>
        <circle cx="50" cy="84" r="29" fill="#1F0A11" stroke="${GOLD}" stroke-width="1.8"/>
        <g transform="translate(50 85)" fill="none" stroke="${LIGHT_GOLD}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${SYMBOLS[symbol] ?? SYMBOLS.cross}</g>
        <circle cx="50" cy="32" r="7" fill="${LIGHT_GOLD}" stroke="${LEAD}" stroke-width="1.4"/>`);
}

export function createDivider() {
    return createSvg('0 0 240 14', 'divider', `
        <path d="M0 7 H104 M136 7 H240" stroke="currentColor"/>
        <path d="M120 0 L126 7 L120 14 L114 7Z M108 5.2 a1.8 1.8 0 1 0 .01 0Z M132 5.2 a1.8 1.8 0 1 0 .01 0Z" fill="currentColor"/>`);
}

export function createCandle() {
    return createSvg('0 0 20 40', 'candle', `
        <path d="M10 0 C15 6 15 11 10 14 C5 11 5 6 10 0Z" fill="#F5B940"/>
        <path d="M10 5 C12 8 12 10 10 12 C8 10 8 8 10 5Z" fill="#FFF3CF"/>
        <path d="M10 13 V18" stroke="${LEAD}" stroke-width="1.5"/>
        <path d="M5 18 H15 V36 H5Z" fill="#F8EED9"/>
        <path d="M5 18 H15 V20 C14 24 12 20 11 21 C9 25 7 20 5 21Z" fill="#fff"/>
        <path d="M1 36 H19 V39 H1Z" fill="${GOLD}"/>`);
}

export function createPageCorners() {
    return ['top-left', 'top-right', 'bottom-right', 'bottom-left'].map(place => createSvg('0 0 46 46', `corner corner-${place}`, `
        <path d="M2 44 V2 H44" fill="none" stroke="${WINE}" stroke-width="2"/>
        <path d="M8 34 C8 18 18 8 34 8 C28 12 26 16 27 21 C22 20 20 22 21 27 C16 26 12 28 8 34Z" fill="${WINE}"/>
        <circle cx="31" cy="15" r="3" fill="#B98A2F"/><circle cx="15" cy="31" r="3" fill="#B98A2F"/>
        <circle cx="12" cy="12" r="3.4" fill="#2C6491"/>`));
}

// Troca cada marcador data-ornament do HTML pelo desenho.
export function placeOrnaments(root = document) {
    const drawings = { rosette: createRosette, divider: createDivider, candle: createCandle };
    root.querySelectorAll('[data-ornament]').forEach(slot => slot.replaceWith(drawings[slot.dataset.ornament]()));
    root.querySelectorAll('.page').forEach(page => page.prepend(...createPageCorners()));
}
