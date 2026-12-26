export function formatHits(count) {
    return count === 1 ? '1 acerto' : `${count} acertos`;
}

export function formatRecordLabel(record) {
    return record > 0 ? `Recorde: ${formatHits(record)}` : 'Sem recorde ainda';
}

export function showButtonRecord(button, text) {
    let span = button.querySelector('.difficulty-record');
    if (!text) {
        span?.remove();
        return;
    }
    if (!span) {
        span = document.createElement('span');
        span.className = 'difficulty-record';
        button.appendChild(span);
    }
    span.textContent = text;
}
