export const HTML2CANVAS = {
    url: 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
    integrity: 'sha384-ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H'
};
const FILE_NAME = 'quiz-biblia-estatisticas.png';

let download = null;

export async function exportStats(totals) {
    fillPrintArea(totals);
    let html2canvas;
    try {
        html2canvas = await loadHtml2canvas();
    } catch {
        alert('Não foi possível gerar a imagem. Verifique sua conexão com a internet.');
        return;
    }
    try {
        const area = document.getElementById('print-area');
        const canvas = await html2canvas(area, { backgroundColor: null, scale: 2, useCORS: true, logging: false });
        const link = document.createElement('a');
        link.download = FILE_NAME;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch {
        alert('Não foi possível gerar a imagem.');
    }
}

// Uma falha não fica guardada: o próximo clique baixa de novo.
function loadHtml2canvas() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    download ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const fail = () => {
            script.remove();
            download = null;
            reject(new Error('html2canvas indisponível'));
        };
        script.src = HTML2CANVAS.url;
        script.integrity = HTML2CANVAS.integrity;
        script.crossOrigin = 'anonymous';
        script.addEventListener('load', () => (window.html2canvas ? resolve(window.html2canvas) : fail()));
        script.addEventListener('error', fail);
        document.head.append(script);
    });
    return download;
}

function fillPrintArea({ rows, totalAnswered, totalCorrect, totalRate, maxRecord }) {
    const toggle = (id, hidden) => document.getElementById(id).classList.toggle('hidden', hidden);
    const write = (id, text) => {
        document.getElementById(id).textContent = text;
    };
    toggle('print-empty', totalAnswered > 0);
    toggle('print-content', totalAnswered === 0);
    toggle('print-table', totalAnswered === 0);
    toggle('print-stat-correct', totalCorrect === 0);
    toggle('print-stat-rate', totalRate === 0);
    toggle('print-stat-streak', maxRecord === 0);
    write('print-total-answered', totalAnswered);
    write('print-total-correct', totalCorrect);
    write('print-hit-rate', `${totalRate}%`);
    write('print-max-streak', maxRecord);
    write('print-date', new Date().toLocaleDateString('pt-BR'));
    const answeredRows = rows.filter(row => row.answered > 0);
    document.getElementById('print-table-body').replaceChildren(...answeredRows.map(createPrintRow));
}

function createPrintRow({ categoryLabel, modeLabel, answered, correct, rate }) {
    const row = document.createElement('tr');
    for (const value of [categoryLabel, modeLabel, answered, correct, `${rate}%`]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
    }
    return row;
}
