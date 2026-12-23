/* All timing estimates stay on this page. */
(() => {
    const planner = document.querySelector('[data-timing]');
    if (!planner) return;
    const inputs = [...planner.querySelectorAll('input')];
    const output = planner.querySelector('output');
    const clock = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    function update() {
        if (inputs.some(input => !input.validity.valid)) {
            output.textContent = 'Enter a whole number in each range.';
            return;
        }
        const [first, second, extra] = inputs.map(input => input.valueAsNumber);
        if (planner.dataset.timing === 'montage') {
            output.textContent = clock(first * second + extra) + ' estimated runtime';
        } else if (planner.dataset.timing === 'ceremony') {
            output.textContent = 'First step at ' + clock(first) + ' · Chuppah at ' + clock(first + second) +
                ' · Music ends at ' + clock(first + second + extra);
        } else if (planner.dataset.timing === 'reception') {
            output.textContent = 'First dance at ' + clock(first) + ' · Invite guests at ' + clock(first + second) +
                ' · Next track at ' + clock(first + second + extra);
        } else {
            output.textContent = 'Doors at ' + clock(first) + ' · Dance floor at ' + clock(first + second) +
                ' · Next track at ' + clock(first + second + extra);
        }
    }
    planner.addEventListener('input', update);
    update();
    planner.hidden = false;
})();
