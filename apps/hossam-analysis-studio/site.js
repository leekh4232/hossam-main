const choices = document.getElementById('switch');
const buttons = [...choices.children];
function show(chosen) {
  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === chosen));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== chosen;
  }
}
for (const button of buttons) button.addEventListener('click', () => show(button));
choices.hidden = false;
choices.parentElement.classList.add('switched');
show(buttons[0]);
