export function createClock({ seconds, now }) {
    let endsAt = now() + seconds * 1000;
    let pausedMilliseconds = null;

    return {
        remaining() {
            const milliseconds = pausedMilliseconds ?? endsAt - now();
            return Math.max(0, Math.ceil(milliseconds / 1000));
        },
        pause() {
            if (pausedMilliseconds === null) pausedMilliseconds = endsAt - now();
        },
        resume() {
            if (pausedMilliseconds === null) return;
            endsAt = now() + pausedMilliseconds;
            pausedMilliseconds = null;
        },
        add(extraSeconds) {
            if (pausedMilliseconds === null) endsAt += extraSeconds * 1000;
            else pausedMilliseconds += extraSeconds * 1000;
        }
    };
}
