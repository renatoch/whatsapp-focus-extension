(() => {
  'use strict';
  const input = document.getElementById('archive');
  const status = document.getElementById('zip-status');
  const actions = document.getElementById('zip-actions');
  let result = null, url = null, generation = 0;
  function clearUrl() {
    if (url) URL.revokeObjectURL(url);
    url = null;
  }
  function clearResult() {
    actions.hidden = true;
    result = null;
    clearUrl();
  }
  const decode = bytes => new TextDecoder('utf-8', {fatal:true, ignoreBOM:true}).decode(bytes);
  input.addEventListener('change', async () => {
    const token = ++generation;
    clearResult();
    const file = input.files?.[0];
    if (!file) { status.textContent = 'Selecione um ZIP. O original será mantido.'; return; }
    status.textContent = 'Extraindo localmente…';
    try {
      if (file.size > MirrorZipMarkdown.MAX_ZIP) throw new Error('ZIP maior que 64 MB.');
      const buffer = await file.arrayBuffer();
      if (token !== generation) return;
      const {bytes} = await MirrorZipMarkdown.extractMarkdown(buffer, file.name);
      if (token !== generation) return;
      let markdown;
      try { markdown = decode(bytes); }
      catch (_) { throw new Error('Não foi possível ler o Markdown em UTF-8.'); }
      result = {bytes, markdown};
      actions.hidden = false;
      status.textContent = 'chat.md pronto para baixar.';
    } catch (error) {
      if (token !== generation) return;
      status.textContent = error.message || 'Não foi possível processar o ZIP.';
    }
    finally { if (token === generation) input.value = ''; }
  });
  for (const [id, removeNames, removeDates] of [
    ['extract-only', false, false],
    ['replace-names', true, false],
    ['replace-names-and-dates', true, true],
    ['remove-dates', false, true],
  ]) {
    document.getElementById(id).addEventListener('click', () => {
      if (!result) return;
      const data = removeNames || removeDates
        ? MirrorMarkdownPseudonyms.pseudonymizeMarkdown(result.markdown, {removeNames, removeDates})
        : result.bytes;
      clearUrl();
      url = URL.createObjectURL(new Blob([data], {type:'text/markdown;charset=utf-8'}));
      const save = document.createElement('a');
      save.href = url;
      save.download = 'chat.md';
      save.click();
      status.textContent = 'Download solicitado. Confira a pasta de downloads; o ZIP original foi mantido.';
    });
  }
  window.addEventListener('pagehide', () => { generation += 1; clearResult(); });
})();
