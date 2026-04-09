// =============================================
// TEMA CLARO / ESCURO
// =============================================
const iconLua = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
const iconSol = `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`;

function toggleTheme() {
  const dark = document.body.classList.toggle('dark');
  localStorage.setItem('tema', dark ? 'dark' : 'light');
  atualizarIconeTema(dark);
}

function atualizarIconeTema(dark) {
  const icon = document.getElementById('icon-theme');
  if (icon) icon.innerHTML = dark ? iconSol : iconLua;
}

// Aplica tema salvo ao carregar
(function() {
  const temaSalvo = localStorage.getItem('tema');
  if (temaSalvo === 'dark') {
    document.body.classList.add('dark');
    document.addEventListener('DOMContentLoaded', () => atualizarIconeTema(true));
  }
})();

// =============================================
// DETECTAR FABRICANTE PELA SN
// =============================================
function detectarFabricante(sn) {
  const s = sn.toUpperCase();
  if (s.startsWith('ZTEG'))  return 'ZTE';
  if (s.startsWith('ALCL'))  return 'Nokia';
  if (s.startsWith('HWTC'))  return 'Huawei';
  return 'Desconhecido';
}

// =============================================
// ESTADO
// =============================================
const state = {
  onts: [
    { sn: 'ZTEGCFA00001', fabricante: 'ZTE',    status: 'estoque',   tecnico: null, cliente: null },
    { sn: 'ZTEGCFA00002', fabricante: 'ZTE',    status: 'estoque',   tecnico: null, cliente: null },
    { sn: 'ZTEGCFA00003', fabricante: 'ZTE',    status: 'tecnico',   tecnico: 'Carlos Silva', cliente: null },
    { sn: 'ALCLFCC00001', fabricante: 'Nokia',  status: 'estoque',   tecnico: null, cliente: null },
    { sn: 'ALCLFCC00002', fabricante: 'Nokia',  status: 'tecnico',   tecnico: 'Marcos Lima', cliente: null },
    { sn: 'ALCLFCC00003', fabricante: 'Nokia',  status: 'instalada', tecnico: 'Carlos Silva', cliente: 'Cliente #1042' },
    { sn: 'HWTC544315C001', fabricante: 'Huawei', status: 'estoque', tecnico: null, cliente: null },
    { sn: 'HWTC544315C002', fabricante: 'Huawei', status: 'instalada', tecnico: 'Rafael Souza', cliente: 'Cliente #1087' },
  ],
  tecnicos: ['Carlos Silva', 'Marcos Lima', 'Rafael Souza', 'João Pereira'],

  // entrada em lote
  entradaBuffer: [],

  // modal
  modalMode: null,
  modalSNs: [],
};

// =============================================
// HELPERS
// =============================================
function initials(nome) {
  return nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}
function porStatus(s) { return state.onts.filter(o => o.status === s); }
function porTecnico(nome) { return state.onts.filter(o => o.tecnico === nome && o.status === 'tecnico'); }

// =============================================
// RENDER PRINCIPAL
// =============================================
function render() {
  const estoque   = porStatus('estoque');
  const tecnicos  = porStatus('tecnico');
  const instaladas = porStatus('instalada');

  document.getElementById('total-estoque').textContent = estoque.length;
  document.getElementById('total-tec').textContent     = tecnicos.length;
  document.getElementById('total-inst').textContent    = instaladas.length;

  renderEstoque(estoque);
  renderTecnicos();
  renderInstaladas(instaladas);
}

function renderEstoque(onts) {
  const el = document.getElementById('stock-list');
  if (!onts.length) {
    el.innerHTML = '<div class="empty">Nenhuma ONT em estoque</div>';
    return;
  }
  el.innerHTML = onts.map(o => `
    <div class="stock-row">
      <div>
        <div class="stock-sn">${o.sn}</div>
        <div class="stock-fab">${o.fabricante}</div>
      </div>
      <span class="badge green">Disponível</span>
    </div>
  `).join('');
}

