// A prompt belongs to one browser tab and can be used only once.
export function prepareInstall(win, nav, get) {
  const area = get('install'), button = get('install-app');
  const help = get('install-help'), status = get('install-status');
  if (nav.standalone || ['standalone','minimal-ui','fullscreen'].some(
    mode => win.matchMedia?.('(display-mode: ' + mode + ')').matches)) return;

  let pending, installed = false;
  area.hidden = false;
  function showHelp(open) {
    help.hidden = !open;
    button.setAttribute('aria-expanded',String(open));
  }
  function message(text) {
    status.textContent = text;
    status.hidden = !text;
  }
  function complete() {
    installed = true;
    pending = null;
    button.hidden = true;
    showHelp(false);
    message('Countdown installed.');
  }
  win.addEventListener('appinstalled',complete);
  win.addEventListener('beforeinstallprompt',event => {
    if (installed || typeof event.prompt !== 'function') return;
    event.preventDefault();
    pending = event;
    if (!help.hidden) {
      showHelp(false);
      message('Your browser is ready. Tap Install Countdown again.');
    }
  });
  button.onclick = async () => {
    if (installed || button.disabled) return;
    message('');
    const prompt = pending;
    if (!prompt && typeof nav.install !== 'function') {
      showHelp(help.hidden);
      return;
    }
    // Call the browser directly in the tap. A second event may arrive while we wait.
    pending = null;
    showHelp(false);
    button.disabled = true;
    try {
      if (prompt) {
        const result = await prompt.prompt();
        const choice = result ?? await prompt.userChoice;
        if (!installed && choice?.outcome === 'accepted') {
          button.hidden = true;
          message('Installation requested.');
        }
      } else {
        await nav.install();
        complete();
      }
    } catch {
      if (!installed && !pending) showHelp(true);
    } finally {
      button.disabled = false;
    }
  };
}
