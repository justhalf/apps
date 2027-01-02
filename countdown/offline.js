// All network and storage work happens off the main interaction path.
function timed(promise, ms = 15000) {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(Error('Timeout')), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function ask(worker, action) {
  const channel = new MessageChannel();
  return timed(new Promise(resolve => {
    channel.port1.onmessage = e => resolve(e.data);
    worker.postMessage(action, [channel.port2]);
  })).finally(() => channel.port1.close());
}

export function prepareOffline(scope, canReload) {
  const get = id => document.getElementById(id);
  const status = get('ready'), note = get('notice'), apply = get('apply'), check = get('check');
  const version = get('version').textContent;
  let sw;
  try { sw = navigator.serviceWorker; } catch {}
  let reg, ready = false, applying = false, changed = false, fallback;
  function message(text) {
    note.textContent = text;
    note.hidden = !text;
  }
  function render() {
    status.textContent = changed ? 'Version changed' : ready ? 'Ready offline' : 'Offline setup incomplete';
    status.classList.toggle('ok', ready);
    check.textContent = ready ? 'Check for updates' : 'Retry offline setup';
    check.hidden = changed;
    apply.hidden = !reg?.waiting && !changed;
    apply.textContent = changed ? 'Reopen updated app' : 'Update & reopen';
    get('settings').classList.toggle('alert', !apply.hidden || !ready);
  }
  if (!sw || !window.isSecureContext) {
    status.textContent = 'Offline mode unavailable';
    message('Open via HTTPS or localhost in a browser with service workers.');
    check.hidden = true;
    return;
  }

  function watch(worker) {
    if (!worker) return;
    worker.onstatechange = () => {
      if (worker.state === 'installed') {
        if (reg.active) message('An update is ready. Reopen when you finish.');
        setTimeout(render, 50);
      } else if (worker.state === 'redundant' && reg.active !== worker) {
        message('Download incomplete. Reconnect and check again.');
        render();
      } else if (worker.state === 'activated') worker.onstatechange = null;
    };
  }

  async function connect() {
    try {
      reg = await sw.register('./sw.js', {scope: './', updateViaCache: 'none'});
    } catch (err) {
      // An installed app may be starting with all radios off.
      reg = await sw.getRegistration(scope.href);
      if (reg?.scope !== scope.href || !reg.active) throw err;
    }
    reg.onupdatefound = () => watch(reg.installing);
    watch(reg.installing);
    if (!reg.active) await sw.ready;
    if (reg.scope !== scope.href || !reg.active) throw Error('Wrong scope');
    return reg.active;
  }

  async function verify(manual = false) {
    if (check.disabled || applying) return;
    check.disabled = true;
    status.textContent = 'Checking offline files…';
    message('');
    try {
      const worker = await timed(connect());
      const result = await ask(worker, 'check');
      changed = result.version !== version;
      ready = result.ready && !changed;
      if (changed) message('A different version is active. Reopen when you finish.');
      if (manual && !changed && !reg.waiting && !reg.installing) {
        try {
          await timed(reg.update());
          if (!reg.installing && !reg.waiting && ready) message('No update found.');
        } catch { message('Could not check for updates. Try again when online.'); }
      }
    } catch { ready = false; }
    check.disabled = false;
    render();
  }

  sw.addEventListener('controllerchange', () => {
    if (applying) {
      clearTimeout(fallback);
      applying = apply.disabled = false;
      if (canReload()) { location.reload(); return; }
      changed = true;
      ready = false;
      message('Update installed. Reopen when you finish.');
      render();
    } else if (reg?.active && !reg.installing) {
      // Another window can choose to update. Leave this window undisturbed.
      ask(reg.active, 'check').then(result => {
        if (result.version === version) return;
        changed = true;
        ready = false;
        message('Another window updated this app. Reopen when you finish.');
        render();
      }).catch(() => {});
    }
  });

  function cancelUpdate() {
    clearTimeout(fallback);
    applying = apply.disabled = false;
    message('Could not reopen. Check the connection and try again.');
    render();
  }
  apply.onclick = async () => {
    if (applying || !canReload()) return;
    if (changed) { location.reload(); return; }
    if (!reg?.waiting) { verify(); return; }
    applying = apply.disabled = true;
    fallback = setTimeout(cancelUpdate, 18000);
    try {
      if (!(await ask(reg.waiting, 'apply')).ready) cancelUpdate();
    } catch { cancelUpdate(); }
  };
  check.onclick = () => verify(true);
  window.addEventListener('online', () => { if (!ready) verify(); });
  verify();
}
