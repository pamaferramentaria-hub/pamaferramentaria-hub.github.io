/* Ferramentaria TAH9 · aplicativo instalável (casca do sistema do Google Apps Script)
   ÚNICA coisa a configurar: o link do App da Web (Implantar > Gerenciar implantações; termina em /exec).
   Ao publicar uma versão nova do sistema, use "Editar > Nova versão" na MESMA implantação: o link não muda
   e este arquivo não precisa ser alterado. */
const URL_APP = 'https://script.google.com/macros/s/AKfycbw2f_AOKeq6OuKob7mc8w9J4Zz8LUZOdn60vQkabsNJ01w31KXPuK5YyUaS_HYhWi0Jwg/exec';

/* ===== daqui para baixo não precisa mexer ===== */
const $ = id => document.getElementById(id);
const quadro = $('sistema'), abertura = $('abertura');
const DEMORA_MS = 30000; // depois de 30 s sem resposta, oferece "Tentar novamente" (sem parar o carregamento)
let carregou = false, relogio = 0;

function estado(texto, detalhe, erro) {
  $('texto').textContent = texto;
  $('detalhe').textContent = detalhe || '';
  $('estado').classList.toggle('erro', !!erro);
  $('tentar').hidden = !erro;
}

function abrir() {
  if (!/^https:\/\/script\.google\.com\/[^\s"']+\/exec$/.test(URL_APP)) {
    return estado('Aplicativo ainda não configurado.', 'Cole o link do App da Web (terminado em /exec) no arquivo app.js.', true);
  }
  if (!navigator.onLine) {
    return estado('Sem conexão com a internet.', 'O sistema abre sozinho assim que a conexão voltar.', true);
  }
  carregou = false;
  abertura.hidden = false; abertura.classList.remove('saindo');
  estado('Abrindo o sistema...', '');
  clearTimeout(relogio);
  relogio = setTimeout(() => {
    if (!carregou) estado('Está demorando mais que o normal...', 'Verifique a internet. Você pode continuar esperando ou tentar de novo.', true);
  }, DEMORA_MS);
  quadro.src = URL_APP;
}

// O "load" do quadro só acontece depois que o sistema (e os quadros internos do Google) terminam de carregar
quadro.addEventListener('load', () => {
  if (!quadro.getAttribute('src')) return;
  carregou = true; clearTimeout(relogio);
  abertura.classList.add('saindo');
  setTimeout(() => { if (carregou) abertura.hidden = true; }, 400);
  try { quadro.focus(); } catch (e) {}
});

$('tentar').onclick = () => { quadro.removeAttribute('src'); abrir(); };
window.addEventListener('online', () => { if (!carregou) abrir(); });
window.addEventListener('offline', () => {
  if (!carregou) estado('Sem conexão com a internet.', 'O sistema abre sozinho assim que a conexão voltar.', true);
});

abrir();

// Service worker: permite instalar o aplicativo e abrir a tela de abertura mesmo sem internet
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
