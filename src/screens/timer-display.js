const WARNING_SECONDS = 5;
const BONUS_FLASH_MS = 1000;

// Cronômetro do cabeçalho, usado pela tela da partida.
export function createTimerDisplay() {
    const timer = document.querySelector('.timer');
    const display = document.getElementById('cronometer-display');
    const bonus = document.getElementById('time-bonus');
    let flashTimeout;

    function showTime(seconds) {
        display.textContent = `${seconds}s`;
        timer.classList.toggle('warning', seconds <= WARNING_SECONDS);
    }

    function reset({ timed, seconds }) {
        timer.classList.toggle('hidden', !timed);
        bonus.classList.add('hidden');
        clearTimeout(flashTimeout);
        display.classList.remove('cronometer-bonus');
        if (timed) showTime(seconds);
    }

    function showBonus(extraSeconds) {
        bonus.textContent = `+${extraSeconds}s`;
        bonus.classList.remove('hidden');
        // Reinicia a animação quando dois bônus chegam em sequência.
        bonus.style.animation = 'none';
        void bonus.offsetWidth;
        bonus.style.animation = '';
        display.classList.add('cronometer-bonus');
        clearTimeout(flashTimeout);
        flashTimeout = setTimeout(() => {
            display.classList.remove('cronometer-bonus');
            bonus.classList.add('hidden');
        }, BONUS_FLASH_MS);
    }

    return { reset, showTime, showBonus };
}
