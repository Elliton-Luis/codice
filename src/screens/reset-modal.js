export function createResetModal({ onConfirm }) {
    const modal = document.getElementById('reset-modal');
    const openButton = document.getElementById('reset-stats-btn');
    const cancelButton = document.getElementById('reset-cancel-btn');
    const confirmButton = document.getElementById('reset-confirm-btn');

    function handleKey(event) {
        if (event.key === 'Escape') {
            close();
        } else if (event.key === 'Tab') {
            // Só há dois botões: o Tab alterna entre eles e não sai do modal.
            event.preventDefault();
            (document.activeElement === cancelButton ? confirmButton : cancelButton).focus();
        }
    }

    function open() {
        modal.classList.remove('hidden');
        document.addEventListener('keydown', handleKey);
        cancelButton.focus();
    }

    function close() {
        modal.classList.add('hidden');
        document.removeEventListener('keydown', handleKey);
        openButton.focus();
    }

    openButton.addEventListener('click', open);
    cancelButton.addEventListener('click', close);
    modal.addEventListener('click', event => {
        if (event.target === modal) close();
    });
    confirmButton.addEventListener('click', () => {
        onConfirm();
        close();
    });
}