function renderTecnicos() {
  const tg = document.getElementById('tec-grid');
  tg.innerHTML = state.tecnicos.map((nome, i) => {
    const onts = porTecnico(nome);
    return `
      <div class="tec-card">
        <div class="tec-head">
          <div class="avatar">${initials(nome)}</div>
          <div>
            <div class="tec-name">${nome}</div>
            <div class="tec-total">${onts.length} aparelho${onts.length !== 1 ? 's' : ''}</div>
          </div>
        </div>
        <div class="tec-onts">
          ${onts.length
            ? onts.map(o => `
                <div class="ont-row">
                  <span class="ont-sn">${o.sn}</span>
                  <span class="ont-fab">${o.fabricante}</span>
                </div>`).join('')
            : '<span class="tec-empty">Sem ONTs</span>'
          }
        </div>
        <div class="tec-actions">
          <button class="btn btn-sm primary" onclick="openModalTec('saida', ${i})">+ Dar saída</button>
          <button class="btn btn-sm" onclick="openModalTec('instalar', ${i})">Instalar</button>
          <button class="btn btn-sm" onclick="openModalTec('devolver', ${i})">Devolver</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderInstaladas(onts) {
  const el = document.getElementById('inst-list');
  document.getElementById('inst-count').textContent = `${onts.length} aparelhos`;
  if (!onts.length) {
    el.innerHTML = '<div class="empty">Nenhuma ONT instalada ainda</div>';
    return;
  }
  el.innerHTML = onts.map(o => `
    <div class="inst-row">
      <div>
        <div class="inst-sn">${o.sn}</div>
        <div class="inst-meta">${o.cliente} · ${o.fabricante} · ${o.tecnico}</div>
      </div>
      <span class="badge amber">Instalada</span>
    </div>
  `).join('');
}

// =============================================
// TELA DE ENTRADA EM LOTE
// =============================================
function abrirEntrada() {
  state.entradaBuffer = [];
  document.getElementById('entrada-input').value = '';
  document.getElementById('entrada-lista').innerHTML = '';
  document.getElementById('entrada-overlay').classList.add('open');
  document.getElementById('entrada-input').focus();
}

function fecharEntrada() {
  document.getElementById('entrada-overlay').classList.remove('open');
}

// Cada vez que o bipador pula uma linha (Enter), adiciona a SN
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('entrada-input');
  if (input) {
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const sn = this.value.trim().toUpperCase();
        if (!sn) return;
        adicionarSNBuffer(sn);
        this.value = '';
      }
    });
  }

  document.getElementById('entrada-overlay').addEventListener('click', function(e) {
    if (e.target === this) fecharEntrada();
  });
  document.getElementById('modal-overlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
  });

  render();
});

function adicionarSNBuffer(sn) {
  // Checar duplicata no buffer
  if (state.entradaBuffer.find(o => o.sn === sn)) {
    showToast('SN já adicionada nessa entrada: ' + sn, true);
    return;
  }
  // Checar se já existe no sistema
  if (state.onts.find(o => o.sn === sn)) {
    showToast('SN já cadastrada no sistema: ' + sn, true);
    return;
  }
  const fabricante = detectarFabricante(sn);
  state.entradaBuffer.push({ sn, fabricante });
  renderBuffer();
}

function removerDoBuffer(sn) {
  state.entradaBuffer = state.entradaBuffer.filter(o => o.sn !== sn);
  renderBuffer();
}

function renderBuffer() {
  const el = document.getElementById('entrada-lista');
  const btn = document.getElementById('btn-confirmar-entrada');
  btn.disabled = state.entradaBuffer.length === 0;

  if (!state.entradaBuffer.length) {
    el.innerHTML = '<div class="empty" style="padding:16px">Bipe os aparelhos acima</div>';
    return;
  }
  el.innerHTML = state.entradaBuffer.map(o => `
    <div class="buffer-row">
      <div>
        <div class="stock-sn">${o.sn}</div>
        <div class="stock-fab">${o.fabricante}</div>
      </div>
      <button class="btn-remove" onclick="removerDoBuffer('${o.sn}')">✕</button>
    </div>
  `).join('');
}

function confirmarEntrada() {
  if (!state.entradaBuffer.length) return;
  state.entradaBuffer.forEach(o => {
    state.onts.push({ sn: o.sn, fabricante: o.fabricante, status: 'estoque', tecnico: null, cliente: null });
  });
  const qtd = state.entradaBuffer.length;
  state.entradaBuffer = [];
  fecharEntrada();
  render();
  showToast(`${qtd} ONT${qtd > 1 ? 's' : ''} adicionada${qtd > 1 ? 's' : ''} ao estoque`);
}

// =============================================
// MODAL DE MOVIMENTAÇÃO POR TÉCNICO
// =============================================
function openModalTec(mode, tecIdx) {
  const tecNome = state.tecnicos[tecIdx];
  state.modalMode = mode;
  state.modalSNs  = [];

  const snSel   = document.getElementById('modal-sn');
  const destGrp = document.getElementById('dest-group');
  const destSel = document.getElementById('modal-dest');
  document.getElementById('modal-overlay').classList.add('open');

  if (mode === 'saida') {
    document.getElementById('modal-title').textContent = `Dar saída para ${tecNome}`;
    const disponiveis = porStatus('estoque');
    if (!disponiveis.length) {
      showToast('Sem ONTs em estoque!', true);
      closeModal(); return;
    }
    snSel.innerHTML = disponiveis.map(o => `<option value="${o.sn}">${o.sn} (${o.fabricante})</option>`).join('');
    document.getElementById('label-dest').textContent = 'Técnico';
    destSel.innerHTML = state.tecnicos.map(t => `<option value="${t}" ${t === tecNome ? 'selected' : ''}>${t}</option>`).join('');
    destGrp.style.display = '';

  } else if (mode === 'instalar') {
    document.getElementById('modal-title').textContent = `Instalar ONT de ${tecNome}`;
    const comTec = porTecnico(tecNome);
    if (!comTec.length) { showToast('Técnico sem ONTs!', true); closeModal(); return; }
    snSel.innerHTML = comTec.map(o => `<option value="${o.sn}">${o.sn} (${o.fabricante})</option>`).join('');
    document.getElementById('label-dest').textContent = 'Código do cliente';
    destSel.innerHTML = `<option>Cliente #${Math.floor(Math.random()*9000+1000)}</option>`;
    destGrp.style.display = '';

  } else if (mode === 'devolver') {
    document.getElementById('modal-title').textContent = `Devolver ONT de ${tecNome}`;
    const comTec = porTecnico(tecNome);
    if (!comTec.length) { showToast('Técnico sem ONTs!', true); closeModal(); return; }
    snSel.innerHTML = comTec.map(o => `<option value="${o.sn}">${o.sn} (${o.fabricante})</option>`).join('');
    destGrp.style.display = 'none';
  }

  // guarda o tecnico no modal
  document.getElementById('modal-overlay').dataset.tec = tecNome;
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function confirmar() {
  const sn    = document.getElementById('modal-sn').value;
  const dest  = document.getElementById('modal-dest').value;
  const mode  = state.modalMode;
  const tec   = document.getElementById('modal-overlay').dataset.tec;
  const ont   = state.onts.find(o => o.sn === sn);
  if (!ont) return;

  if (mode === 'saida') {
    ont.status  = 'tecnico';
    ont.tecnico = dest;
    showToast(`${sn} → ${dest}`);

  } else if (mode === 'instalar') {
    const cliente = dest;
    ont.status  = 'instalada';
    ont.cliente = cliente;
    showToast(`${sn} instalada em ${cliente}`);

  } else if (mode === 'devolver') {
    ont.status  = 'estoque';
    ont.tecnico = null;
    showToast(`${sn} devolvida ao estoque`);
  }

  closeModal();
  render();
}

// =============================================
// TOAST
// =============================================
function showToast(msg, err) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast' + (err ? ' err' : '');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}
