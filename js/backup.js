// Depende de: DB (js/db.js)
const Backup = (() => {
  const COLECOES = [
    'contas', 'gastos', 'mercado_itens', 'mercado_config', 'eventos', 'painel_config',
  ];

  function _hojeStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function exportar() {
    const dados = {};
    COLECOES.forEach(col => { dados[col] = DB.listar(col); });

    const payload = JSON.stringify({
      versao:      1,
      exportadoEm: new Date().toISOString(),
      dados,
    }, null, 2);

    const blob = new Blob([payload], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `familia-backup-${_hojeStr()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importar(arquivo, onConcluido) {
    const reader = new FileReader();

    reader.onload = e => {
      let payload;
      try {
        payload = JSON.parse(e.target.result);
      } catch {
        onConcluido({ ok: false, msg: 'Arquivo inválido — não é um JSON válido.' });
        return;
      }

      if (!payload.dados || !payload.versao) {
        onConcluido({ ok: false, msg: 'Arquivo não reconhecido. Use um backup exportado por este app.' });
        return;
      }

      const confirmado = window.confirm(
        'Isso vai substituir TODOS os dados atuais com os dados do backup.\n\nContinuar?'
      );
      if (!confirmado) { onConcluido({ ok: false, msg: '' }); return; }

      COLECOES.forEach(col => {
        const itens = payload.dados[col];
        if (!Array.isArray(itens)) return;
        DB.listar(col).forEach(i => DB.remover(col, i.id));
        itens.forEach(i => DB.salvar(col, i));
      });

      const dataBackup = payload.exportadoEm?.slice(0, 10) || '?';
      onConcluido({ ok: true, msg: `Dados importados com sucesso! (backup de ${dataBackup})` });
    };

    reader.onerror = () => onConcluido({ ok: false, msg: 'Erro ao ler o arquivo.' });
    reader.readAsText(arquivo);
  }

  return { exportar, importar };
})();
