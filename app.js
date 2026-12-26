/* Faz a conta comigo — telas do app. As contas ficam em conta.js. */
{
const C = window.Conta, $ = i => document.getElementById(i), CHAVE = 'zuri-app-v2';
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DICAS = ['Guardar R$ 10 hoje vale mais que prometer guardar R$ 100 “um dia”.','Você não precisa ganhar mais pra começar. Começa com o que tem.','Separa a sua parte assim que o dinheiro cair. O que sobra no fim do mês quase nunca sobra.','Bateu vontade de comprar? Espera 48 horas. Se ainda quiser, compra sem culpa.','Anotar todo dia é o que faz a diferença. Já anotou o de hoje?','Um lanche de R$ 12 por dia vira R$ 360 no mês. Faz a conta comigo!','Um dia sem gastar com besteira já é vitória. Bora tentar hoje?','Lista de mercado na mão é dinheiro no bolso.','Cada real guardado é um susto a menos lá na frente.','Antes de parcelar, pergunta: eu ainda vou lembrar disso quando pagar a última parcela?','Errou um dia? Tudo bem. O que vale é voltar a anotar hoje.','Não compara sua vida com a dos outros. Compara com a sua do mês passado.','Conta de luz também é meta: apaga, tira da tomada e vê a diferença.','Seu sonho tem preço. Quando você sabe quanto custa, ele vira plano.'];
let S, vista = 'inicio', demo = false, F = null, mesVer, sIdx = 0;
const hoje = () => C.dKey(new Date()), mk = () => hoje().slice(0, 7);
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), R = C.brl;
const nomeMes = k => MES[Number(k.slice(5, 7)) - 1], dm = k => k.slice(8) + '/' + k.slice(5, 7);
const pl = (n, um, mais) => n + ' ' + (n === 1 ? um : mais);
const zuri = '<img src="zuri.jpg" alt="">';
const bt = (a, txt, cls = '', x = '') => `<button data-a="${a}" class="${cls}" ${x}>${txt}</button>`;
const barra = (p, cls = '') => `<div class="barra ${cls}"><i style="width:${Math.max(0, Math.min(100, p || 0))}%"></i></div>`;
const novoId = () => S.items.reduce((m, x) => Math.max(m, x.id), S.carnes.reduce((m, x) => Math.max(m, x.id), 0)) + 1;
const cat = (t, c) => (t === 'in' ? C.INCATS : C.CATS).find(x => x[0] === c) || ['', '💰', 'Outro'];

function carrega() { try { S = C.arruma(JSON.parse(localStorage.getItem(CHAVE))); } catch (e) {} S = S || C.novo(); }
function salva() { if (demo) return true; try { localStorage.setItem(CHAVE, JSON.stringify(S)); return true; } catch (e) { fala('Não consegui salvar neste celular. Se estiver em aba anônima, abre o app no navegador normal.'); return false; } }
function marcaDia() { S.days[hoje()] = 1; }
function poe(o) { const x = { id: novoId(), d: hoje(), ...o }; S.items.push(x); marcaDia(); return x; }

function fala(txt, botoes, extra = '') {
  $('dlgIn').innerHTML = zuri + `<div style="text-align:center;font-weight:700">${txt}</div>` + extra + (botoes || bt('fecha', 'Entendi', 'main'));
  if (!$('dlg').open) $('dlg').showModal();
}
const fecha = () => $('dlg').open && $('dlg').close();
$('dlg').addEventListener('click', e => { if (e.target === $('dlg')) fecha(); });

const nomeMeta = () => S.pouco ? `${R(S.pouco)} por semana` : S.level + '%';
/* ---------- Mensagens da Zuri ---------- */
function dica(t) {
  const d = C.paraData(hoje()), resta = C.ultimoDia(mk()) - d.getDate() + 1, vez = d.getDate() + d.getMonth() * 31, op = [];
  if (t.in && t.falta && t.it.length > 2) op.push(`Faltam ${R(t.falta)} pra sua meta e ainda tem ${pl(resta, 'dia', 'dias')} no mês. Dá uns ${R(Math.ceil(t.falta / resta / 100) * 100)} por dia!`);
  if (t.bateu && t.guardou) op.push(`Você já bateu a meta de ${nomeMeta()} este mês! O que guardar agora é bônus.`);
  const dl = t.by.delivery || 0; if (t.in && dl / t.in > .1) op.push(`O delivery já levou ${Math.round(dl / t.in * 100)}% do que entrou. Que tal um dia de comida de casa?`);
  const sb = C.semBesteira(S, mk()); if (sb > 2) op.push(`Já são ${sb} dias sem gastar com besteira este mês. Tô de olho e tô gostando!`);
  if (/-(11|12)-/.test(hoje()) && !S.items.some(x => x.c === 'decimo' && x.d.slice(0, 4) === hoje().slice(0, 4))) op.push('Vai cair 13º? Guarda uma parte antes das festas. Depois delas não sobra nem farofa.');
  return op.length && vez % 2 === 0 ? op[(vez / 2) % op.length] : DICAS[vez % DICAS.length];
}
function puxao() {
  const t = C.totais(S, mk()), v = Number(S.seen.puxao || 0), dl = t.by.delivery || 0, lz = t.by.lazer || 0;
  S.seen.puxao = String(v + 1); salva();
  let op;
  if (!t.it.length) op = ['Puxão de orelha de quê, se você não anotou nada ainda? Bora anotar que eu tô curiosa!'];
  else if (dl && dl >= lz) op = [`De novo delivery? Já foram ${pl(t.n.delivery, 'pedido', 'pedidos')} e ${R(dl)} este mês. O fogão tá aí de enfeite? 😂`, `${R(dl)} em lanche… o motoboy já te chama pelo nome, né? 😅`, `Com ${R(dl)} de delivery dava pra encher o carrinho no mercado. Só tô falando! 👀`];
  else if (lz) op = [`Passeio e comprinha já somam ${R(lz)}. Você merece, mas a sua meta também! 😅`, `${R(lz)} em lazer e compras… me conta: precisava ou queria? 👀`];
  else op = ['Hoje não tem puxão de orelha. Você tá se comportando bem demais! 😇', 'Procurei besteira nas suas contas e não achei nenhuma. Tô até emocionada! 🥹'];
  fala(op[v % op.length], bt('fecha', t.falta ? 'Tá bom, Zuri!' : 'Valeu, Zuri!', 'main'));
}
const conseguiu = h => h === 1 ? 'Você bateu a meta uma vez. Conseguiu uma vez, consegue de novo! 💪' : `Você já bateu a meta ${h} vezes. Você sabe o caminho! 💪`;

/* ---------- Início ---------- */
const redes = () => [['YouTube', 'https://www.youtube.com/@zurivanna.oficial'], ['TikTok', 'https://www.tiktok.com/@zurivanna.oficial']].map(([n, u]) => `<a class="bt main" data-segue target="_blank" rel="noopener" href="${u}">Seguir no ${n}</a>`).join('');
addEventListener('click', e => { if (!demo && e.target.closest && e.target.closest('[data-segue]')) { S.seen.segue = 1; salva(); } });
const livre = k => !S.snooze[k] || S.snooze[k] <= hoje();
function avisos(t) {
  const a = [], k = mk(), h = hoje(), ant = C.somaMes(k, -1), sal = t.it.find(x => x.t === 'in' && x.c === 'salario');
  const av = (txt, bts) => a.push(`<section class="bloco aviso"><p>${txt}</p><div class="acoes">${bts}</div></section>`);
  if (C.ausente(S, h) >= 3) av('<b>Que bom te ver de volta!</b> Não precisa correr atrás do que passou. Continua de hoje, sem culpa.', bt('gastei', 'Anotar um gasto', 'main') + bt('nada', 'Hoje não gastei nada'));
  if (S.salary && !S.varia && !sal && h >= C.diaNoMes(k, S.day) && livre('sal-' + k)) av(`Dia ${S.day} é dia do seu salário. <b>Caíram os ${R(S.salary)}?</b>`, bt('salCaiu', 'Caiu!', 'main') + bt('salOutro', 'Caiu outro valor') + bt('adia', 'Ainda não', '', `data-k="sal-${k}" data-n="1"`));
  if (S.pouco && t.falta && t.in && livre('sem') && !S.items.some(x => x.t === 'save' && x.d > C.somaDias(h, -7) && x.d <= h)) av(`Já separou os <b>${R(Math.min(S.pouco, t.falta))}</b> desta semana?`, bt('separei', 'Separei', 'main', `data-n="${Math.min(S.pouco, t.falta)}"`) + bt('adia', 'Depois', '', 'data-k="sem" data-n="2"'));
  if (S.pouco && S.seen.subiu !== ant && C.totais(S, ant).bateu) av(`<b>Você guardou ${R(S.pouco)} por semana o mês inteiro!</b> Quer dar mais um passo?`, bt('escolheMeta', 'Quero subir', 'main') + bt('ficaMeta', 'Fico assim', '', `data-k="${ant}"`));
  const quer = sal && !S.pouco ? Math.min(t.falta, Math.round(sal.v * S.level / 100)) : 0;
  if (quer > 0 && livre('sep-' + k)) av(`Se pague primeiro! <b>Já separa ${R(quer)}?</b> ${quer === Math.round(sal.v * S.level / 100) ? `São os ${S.level}% do seu salário.` : `É o que falta pra sua meta de ${S.level}%.`}`, bt('separei', 'Separei', 'main', `data-n="${quer}"`) + bt('adia', 'Depois', '', `data-k="sep-${k}" data-n="3"`));
  const md = K.AULAS.findIndex((_, i) => K.pronta(S, i, h)); if (md >= 0) av(`Você cumpriu o desafio da <b>aula ${md + 1}</b>! ${K.AULAS[md].em}`, bt('aula', 'Pegar minha medalha', 'main', `data-n="${md}"`));
  if (h.slice(8) <= '07' && S.seen.resumo !== ant && S.items.some(x => x.d.startsWith(ant))) av(`<b>Seu resumo de ${nomeMes(ant)} chegou!</b> Vamos ver como foi?`, bt('verResumo', 'Ver resumo', 'main', `data-k="${ant}"`));
  for (const c of S.carnes.map(c => C.carne(S, c, h)).filter(c => c.faltam && c.venc <= C.somaDias(h, 5) && livre('car-' + c.id)).sort((x, y) => x.venc.localeCompare(y.venc)))
    av(`Carnê <b>${esc(c.shop)}</b>: ${R(c.v)} ${c.atrasado ? 'venceu' : c.venc === h ? 'vence hoje' : 'vence'}${c.venc === h ? '' : ' dia ' + dm(c.venc)}.`, bt('pagaCarne', 'Já paguei', 'main', `data-n="${c.id}"`) + bt('adia', 'Ainda não', '', `data-k="car-${c.id}" data-n="1"`));
  if (S.level === 10 && !S.pouco && C.vezesMeta(S, h) >= 3 && !S.seen.sobe) av('<b>Você liberou a meta de 20%!</b> Foram 3 meses guardando 10%. Quer subir?', bt('nivel', 'Quero os 20%', 'main') + bt('viu', 'Agora não', '', 'data-k="sobe"'));
  const r = anoRetro(); if (r && S.seen.retro !== String(r)) av(`<b>Sua Retrospectiva ${r} tá pronta!</b> Vem ver como foi seu ano.`, bt('retro', 'Ver a minha', 'main'));
  if (!demo && !S.seen.segue && S.items.some(x => x.t === 'out')) av('<b>Tá gostando? Me segue!</b> Toda semana tem dica e historinha nova. É de graça.', redes() + bt('viu', 'Agora não', '', 'data-k="segue"'));
  return a.slice(0, 2).join('');
}
function topo() {
  const t = C.totais(S, mk()), ini = vista === 'inicio';
  $('exemplo').hidden = !demo; $('nav').hidden = vista === 'cadastro' || !S.name; $('topo').hidden = !ini && vista !== 'cadastro';
  $('oi').textContent = vista === 'cadastro' ? 'Oi! Eu sou a Zuri. Faz a conta comigo?' : `Oi, ${S.name}!`;
  $('rot').textContent = vista === 'cadastro' ? 'Me ajuda a te ajudar: é rapidinho.' : t.pode < 0 ? 'Este mês passou da conta em' : 'Ainda pode gastar este mês';
  $('pode').textContent = vista === 'cadastro' ? '' : R(Math.abs(t.pode));
  $('es').innerHTML = vista === 'cadastro' ? '' : `<span>Entrou <b>${R(t.in)}</b></span><span>Saiu <b>${R(t.out)}</b></span>`;
  $('rot').style.maxWidth = '58%';
  for (const b of $('nav').querySelectorAll('button')) b.dataset.v === (({ resumo: 'mes', extrato: 'mes', confere: 'mes', carne: 'mes', meta: 'potes', usei: 'potes', aula: 'curso', dados: 'mais', lembrete: 'mais', erro: 'mais', ajuda: 'mais' })[vista] || vista) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
}
const T = {};
/* ---------- Desafio dos 7 dias ---------- */
const desafio = () => { if (S.seen.med7) return ''; const { n } = C.sete(S);
  return `<section class="bloco"><div class="lado"><h3>Desafio dos 7 dias</h3><span><b>${n}</b> de 7</span></div><div class="d7" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i class="${i < n ? 'ok' : ''}">${i < n ? '✓' : i === 6 ? '🏅' : i + 1}</i>`).join('')}</div>${n >= 7 ? bt('medalha7', 'Pegar minha medalha', 'main full') : `<p class="soft">${n ? 'Pulou um dia? Não tem problema, continua de onde parou.' : 'Anota 7 dias e ganha uma medalha. Não precisa ser seguido.'}</p>`}</section>`; };
T.inicio = () => {
  const t = C.totais(S, mk()), sq = C.sequencia(S, hoje()), h = C.vezesMeta(S, hoje()), sb = C.semBesteira(S, mk()), cm = C.carneNoMes(S, hoje()), rs = C.saldo(S, 'reserva');
  return `<div class="dois">${bt('gastei', '− Gastei', 'gr g')}${bt('recebi', '+ Recebi', 'gr r')}</div>
<form class="falar" id="fFala"><input id="fala" aria-label="Escreva ou fale o que gastou" placeholder="trinta reais no mercado" autocomplete="off" enterkeyhint="done"><button type="button" data-a="mic" aria-label="Falar">🎤</button></form>
${cm ? `<p class="soft">Lembrete: ainda tem ${R(cm)} de carnê pra pagar este mês. Esse valor ainda não saiu da conta aí de cima.</p>` : ''}
${avisos(t)}
${desafio()}<section class="bloco"><div class="lado"><h3>Meta: ${S.pouco ? nomeMeta() : `guardar ${S.level}%`}</h3><span>${t.in || S.pouco ? `<b>${R(t.guardou)}</b> de ${R(t.meta)}` : ''}</span></div>${barra(t.meta ? t.guardou / t.meta * 100 : 0)}
${t.in || S.pouco ? (t.bateu && t.guardou ? '<p><b>Meta batida! 🎉</b></p>' : '') : '<p class="soft">Quando você anotar o que recebeu, eu calculo sua meta.</p>'}
<div class="fatos"><span>🔥 ${sq ? pl(sq, 'dia seguido', 'dias seguidos') + ' anotando' : (C.recorde(S) > 1 ? `Seu recorde é de ${C.recorde(S)} dias. Bora de novo?` : 'Anote hoje e comece sua sequência')}</span>${sb ? `<span>😇 ${pl(sb, 'dia', 'dias')} sem besteira</span>` : ''}</div>${h ? `<p class="soft">${conseguiu(h)}</p>` : ''}
${S.days[hoje()] || C.ausente(S, hoje()) >= 3 ? '' : bt('nada', 'Hoje não gastei nada', 'linha')}</section>
${S.rebuild ? `<section class="bloco"><h3>Reconstruindo minha reserva</h3>${barra(rs / S.rebuild * 100, 'o')}<p class="soft">${R(rs)} de ${R(S.rebuild)}. Sem pressa, um pouquinho por vez.</p></section>` : ''}
<section class="bloco"><div class="zfala">${zuri}<div><h3>Dica da Zuri</h3><p>${dica(t)}</p></div></div></section>
${S.items.length < 4 ? bt('ir', '❓ Como usar o app', '', 'data-v="ajuda"') : ''}
${K.n(S) < 8 ? bt('aula', `🎓 Curso: aula ${K.AULAS.findIndex((_, i) => !K.feita(S, i)) + 1} de 8`, '', `data-n="${K.AULAS.findIndex((_, i) => !K.feita(S, i))}"`) : ''}
<div class="dois">${bt('verResumo', '📊 Resumo', '', `data-k="${mk()}"`)}${bt('puxao', '😅 Puxão de orelha')}</div>`;
};

/* ---------- Instalar e usar sem internet ---------- */
const UA = navigator.userAgent, iphone = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), dentroDeRede = /Instagram|FBAN|FBAV|Bytedance|BytedanceWebview|TikTok|musical_ly|trill/i.test(UA);
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let convite = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; });
const passosIphone = 'No Safari, toca no botão <b>Compartilhar</b> (o quadrado com a seta pra cima) e depois em <b>Adicionar à Tela de Início</b>.';
/* No iPhone, o app da tela inicial guarda os dados separado do Safari. Por isso o aviso vem antes do cadastro. */
const ondeAbriu = () => instalado() ? '' : dentroDeRede ? '<section class="bloco aviso"><p><b>Abre no navegador antes de começar.</b> Toca nos três pontinhos aqui em cima e escolhe <b>Abrir no navegador</b>. Assim seus dados ficam guardados direitinho.</p></section>' : iphone ? `<section class="bloco aviso"><p><b>No iPhone, coloca na tela primeiro.</b> ${passosIphone} Depois abre por lá e faz seu cadastro.</p></section>` : '';
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude || location.hostname === 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- Cadastro e dados ---------- */
const pergunta = v => v ? 'Mais ou menos quanto entra por mês?' : 'Quanto você recebe por mês?';
const ajuda = v => v ? 'Não sabe? Pode deixar em branco. A cada valor que entrar, eu calculo quanto separar.' : 'Coloca o mais comum. Dá pra mudar depois.';
const campos = () => `<label for="cNome">Como posso te chamar?<input id="cNome" autocomplete="given-name" maxlength="30" value="${esc(S.name)}"></label>
<div><h3 style="font-size:18px;margin-bottom:6px" id="cRen">Seu dinheiro cai como?</h3><div class="dois" role="group" aria-labelledby="cRen">${bt('renda', 'Todo mês, quase igual', '', `type="button" data-n="0" aria-pressed="${!S.varia}"`)}${bt('renda', 'Varia, ou é por dia', '', `type="button" data-n="1" aria-pressed="${!!S.varia}"`)}</div></div>
<label for="cSal"><span id="cSalT">${pergunta(S.varia)}</span><input id="cSal" inputmode="decimal" placeholder="Exemplo: 1.800" value="${S.salary ? R(S.salary).slice(3) : ''}"></label>
<label for="cDia" id="cDiaL"${S.varia ? ' style="display:none"' : ''}>Que dia o dinheiro cai?<input id="cDia" inputmode="numeric" maxlength="2" placeholder="Exemplo: 5" value="${S.name ? S.day : ''}"></label><p class="soft" id="cAj">${ajuda(S.varia)}</p><p class="erro" id="erro" role="alert"></p>`;
T.cadastro = () => `${ondeAbriu()}<form class="p" id="fCad" style="padding:0">${campos()}<button class="main full">Começar</button></form>${bt('exemplo', 'Ver um exemplo primeiro', 'linha')}${bt('restaura', 'Já tenho uma cópia salva', 'linha')}${bt('ir', '🛠️ Avisar um erro', 'linha', 'data-v="erro"')}<p class="soft">🔒 O que você anota fica só neste celular. Ninguém mais vê, nem eu.</p>`;
T.dados = () => `${volta('mais')}<h2>Meus dados</h2><form class="p" id="fCad" style="padding:0">${campos()}<button class="main full">Salvar</button></form>`;
const volta = v => bt('ir', '‹ Voltar', 'volta', `data-v="${v}"`);
function lerCadastro() {
  const n = $('cNome').value.trim(), va = document.querySelector('[data-a=renda][data-n="1"]').getAttribute('aria-pressed') === 'true', st = $('cSal').value.trim(), s = va && !st ? 0 : C.valor(st), d = va ? S.day : Number($('cDia').value);
  const e = !n ? 'Escreve seu nome.' : !(s > 0 || (va && !st)) ? 'Coloca quanto você recebe, só com números.' : !(Number.isInteger(d) && d >= 1 && d <= 31) ? 'O dia vai de 1 a 31.' : '';
  if (e) { $('erro').textContent = e; return; }
  const era = S.name; S.name = n; S.salary = s; S.varia = va ? 1 : 0; S.day = d; S.start = S.start || hoje();
  if (!salva()) return; vai(era ? 'mais' : 'inicio'); conta();
  if (!era) { try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} fala(`Prazer, ${esc(n)}! Gastou, toca no <b>vermelho</b>. Recebeu, toca no <b>verde</b>. O resto da conta eu faço.`, bt('escolheMeta', 'Bora!', 'main')); }
}

/* ---------- Anotar ---------- */
function abre(t, o = {}) { F = { t, c: null, d: hoje(), v: '', pot: 'reserva', id: 0, ...o }; vai('anotar'); if (!F.v) $('valor').focus(); }
T.anotar = () => {
  const save = F.t === 'save', ehIn = F.t === 'in';
  return `${volta(F.id ? 'mes' : 'inicio')}<h2>${F.id ? 'Mudar anotação' : ehIn ? 'Quanto você recebeu?' : save ? 'Quanto você guardou?' : 'Quanto você gastou?'}</h2>
<input id="valor" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-label="Valor em reais" value="${F.v ? R(F.v).slice(3) : ''}">
<h3>${ehIn ? 'O que foi?' : save ? 'Em qual pote?' : 'Com o quê?'}</h3>
<div class="cats" id="cats">${save ? potesBt() : (ehIn ? C.INCATS : F.id ? C.CATS.filter(c => c[3] !== 'save') : C.CATS).map(c => bt('cat', `<span aria-hidden="true">${c[1]}</span>${c[2]}`, '', `data-c="${c[0]}" aria-pressed="${F.c === c[0]}"`)).join('')}</div>
<div id="extra"></div>
<h3>Quando?</h3><div class="quando">${[['Hoje', hoje()], ['Ontem', C.somaDias(hoje(), -1)]].map(([n, d]) => bt('dia', n, '', `data-d="${d}" aria-pressed="${F.d === d}"`)).join('')}${bt('dia', 'Outro dia', '', `data-d="x" aria-pressed="${F.d !== hoje() && F.d !== C.somaDias(hoje(), -1)}"`)}</div>
<input type="date" id="data" aria-label="Escolha o dia" max="${hoje()}" value="${F.d}" ${F.d === hoje() || F.d === C.somaDias(hoje(), -1) ? 'hidden' : ''}>
<p class="erro" id="erro" role="alert"></p>${bt('grava', 'Salvar', 'full gr ' + (ehIn || save ? 'r' : 'g'))}${F.id ? bt('apaga', '🗑️ Apagar', 'linha') : ''}`;
};
const nomeSonho = () => S.pots.sonho.name ? 'Meu sonho: ' + esc(S.pots.sonho.name) : 'Meu sonho';
const potesBt = () => bt('pote', '<span aria-hidden="true">🛟</span>Reserva de emergência', '', `data-p="reserva" aria-pressed="${F.pot === 'reserva'}"`) + bt('pote', `<span aria-hidden="true">🌟</span>${nomeSonho()}`, '', `data-p="sonho" aria-pressed="${F.pot === 'sonho'}"`);
function extra() {
  const e = $('extra'); if (!e) return; let h = '';
  if (F.c === 'guardar') h = `<h3 style="margin-bottom:8px">Em qual pote?</h3><div class="cats">${potesBt()}</div>`;
  if (F.c === 'carne' && !F.id) { const l = S.carnes.map(c => C.carne(S, c, hoje())).filter(c => c.faltam);
    h = `<div class="bloco">${l.length ? '<b>É a parcela de qual?</b>' + l.map(c => bt('pagaCarne', `${esc(c.shop)}: ${R(c.v)}`, 'linha', `data-n="${c.id}"`)).join('') : '<p>Anota o carnê uma vez só, que eu lembro todo mês.</p>'}${bt('novoCarne', '+ Anotar carnê novo', 'main')}</div>`; }
  e.innerHTML = h;
}
function grava() {
  const v = C.valor($('valor').value), dt = $('data').hidden ? F.d : $('data').value;
  const e = !(v > 0) ? 'Coloca o valor primeiro.' : F.t !== 'save' && !F.c ? 'Escolhe uma opção aí em cima.' : !dt || dt > hoje() ? 'Escolhe um dia até hoje.' : '';
  if (e) { $('erro').textContent = e; $('erro').scrollIntoView({ block: 'center' }); return; }
  const t = F.c === 'guardar' ? 'save' : F.t, antes = C.totais(S, mk()), o = { t, c: t === 'save' ? 'guardar' : F.c, v, d: dt };
  if (t === 'save') o.pot = F.pot;
  if (F.id) { const x = S.items.find(x => x.id === F.id); if (x) { Object.assign(x, o); if (t !== 'save') delete x.pot; } salva(); mesVer = dt.slice(0, 7); return vai('mes'); }
  poe(o); const sub = t === 'save' ? refez() : ''; if (!salva()) return; vai('inicio');
  const dep = C.totais(S, mk()), sq = C.sequencia(S, hoje());
  if (sub) return fala(sub);
  if (!antes.bateu && dep.bateu && dep.guardou) return fala(`<b>Você bateu a meta de ${nomeMeta()}!</b> 🎉<br>${R(dep.guardou)} guardados este mês. Orgulho que chama!`, bt('fecha', 'Uhuu!', 'main'));
  if (o.c === 'decimo') return fala('Caiu o 13º! 🎄 <b>Guarda uma parte antes das festas?</b>', bt('guardaParte', `Guardar ${R(Math.round(v * .2 / 100) * 100)} (20%)`, 'main', `data-n="${Math.round(v * .2 / 100) * 100}"`) + bt('guardaParte', 'Escolher o valor', '', 'data-n="0"') + bt('fecha', 'Agora não', 'linha'));
  if (t === 'in' && S.varia && !S.pouco && dep.falta) { const p = Math.min(dep.falta, Math.round(v * S.level / 100)); if (p >= 100) return fala(`Anotado! Entrou ${R(v)}. 💚<br>Já separa <b>${R(p)}</b>? São ${p === Math.round(v * S.level / 100) ? `os ${S.level}% desse valor` : 'o que falta pra sua meta'}.`.replace('São o que', 'É o que'), bt('separei', 'Separar agora', 'main', `data-n="${p}"`) + bt('fecha', 'Agora não', 'linha')); }
  if (t === 'out' && !S.seen.sonho && !S.pots.sonho.name && !S.pots.reserva.goal) { S.seen.sonho = 1; salva(); return fala('Anotado! Agora me conta: <b>você quer guardar dinheiro pra quê?</b>', SONHOS.map(([e, n]) => bt('sonha', `${e} ${n}`, '', `data-n="${n}"`)).join('') + bt('sonha', '🛟 Pra emergência', '', 'data-n="reserva"') + bt('sonha', '✍️ Outro sonho', '', 'data-n=""') + bt('fecha', 'Depois eu penso', 'linha')); }
  fala(t === 'in' ? `Anotado! Entrou ${R(v)}. 💚` : t === 'save' ? `Isso! Mais ${R(v)} no pote. Cada real conta. 🐷` : `Anotado! ${sq > 1 ? `🔥 ${sq} dias seguidos.` : 'Quem anota, manda no dinheiro.'}<br><span class="soft">Ainda pode gastar ${R(Math.max(0, dep.pode))} este mês.</span>`, bt('fecha', 'Beleza', 'main'));
}
const SONHOS = [['🏖️', 'Viagem'], ['🎉', 'Festa'], ['🏠', 'Casa ou reforma']];
function refez() { if (S.rebuild && C.saldo(S, 'reserva') >= S.rebuild) { S.rebuild = 0; return '<b>Sua reserva tá inteira de novo!</b> 🎉<br>Você usou, se virou e reconstruiu. Isso é saber cuidar do dinheiro.'; } return ''; }
function entendeu(txt) {
  if (!txt.trim()) return; const f = C.frase(txt);
  if (!f.v) return fala('Não peguei o valor. Tenta assim: <b>“trinta reais no mercado”</b>.');
  abre(f.t, { v: f.v, c: f.c }); extra(); if (f.t === 'out' && !f.c) $('erro').textContent = `Entendi ${R(f.v)}. Agora escolhe com o que foi.`;
}
function mic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, semMic = () => { fala('Aqui o microfone não abriu. Toca no campo, usa o <b>microfone do teclado</b> do celular e fala: “trinta reais no mercado”.'); };
  if (!SR) return semMic();
  try { const r = new SR(); r.lang = 'pt-BR'; r.maxAlternatives = 1; let ouviu = false;
    r.onresult = e => { ouviu = true; fecha(); entendeu(e.results[0][0].transcript); };
    r.onerror = e => { ouviu = true; e.error === 'no-speech' ? fala('Não ouvi nada. Tenta de novo, pertinho do celular.', bt('mic', '🎤 Falar de novo', 'main') + bt('fecha', 'Fechar', 'linha')) : e.error === 'aborted' ? 0 : semMic(); };
    r.onend = () => { if (!ouviu) fecha(); };
    r.start(); fala('Tô ouvindo… fala assim: <b>“trinta reais no mercado”</b>', bt('fecha', 'Cancelar', 'linha')); $('dlg').addEventListener('close', () => { try { r.abort(); } catch (e) {} }, { once: true });
  } catch (e) { semMic(); }
}

/* ---------- Meu mês e carnês ---------- */
const navMes = v => `<div class="mes">${bt('mesMuda', '‹', '', `data-n="-1" aria-label="Mês anterior" ${S.items.some(x => x.d.slice(0, 7) < mesVer) ? '' : 'disabled'}`)}<h2>${v}${nomeMes(mesVer)}${mesVer.slice(0, 4) === hoje().slice(0, 4) ? '' : ' de ' + mesVer.slice(0, 4)}</h2>${bt('mesMuda', '›', '', `data-n="1" aria-label="Próximo mês" ${mesVer < mk() ? '' : 'disabled'}`)}</div>`;
const SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const nomeDia = d => d === hoje() ? 'Hoje' : d === C.somaDias(hoje(), -1) ? 'Ontem' : SEM[new Date(d + 'T12:00').getDay()];
const diaCab = (d, l) => { const g = l.filter(x => x.d === d && x.t === 'out').reduce((n, x) => n + x.v, 0); return `<h3 class="dia"><span>${nomeDia(d)}, ${dm(d)}</span>${g ? `<span>Gastou ${R(g)}</span>` : ''}</h3>`; };
T.mes = () => {
  const t = C.totais(S, mesVer), l = t.it.slice().sort((a, b) => b.d.localeCompare(a.d) || b.id - a.id), cs = S.carnes.map(c => C.carne(S, c, hoje()));
  return `${navMes('')}<div class="dois"><div class="bloco">Entrou<b class="num" style="font-size:24px;color:var(--greenT)">${R(t.in)}</b></div><div class="bloco">Saiu<b class="num" style="font-size:24px;color:var(--redT)">${R(t.out)}</b></div></div>
${bt('verResumo', '📊 Ver o resumo deste mês', 'main', `data-k="${mesVer}"`)}
<div>${l.length ? l.map((x, i) => { const c = x.t === 'use' ? ['', '🛟', x.c === 'sonho' ? 'Realizei meu sonho' : 'Tirei do pote' + (x.pot === 'sonho' ? ' do sonho' : ' da reserva')] : cat(x.t, x.c); const cn = x.carne && S.carnes.find(c => c.id === x.carne);
    return (i && l[i - 1].d === x.d ? '' : diaCab(x.d, l)) + bt('edita', `<span aria-hidden="true">${c[1]}</span><span>${c[2]}${cn ? ': ' + esc(cn.shop) : ''}${x.n ? `<small>${esc(x.n)}</small>` : ''}</span><b style="color:var(${x.t === 'in' ? '--greenT' : x.t === 'out' ? '--redT' : '--tealT'})">${x.t === 'in' ? '+ ' : x.t === 'out' ? '− ' : ''}${R(x.v)}</b>`, 'li', `data-n="${x.id}"`); }).join('') : '<p class="soft">Nada anotado neste mês ainda.</p>'}</div>
${l.length ? '<p class="soft">Errou o dia ou o valor? Toca na linha pra mudar ou apagar.</p>' : ''}
${bt('ir', '📥 Trazer extrato do banco', 'linha', 'data-v="extrato"')}
<h2>Meus carnês</h2>${cs.length ? cs.map(c => `<section class="bloco"><div class="lado"><h3>${esc(c.shop)}</h3><span>${c.pagas} de ${c.n} pagas</span></div>${barra(c.pagas / c.n * 100, 'o')}<p><b>${c.faltam === 0 ? 'Quitado! 🎉' : c.faltam === 1 ? 'Falta só 1!' : c.faltam <= 3 ? `Faltam só ${c.faltam}!` : `Faltam ${c.faltam} parcelas`}</b>${c.faltam ? ` Cada uma é ${R(c.v)}. Total que falta: ${R(c.resta)}. Próxima: dia ${dm(c.venc)}.` : ''}</p><div class="acoes">${c.faltam ? bt('pagaCarne', 'Paguei uma', 'main', `data-n="${c.id}"`) : ''}${bt('tiraCarne', 'Apagar carnê', '', `data-n="${c.id}"`)}</div></section>`).join('') : '<p class="soft">Anota o carnê uma vez só e eu lembro todo mês quantas parcelas faltam.</p>'}${bt('novoCarne', '+ Anotar carnê', 'linha')}`;
};
T.carne = () => `${volta('mes')}<h2>Anotar carnê</h2><form class="p" id="fCarne" style="padding:0">
<label for="kLoja">De onde é?<input id="kLoja" maxlength="30" placeholder="Exemplo: loja de móveis"></label>
<label for="kVal">Valor de cada parcela<input id="kVal" inputmode="decimal" placeholder="Exemplo: 89"></label>
<label for="kN">Quantas parcelas no total?<input id="kN" inputmode="numeric" maxlength="3" placeholder="Exemplo: 10"></label>
<label for="kPg">Quantas você já pagou?<input id="kPg" inputmode="numeric" maxlength="3" value="0"></label>
<label for="kDt">Quando vence a próxima?<input id="kDt" type="date"></label>
<p class="erro" id="erro" role="alert"></p><button class="main full">Salvar carnê</button></form>`;
function gravaCarne() {
  const shop = $('kLoja').value.trim(), v = C.valor($('kVal').value), n = Number($('kN').value), ini = Number($('kPg').value || 0), prox = $('kDt').value;
  const e = !shop ? 'Escreve de onde é o carnê.' : !(v > 0) ? 'Coloca o valor da parcela.' : !(Number.isInteger(n) && n > 0 && n <= 420) ? 'Coloca quantas parcelas são.' : !(Number.isInteger(ini) && ini >= 0 && ini < n) ? 'As parcelas pagas têm que ser menos que o total.' : !prox ? 'Escolhe o dia da próxima parcela.' : '';
  if (e) { $('erro').textContent = e; return; }
  S.carnes.push({ id: novoId(), shop, v, n, ini, prox }); marcaDia(); if (!salva()) return; mesVer = mk(); vai('mes');
  fala(`Anotado! ${n - ini === 1 ? 'Falta 1 parcela' : `Faltam ${n - ini} parcelas`} de ${R(v)}. Eu te lembro todo mês.`);
}

/* ---------- Resumo ---------- */
T.resumo = () => {
  const t = C.totais(S, mesVer), atual = mesVer === mk(), h = C.vezesMeta(S, hoje()), tc = t.top && cat('out', t.top[0]), g = { ess: 0, vida: 0, div: 0 };
  for (const [c, v] of Object.entries(t.by)) g[cat('out', c)[3]] += v;
  let m = '';
  if (!t.in) m = 'Anota o que entrou pra eu fazer a conta com você.';
  else if (t.bateu && t.guardou) m = `Você bateu a meta de ${nomeMeta()}! 🎉 ` + (S.pouco ? 'Guardar pouco sempre vale mais que guardar muito uma vez.' : S.level === 10 ? (h >= 3 ? 'E já pode subir pra 20%.' : 'Com 3 meses assim, libera a meta de 20%.') : 'Você é exemplo!');
  else {
    m = `${atual ? 'Faltam' : 'Faltaram'} ${R(t.falta)} pra meta de ${nomeMeta()}.`;
    const l = ['delivery', 'lazer'].map(c => [c, t.by[c] || 0, t.n[c] || 0]).sort((a, b) => b[1] - a[1])[0];
    if (l[1]) { const c = Math.min(l[1], Math.round(l[1] / l[2] * 4)); m += ` Com ${l[0] === 'delivery' ? '1 delivery' : '1 passeio ou comprinha'} a menos por semana, você economiza até ${R(Math.round(c / 100) * 100)} no mês${c >= t.falta ? ' e bate a meta!' : '.'}`; }
    if (h) m += ' ' + conseguiu(h);
  }
  const p = v => t.in ? Math.round(v / t.in * 100) : 0, nm = nomeMes(mesVer);
  const zap = `📊 Meu ${nm} com a Zuri: guardei ${Math.round(t.pct)}% do que entrou${t.bateu && t.guardou ? ' e bati a meta ✅' : ''}${tc ? `. Onde mais gastei: ${tc[2].toLowerCase()}` : ''}. Faz a conta comigo também! 👉 @zurivanna.oficial`;
  return `${volta('mes')}${navMes('Resumo de ')}${atual ? '<p class="soft" style="text-align:center">Até hoje</p>' : ''}
<div class="dois"><div class="bloco">Guardou<b class="num">${Math.round(t.pct)}%</b><span class="soft">${R(t.guardou)}</span></div><div class="bloco">Mais gastou com<b class="num" style="font-size:22px">${tc ? tc[1] + ' ' + tc[2] : 'Nada ainda'}</b><span class="soft">${t.top ? R(t.top[1]) : ''}</span></div></div>
<section class="bloco aviso"><div class="zfala">${zuri}<p>${m}</p></div></section>
<h2>Como seu dinheiro se dividiu</h2>${[['O que precisa', g.ess, 50, 'até 50%'], ['O que quer', g.vida, 30, 'até 30%'], ['Dívidas e guardado', g.div + t.guardou, 20, 'uns 20%']].map(r => `<div style="display:grid;gap:6px"><div class="lado"><b>${r[0]}</b><span><b>${p(r[1])}%</b> <span class="soft">o ideal é ${r[3]}</span></span></div>${barra(p(r[1]))}</div>`).join('')}
<h2>As 4 perguntas da Zuri</h2><ol><li><b>Quanto entrou?</b>${R(t.in)}</li><li><b>Quanto você queria guardar?</b>${R(t.meta)}, que são ${nomeMeta()}</li><li><b>Quanto saiu?</b>${R(t.out)}</li><li><b>O que dá pra melhorar?</b>${tc ? `Olhar com carinho o gasto com ${tc[2].toLowerCase()}.` : 'Anotar um pouquinho todo dia.'}</li></ol>
<a class="bt zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(zap)}">Mandar pro WhatsApp</a><p class="soft">Na mensagem não aparece seu salário nem valor em reais.</p>`;
};

/* ---------- Potes e reserva ---------- */
T.potes = () => {
  const r = C.saldo(S, 'reserva'), s = C.saldo(S, 'sonho'), pr = S.pots.reserva, ps = S.pots.sonho;
  const pote = (k, em, nome, v, g, txt) => `<section class="bloco"><div class="lado"><h3>${em} ${nome}</h3>${bt('meta', 'Ajustar', 'linha', `data-p="${k}" style="min-height:44px;padding:2px 14px;font-size:16px"`)}</div><div class="num">${R(v)}</div>${g ? barra(v / g * 100, k === 'sonho' ? 'o' : '') + `<p class="soft">${v >= g ? 'Objetivo alcançado! 🎉' : `${Math.floor(v / g * 100)}% de ${R(g)}`}</p>` : `<p class="soft">${txt}</p>`}<div class="acoes">${bt('guarda', '+ Guardar', 'main', `data-p="${k}"`)}${bt('usei', k === 'reserva' ? 'Usei minha reserva' : 'Usei meu pote', '', `data-p="${k}"`)}</div></section>`;
  return `<h2>Meu dinheiro guardado</h2>${pote('reserva', '🛟', 'Reserva de emergência', r, pr.goal, 'Pra doença, conserto e aperto. Toca em Ajustar e escolhe quanto quer juntar.')}
${S.rebuild ? `<section class="bloco"><h3>Reconstruindo minha reserva</h3>${barra(r / S.rebuild * 100, 'o')}<p class="soft">${R(r)} de ${R(S.rebuild)}. Sem pressa, um pouquinho por vez.</p></section>` : ''}
${pote('sonho', '🌟', nomeSonho(), s, ps.goal, 'Viagem, festa, reforma… Toca em Ajustar e dá um nome pro seu sonho.')}
<p class="soft">Aqui você anota. O dinheiro continua onde você guarda de verdade.</p>`;
};
T.meta = () => { const k = F.pot, p = S.pots[k]; return `${volta('potes')}<h2>${k === 'reserva' ? 'Reserva de emergência' : 'Meu sonho'}</h2><form class="p" id="fMeta" style="padding:0">
${k === 'sonho' ? `<label for="mNome">Qual é o sonho?<input id="mNome" maxlength="30" placeholder="Exemplo: viagem" value="${esc(p.name)}"></label>` : ''}
<label for="mVal">Quanto você quer juntar?<input id="mVal" inputmode="decimal" value="${p.goal ? R(p.goal).slice(3) : ''}"></label>${k === 'reserva' && S.salary ? `<p class="soft">Pra começar, um bom primeiro degrau é juntar 1 mês do que você ganha: ${R(S.salary)}. Depois você aumenta.</p>` : ''}
<label for="mIni">Já tinha dinheiro guardado antes do app?<input id="mIni" inputmode="decimal" placeholder="0" value="${p.ini ? R(p.ini).slice(3) : ''}"></label>
<p class="erro" id="erro" role="alert"></p><button class="main full">Salvar</button></form>`; };
function gravaMeta() {
  const k = F.pot, le = i => $(i).value.trim() ? C.valor($(i).value) : 0, g = le('mVal'), ini = le('mIni');
  if (!(g >= 0) || !(ini >= 0)) { $('erro').textContent = 'Usa só números nos valores.'; return; }
  const mov = C.saldo(S, k) - S.pots[k].ini; if (ini + mov < 0) { $('erro').textContent = 'Você já anotou que usou mais do que isso. Confere o valor.'; return; }
  S.pots[k].goal = g; S.pots[k].ini = ini; if (k === 'sonho') S.pots[k].name = $('mNome').value.trim(); salva(); vai('potes');
  const fal = g - C.saldo(S, k); if (k === 'sonho' && g && fal > 0) fala(`<b>Seu sonho tem preço: ${R(g)}.</b> 🌟<br>Guardando ${R(Math.ceil(fal / 1200) * 100)} por mês, em um ano você chega lá.`, bt('fecha', 'Bora!', 'main'));
}
T.usei = () => { const so = F.pot === 'sonho'; return `${volta('potes')}<h2>${so ? 'Usei meu pote do sonho' : 'Usei minha reserva'}</h2><p>Você tem ${R(C.saldo(S, F.pot))} neste pote.</p>
<input id="valor" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-label="Quanto você tirou, em reais"><h3>O que aconteceu?</h3>
<div class="cats" id="cats">${(so ? [['sonho', '🌟', 'Realizei meu sonho!']] : []).concat(C.MOTIVOS).map(c => bt('cat', `<span aria-hidden="true">${c[1]}</span>${c[2]}`, '', `data-c="${c[0]}" aria-pressed="${F.c === c[0]}"`)).join('')}</div><p class="erro" id="erro" role="alert"></p>${bt('gravaUso', 'Salvar', 'main full')}`; };
function gravaUso(tipo) {
  const v = tipo ? F.v : C.valor($('valor').value), s = C.saldo(S, F.pot);
  const e = !(v > 0) ? 'Coloca quanto você tirou.' : v > s ? `Neste pote tem ${R(s)}. Confere o valor.` : !F.c ? 'Escolhe o que aconteceu.' : '';
  if (e) { $('erro').textContent = e; return; }
  if (F.c === 'outra' && !tipo) { F.v = v; return fala('Foi uma coisa urgente ou foi vontade? Pode falar, aqui ninguém julga.', bt('tipoUso', 'Foi urgente', 'main', 'data-c="outra"') + bt('tipoUso', 'Foi vontade', '', 'data-c="vontade"')); }
  const c = tipo || F.c, pot = F.pot; poe({ t: 'use', c, v, pot });
  if (pot === 'reserva' && c !== 'vontade') S.rebuild = Math.max(S.rebuild, s);
  if (!salva()) return; vai('potes');
  if (c === 'sonho') return fala('<b>Você realizou seu sonho com o seu dinheiro!</b> 🌟<br>Sem dívida e sem susto. Qual vai ser o próximo?', bt('fecha', 'Tô feliz demais!', 'main'));
  if (c === 'vontade') return fala('Anotado, e tá tudo bem. Da próxima vez, tenta a <b>regra das 48 horas</b>: espera dois dias. Se ainda quiser, compra sem culpa.');
  const j = C.juros(v);
  fala(`<b>Foi pra isso que você guardou!</b> 👏<br>${c === 'renda' ? 'Esse dinheiro já entrou no que você pode gastar este mês.' : 'Você resolveu sem fazer dívida.'}`, bt('fecha', 'Que alívio!', 'main'),
    `<section class="bloco"><b>Só no primeiro mês, você evitou uns</b><div class="lado"><span>No rotativo do cartão</span><b>${R(j.cartao)}</b></div><div class="lado"><span>No cheque especial</span><b>${R(j.cheque)}</b></div><p class="soft">de juros. ${C.JUROS.fonte}: ${String((C.JUROS.cartao * 100).toFixed(1)).replace('.', ',')}% e ${String((C.JUROS.cheque * 100).toFixed(1)).replace('.', ',')}% ao mês.</p></section><p class="soft">Sua sequência de dias continua igual. Depois a gente reconstrói, no seu tempo.</p>`);
}

/* ---------- Trazer extrato ---------- */
const X = window.Extrato; let E = null, respondeSenha = null;
T.extrato = () => `${volta('mes')}<h2>Trazer extrato do banco</h2><p>Eu leio o extrato ou a fatura do cartão e já anoto pra você. Você confere antes de salvar.</p>
<ol><li><b>Abre o app do seu banco</b>e procura por Extrato ou Fatura.</li><li><b>Toca em exportar ou compartilhar</b>e salva no celular. Se der pra escolher, prefere OFX ou CSV. PDF também serve.</li><li><b>Volta aqui</b>e escolhe o arquivo.</li></ol>
${bt('escolheEx', 'Escolher arquivo', 'main full')}<p class="soft">🔒 O arquivo é lido aqui mesmo e não sai do seu aparelho.</p>`;
function pedeSenha(errou) {
  return new Promise(ok => { respondeSenha = v => { respondeSenha = null; ok(v); };
    fala(errou ? 'Essa senha não abriu. Tenta de novo?' : 'Esse PDF tem senha.', bt('senhaNao', 'Cancelar', 'linha'), `<form id="fSenha" style="display:grid;gap:10px"><label for="senha">Senha do PDF<input id="senha" type="password" autocomplete="off"></label><p class="soft">Costuma ser uma parte do CPF. O e-mail ou o app do banco explica. Eu não guardo a senha.</p><button class="main">Abrir</button></form>`); $('senha').focus(); });
}
$('dlg').addEventListener('close', () => { if (respondeSenha) respondeSenha(null); });
async function leExtrato(f) {
  if (f.size > 15e6) return fala('Esse arquivo é grande demais. Baixa só um mês por vez.');
  let cancelou = false; fala('Tô lendo seu extrato…', ' ');
  try {
    const b = await f.arrayBuffer(), ehPdf = String.fromCharCode(...new Uint8Array(b.slice(0, 5))) === '%PDF-';
    const lido = ehPdf ? await X.lePdf(b, async e => { const s = await pedeSenha(e); if (s === null) cancelou = true; else fala('Tô lendo seu extrato…', ' '); return s; }, hoje()) : X.leTexto(X.texto(b));
    if (cancelou) return fecha(); E = { l: X.prepara(lido, S, hoje()), cartao: lido.cartao, bate: lido.bate };
    if (!E.l.length) { E = null; return fala(lido.vazio ? 'Esse extrato tá sem nenhum lançamento. Escolhe outro mês ou outra conta.' : 'Abri o arquivo, mas não achei os lançamentos. Tenta baixar em <b>OFX ou CSV</b>, ou outro mês.'); }
    fecha(); vai('confere');
  } catch (e) { if (cancelou) return fecha(); fala(e.message === 'foto' ? 'Esse PDF é uma foto, e eu só consigo ler texto. Baixa o extrato direto no app do banco.' : e.message === 'motor' ? 'Não consegui abrir o leitor de PDF. Confere a internet e tenta de novo.' : 'Não consegui ler esse arquivo. Tenta baixar em <b>OFX ou CSV</b>.'); }
}
$('arqEx').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) leExtrato(f); });
const opc = e => { const o = (v, t) => `<option value="${v}" ${v === e ? 'selected' : ''}>${t}</option>`; return `${e ? '' : o('', 'Escolher…')}${o('x', 'Não contar')}<optgroup label="Saiu">${C.CATS.filter(c => c[3] !== 'save').map(c => o('out:' + c[0], c[1] + ' ' + c[2])).join('')}</optgroup><optgroup label="Guardei">${o('save:guardar', '🐷 Guardei na reserva')}</optgroup><optgroup label="Entrou">${C.INCATS.map(c => o('in:' + c[0], c[1] + ' ' + c[2])).join('')}</optgroup>`; };
const somaEx = () => { const s = { in: 0, out: 0, n: 0, falta: 0 }; for (const x of E.l) { if (!x.e) s.falta++; else if (x.e !== 'x') { s.n++; if (x.e.startsWith('in')) s.in += x.v; else if (x.e.startsWith('out')) s.out += x.v; } } return s; };
T.confere = () => { const ds = E.l.map(x => x.d).sort(), ord = E.l.map((x, i) => [x, i]), g = [['Me ajuda com estes', 'Não sei com o que foi. Escolhe uma vez e eu lembro da próxima.', ord.filter(([x]) => !x.e)], ['Vão entrar na conta', '', ord.filter(([x]) => x.e && x.e !== 'x')], ['Não vou contar', 'Pra não somar duas vezes. Se eu errei, é só mudar.', ord.filter(([x]) => x.e === 'x')]];
  return `${volta('extrato')}<h2>Confere comigo</h2><p>Li ${pl(E.l.length, 'lançamento', 'lançamentos')} ${E.cartao ? 'da fatura' : 'do extrato'}, de ${dm(ds[0])} a ${dm(ds[ds.length - 1])}.</p>
${E.bate ? '<p><b>✅ Li tudo certinho: bateu com os números do banco.</b></p>' : E.bate === false ? '<p class="erro">Minha leitura não bateu com o total do banco. Confere linha por linha, ou tenta baixar em CSV ou OFX.</p>' : ''}<section class="bloco aviso" id="somaEx"></section>
${g.filter(x => x[2].length).map(([t, s, l]) => `<div><h3>${t} (${l.length})</h3>${s ? `<p class="soft">${s}</p>` : ''}${l.map(([x, i]) => `<div class="lanc ${x.e === 'x' ? 'fora' : ''}"><div class="lado"><span>${esc(x.n)}</span><b style="color:var(${x.t === 'in' ? '--greenT' : '--redT'})">${x.t === 'in' ? '+ ' : '− '}${R(x.v)}</b></div><small class="soft">${dm(x.d)}${x.pq ? ' · ' + x.pq : ''}</small><select data-i="${i}" id="ex${i}" class="${x.e ? '' : 'falta'}" aria-label="Categoria de ${esc(x.n)}">${opc(x.e)}</select></div>`).join('')}</div>`).join('')}
${bt('trazer', '', 'main full')}`; };
function pintaEx() { const s = somaEx(); $('somaEx').innerHTML = `<div class="fatos"><span>Entrou <b>${R(s.in)}</b></span><span>Saiu <b>${R(s.out)}</b></span></div><p class="soft">${E.bate ? 'Já sem o que não vou contar.' : 'Compara com o seu extrato.'} ${s.falta ? `${pl(s.falta, 'lançamento ainda não está', 'lançamentos ainda não estão')} nessa soma.` : ''}</p>`; document.querySelector('[data-a=trazer]').textContent = s.n ? `Salvar ${pl(s.n, 'lançamento', 'lançamentos')}` : 'Nada pra salvar'; }
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.i; if (i === undefined || !E) return; const x = E.l[i], v = e.target.value; x.e = v; x.mexeu = true;
  E.l.forEach((y, j) => { if (y !== x && y.k && y.k === x.k && y.t === x.t && !y.mexeu && !y.ja && y.e !== 'x') { y.e = v; $('ex' + j).value = v; $('ex' + j).classList.remove('falta'); } });
  e.target.classList.toggle('falta', !v); pintaEx(); });
function trazer() {
  let n = 0, id = novoId(); const ms = new Set();
  for (const x of E.l) { if (x.mexeu && x.e && /^[a-z ]+$/.test(x.k)) S.learn[x.k] = x.e; if (!x.e || x.e === 'x') continue;
    const [t, c] = x.e.split(':'); S.items.push({ id: id++, t, c, v: x.v, d: x.d, ...(t === 'save' ? { pot: 'reserva' } : {}), n: x.n, f: x.f }); ms.add(x.d.slice(0, 7)); n++; }
  marcaDia(); E = null; const r = refez(); if (!salva()) return; mesVer = [...ms].sort().pop() || mk(); vai('mes');
  fala(`Pronto! ${pl(n, 'lançamento entrou', 'lançamentos entraram')} na sua conta. 🎉${r ? '<br>' + r : ''}`, bt('fecha', 'Ver meu mês', 'main'));
}

/* ---------- Curso ---------- */
const K = window.Curso;
T.curso = () => { const n = K.n(S), prox = K.AULAS.findIndex((_, i) => !K.feita(S, i));
  return `<h2>Curso da Zuri</h2><p>${n === 0 ? 'São 8 aulas curtinhas. Cada desafio vale uma medalha.' : n < 8 ? `Você já tem ${pl(n, 'medalha', 'medalhas')} de 8. Bora pra próxima?` : 'Você terminou o curso inteiro! 🎉'}</p>${barra(n / 8 * 100, 'o')}
${n === 8 ? bt('certificado', '🎓 Ver meu certificado', 'main full') : ''}
<div class="aulas">${K.AULAS.map((a, i) => { const f = K.feita(S, i), p = K.pronta(S, i, hoje()); return bt('aula', `<b>${f ? '✓' : i + 1}</b><span>${a.t}<small>${f ? 'Medalha ' + a.med : p ? 'Desafio feito! Pega sua medalha' : i === prox ? 'Sua próxima aula' : 'Desafio: ' + a.des.toLowerCase()}</small></span>`, f ? 'f' : '', `data-n="${i}"${i === prox ? ' style="box-shadow:inset 0 0 0 3px var(--gold)"' : ''}`); }).join('')}</div>
<h2>Minhas medalhas</h2><div class="meds">${K.AULAS.map((a, i) => `<div class="${K.feita(S, i) ? 'tem' : ''}"><i aria-hidden="true">${a.em}</i>${a.med}</div>`).join('')}<div class="${S.seen.med7 ? 'tem' : ''}"><i aria-hidden="true">🏅</i>Semana Firme</div></div>`; };
T.aula = () => { const i = F.n, a = K.AULAS[i], f = K.feita(S, i), p = K.pronta(S, i, hoje()), fa = a.falta && a.falta(S, hoje());
  return `${volta('curso')}<p class="soft">Aula ${i + 1} de 8</p><h2 style="margin-top:-10px">${a.t}</h2>
${a.video ? `<div id="vd">${bt('toca', '<span style="font-size:60px" aria-hidden="true">▶️</span>Ver o vídeo<span style="font-weight:500;font-size:16px">Precisa de internet</span>', 'video')}</div>` : '<p class="soft">🎬 O vídeo desta aula chega em breve. Aqui está o resumo:</p>'}
<div class="lei">${a.txt.map(t => `<p>${t}</p>`).join('')}</div>
<section class="bloco aviso"><h3>${a.em} Desafio</h3><p>${a.des}</p>${f ? `<p><b>Feito! A medalha ${a.med} é sua.</b></p>` : p ? bt('medalha', 'Pegar minha medalha', 'main') : `${fa ? `<p class="soft">${fa}</p>` : ''}${bt(a.faz[0], a.faz[1], 'main', `data-v="${a.faz[2] || ''}" data-p="${a.faz[2] || ''}" data-k="${mk()}"`)}${a.outro ? bt(a.outro[0], a.outro[1]) : ''}<p class="soft">Quando fizer, volta aqui e pega sua medalha.</p>`}</section>
${f && i < 7 ? bt('aula', 'Próxima aula ›', 'main full', `data-n="${i + 1}"`) : f ? bt('certificado', '🎓 Ver meu certificado', 'main full') : ''}`; };
function medalha() { const i = F.n, a = K.AULAS[i]; if (!K.pronta(S, i, hoje())) return; S.curso[i].fim = hoje(); if (!salva()) return; desenha(); conta(); const n = K.n(S), cor = ['#f0bd45', '#17938b', '#c22f29', '#fff'];
  fala(`<b>Medalha ${a.med}!</b><br>${n === 8 ? 'Foram as oito! Você se formou no Básico da Zuri. Eu tô muito feliz por você!' : ['Começou! E começar é a parte mais difícil.', 'Agora nada passa batido por você.', 'Você se pagou primeiro. Isso muda tudo.', 'Pode vir o susto, que você tá se preparando.', 'Cabeça fria, bolso quente!', 'Ninguém mais te engana com o mínimo.', 'Olhar de frente é pra quem tem coragem.', 'Agora seu sonho tem nome e tem preço.'][i]}<br><span class="soft">${n} de 8 medalhas</span>`,
    n === 8 ? bt('certificado', 'Ver meu certificado', 'main') + bt('fecha', 'Depois', 'linha') : bt('proxAula', 'Próxima aula', 'main') + bt('fecha', 'Agora não', 'linha'),
    `<div class="medal" aria-hidden="true" style="order:-1">${a.em}</div><div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, j) => `<i style="left:${(j * 37) % 100}%;background:${cor[j % 4]};animation-delay:${(j % 9) * .09}s"></i>`).join('')}</div>`); }
const confete = cor => `<div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, j) => `<i style="left:${(j * 37) % 100}%;background:${cor[j % 4]};animation-delay:${(j % 9) * .09}s"></i>`).join('')}</div>`;
function medalha7() { const d = C.sete(S); if (d.n < 7 || S.seen.med7) return; S.seen.med7 = hoje(); if (!salva()) return; desenha();
  fala(`<b>Medalha Semana Firme!</b><br>Você anotou 7 dias. ${d.besteira ? `Neles, foram <b>${R(d.besteira)}</b> em lanche, lazer e compras. Agora você enxerga!` : 'E não gastou nada com lanche nem lazer. Que força!'}`, bt('fecha', 'Uhuu!', 'main'), '<div class="medal" aria-hidden="true" style="order:-1">🏅</div>' + confete(['#f0bd45', '#17938b', '#c22f29', '#fff'])); }
let cert = null;
async function certificado() {
  if (K.n(S) < 8) return; fala('Tô preparando seu certificado…', ' ');
  const f = Object.values(S.curso).map(x => x.fim).sort().pop(); cert = await K.certificado(S.name, dm(f) + '/' + f.slice(0, 4)); const u = URL.createObjectURL(cert);
  $('dlgIn').innerHTML = `<img src="${u}" alt="Certificado: ${esc(S.name)} se formou no Básico da Zuri" style="width:100%;height:auto;border:0;border-radius:14px">` + bt('mandaCert', 'Salvar ou compartilhar', 'main') + `<a class="bt zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('🎓 Me formei no Básico da Zuri! Foram 8 aulas e 8 desafios pra cuidar melhor do meu dinheiro. Faz a conta comigo também 👉 @zurivanna.oficial')}">Contar no WhatsApp</a>` + bt('fecha', 'Fechar', 'linha'); }

/* ---------- Como usar ----------
   Quando o vídeo estiver no YouTube, cole o código dele aqui (o que vem depois de youtu.be/). Vazio = o botão não aparece. */
const VIDEO_USO = '';
T.ajuda = () => `${volta('mais')}<h2>Como usar o app</h2>
${VIDEO_USO ? `<a class="bt main" target="_blank" rel="noopener" href="https://youtu.be/${VIDEO_USO}">▶️ Ver o vídeo</a>` : ''}
${[['1', 'Gastou? Toca no vermelho', 'Coloca o valor, escolhe com o que foi e salva.', '#c22f29'], ['2', 'Recebeu? Toca no verde', 'Salário, bico, 13º. Tudo que entrar, você anota ali.', '#1d7c3c'], ['3', 'Olha o número grande', 'É quanto você ainda pode gastar este mês. A conta eu faço.', '#0b5a55']].map(p => `<section class="bloco" style="grid-template-columns:52px minmax(0,1fr);align-items:center"><b style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:25px;color:#fff;background:${p[3]}">${p[0]}</b><div><h3>${p[1]}</h3><p>${p[2]}</p></div></section>`).join('')}
${bt('ir', 'Entendi, vamos lá!', 'main full', 'data-v="inicio"')}
<h2>Dúvidas</h2>${[['Não gosto de digitar.', 'Toca no 🎤 e fala: “trinta reais no mercado”.'], ['Esqueci uns dias. E agora?', 'Continua de hoje. Se lembrar de algum gasto, anota e escolhe “Outro dia”.'], ['Anotei errado.', 'Toca em <b>Mês</b>, depois na anotação, e muda ou apaga.'], ['Alguém vê minhas contas?', 'Não. O que você anota fica só neste celular.'], ['E se eu trocar de celular?', 'Em <b>Mais</b>, toca em <b>Guardar cópia</b>. No celular novo, toca em <b>Já tenho uma cópia salva</b>.'], ['O dinheiro guardado fica no app?', 'Não. Aqui você só anota. O dinheiro continua onde você guarda de verdade.']].map(q => `<div class="bloco" style="gap:4px"><b>${q[0]}</b><p>${q[1]}</p></div>`).join('')}`;

/* ---------- Mais ---------- */
T.mais = () => { const h = C.vezesMeta(S, hoje()); return `<h2>Mais</h2>
${bt('ir', '👤 Meu nome e minha renda', '', 'data-v="dados"')}
${bt('ir', '❓ Como usar o app', '', 'data-v="ajuda"')}${bt('escolheMeta', '🎯 Minha meta: ' + nomeMeta())}
${S.pouco ? '' : S.level === 20 ? bt('nivel', '↩️ Voltar pra meta de 10%') : h >= 3 ? bt('nivel', '🚀 Subir pra meta de 20%') : `<section class="bloco"><h3>🔒 Meta de 20%</h3><p>Libera quando você bater os 10% em 3 meses. Já foram ${h} de 3.</p>${barra(h / 3 * 100, 'o')}</section>`}
${instalado() ? '' : bt('instala', '📲 Colocar na tela do celular')}
${bt('ir', '⏰ Criar lembretes', '', 'data-v="lembrete"')}
${bt('ir', '🛠️ Avisar um erro', '', 'data-v="erro"')}
${bt('ir', '📥 Trazer extrato do banco', '', 'data-v="extrato"')}
${bt('retro', '🎁 Minha retrospectiva')}
<section class="bloco"><h3>💾 Cópia de segurança</h3><p>Seus dados ficam só neste celular. Se perder ou trocar de aparelho, a cópia traz tudo de volta.</p><p class="soft">${S.backup ? 'Última cópia: ' + dm(S.backup) + '/' + S.backup.slice(0, 4) : 'Você ainda não fez nenhuma cópia.'}</p><div class="acoes">${bt('copia', 'Guardar cópia', 'main')}${bt('restaura', 'Trazer de volta')}</div></section>
<section class="bloco"><h3>💛 Me segue nas redes</h3><p>Toda semana tem dica e historinha nova.</p><div class="acoes">${redes()}</div></section>
${bt('zera', '🗑️ Apagar tudo', 'linha')}<p class="soft">A Zuri ajuda a organizar suas contas. Ela não indica banco nem investimento.</p><p class="soft">Pra saber se o app está ajudando, eu conto quantos aparelhos usam por dia. É só um número: não sei quem é você nem o que anotou.</p>`; };
/* ---------- Avisar um erro ----------
   Vai direto pro formulário do Google da Zurivanna. Só segue o que está na tela: nada de nome, salário ou gastos. */
let relato = { tipo: '', texto: '' };
const AVISO = 'https://docs.google.com/forms/d/e/1FAIpQLScJr2XAe_WxkNPdfgPAHY70nDMrGBIechVi66eKLEamJYnP-A/formResponse';
const ERROS = [['📵', 'O app não abriu direito'], ['🧮', 'A conta saiu errada'], ['📥', 'O extrato não leu'], ['🎬', 'O vídeo não tocou'], ['🔘', 'Um botão não funcionou'], ['💬', 'Outra coisa']];
const aparelho = () => `${iphone ? 'iPhone ou iPad' : (UA.match(/Android [\d.]+/) || UA.match(/Windows|Macintosh|Linux/) || ['Outro'])[0]}, ${(UA.match(/SamsungBrowser\/\d+|EdgA?\/\d+|Firefox\/\d+|(?:CriOS|Chrome)\/\d+|Version\/[\d.]+/) || ['navegador?'])[0].replace('Version', 'Safari').replace('CriOS', 'Chrome').replace('/', ' ')}, tela ${innerWidth}x${innerHeight}${instalado() ? ', na tela inicial' : ''}${dentroDeRede ? ', dentro de rede social' : ''}`;
const semNumeros = t => t.replace(/\d(?:[ .\-\/]?\d){7,}/g, '•••');
T.erro = () => `${volta(S.name ? 'mais' : 'cadastro')}<h2>Avisar um erro</h2><form class="p" id="fErro" style="padding:0"><p>O que deu errado?</p>
<div class="cats">${ERROS.map(([e, t]) => `<button type="button" data-a="tipoErro" aria-pressed="${relato.tipo === t}"><span aria-hidden="true">${e}</span>${t}</button>`).join('')}</div>
<label for="tErro">Me conta o que aconteceu<textarea id="tErro" rows="4" maxlength="600" placeholder="Exemplo: anotei 30 reais e apareceu 300">${esc(relato.texto || '')}</textarea></label>
<p class="soft">🔒 Não escreve senha, CPF nem dados do banco. Seu nome, seu salário e seus gastos não vão junto. Só vai o que você escreveu e o tipo do seu aparelho (${esc(aparelho())}).</p>
<p class="erro" id="erro" role="alert"></p><button class="main full" id="bErro">Enviar aviso</button></form>`;
async function mandaErro() {
  relato.texto = $('tErro').value.trim();
  if (!relato.tipo && !relato.texto) { $('erro').textContent = 'Toca no que deu errado ou me conta com as suas palavras.'; return; }
  const b = $('bErro'); b.disabled = true; b.textContent = 'Enviando...';
  try {
    if (!navigator.onLine) throw 0;
    await fetch(AVISO, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ 'entry.11009214': relato.tipo || 'Não escolheu', 'entry.1617661875': semNumeros(relato.texto) || '(sem texto)', 'entry.660606855': aparelho() }) });
    relato.tipo = relato.texto = ''; vai(S.name ? 'mais' : 'cadastro'); fala('Obrigada por me avisar! 💛 Vou olhar isso.<br><br>Seu aviso é anônimo, então não consigo te responder por aqui. Se quiser resposta, comenta num vídeo meu.', bt('fecha', 'Combinado', 'main'));
  } catch (e) { b.disabled = false; b.textContent = 'Enviar aviso'; $('erro').textContent = 'Não consegui enviar. Vê se a internet tá ligada e tenta de novo. Seu texto continua aqui.'; }
}
T.lembrete = () => `${volta('mais')}<h2>Criar lembretes</h2><p>Sua agenda te avisa todo dia pra anotar, e todo dia 1º pra ver o resumo.</p><label for="lHora">Que horas eu te lembro?<input id="lHora" type="time" value="20:00"></label>
${bt('icsBaixa', 'Colocar na agenda', 'main full')}<p class="soft">Vai baixar um arquivo. Toca nele e confirma na sua agenda.</p>
<h3>Usa a Agenda do Google?</h3><a class="bt" id="gDia" target="_blank" rel="noopener">Lembrete de todo dia</a><a class="bt" id="gMes" target="_blank" rel="noopener">Lembrete do dia 1º</a>`;
function linksAgenda() {
  const h = $('lHora').value || '20:00', g = (t, d, hr, r) => { const x = d.replace(/-/g, '') + 'T' + hr.replace(':', '') + '00', [a, b] = hr.split(':').map(Number), f = b < 50 ? C.pad(a) + ':' + C.pad(b + 10) : C.pad(a) + ':59'; return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t) + '&dates=' + x + '/' + d.replace(/-/g, '') + 'T' + f.replace(':', '') + '00&recur=' + encodeURIComponent('RRULE:' + r); };
  $('gDia').href = g('Faz a conta comigo! Anotar os gastos', hoje(), h, 'FREQ=DAILY'); $('gMes').href = g('Ver o resumo do mês com a Zuri', C.somaMes(mk(), 1) + '-01', '09:00', 'FREQ=MONTHLY;BYMONTHDAY=1');
}
let baixar = null; try { window.claude && window.claude.use && window.claude.use('downloads').then(d => baixar = d).catch(() => {}); } catch (e) {}
async function arquivo(nome, tipo, txt, divide) {
  if (baixar) { await baixar.save({ filename: nome, data: txt }); return; }
  const f = new File([txt], nome, { type: tipo });
  if (divide && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
}
$('arq').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let N = null;
  try { const o = JSON.parse(await f.text()); N = C.arruma(o.app === 'faz-a-conta-comigo' ? o.dados : null); } catch (x) {}
  if (!N || !N.name) return fala('Esse arquivo não é uma cópia do app. Procura o que começa com <b>zuri-copia</b>.');
  volver = N; fala(`Achei a cópia de <b>${esc(N.name)}</b>, com ${pl(N.items.length, 'anotação', 'anotações')}.${S.name && !demo ? ' Ela vai ficar no lugar do que está no app agora.' : ''}`, bt('restauraSim', 'Trazer de volta', 'main') + bt('fecha', 'Cancelar', 'linha'));
});
let volver = null;

/* ---------- Retrospectiva ---------- */
function anoRetro() { const h = hoje(), a = Number(h.slice(0, 4)), md = h.slice(5), r = md >= '12-26' ? a : md <= '01-15' ? a - 1 : 0; return r && C.meses(S).filter(k => k.startsWith(r + '-')).length >= 2 ? r : 0; }
function slides() {
  const a = anoRetro() || Number(hoje().slice(0, 4)), D = C.ano(S, a, hoje()), tc = D.top && cat('out', D.top[0]), em = (e, h) => `<div class="em" aria-hidden="true">${e}</div>${h}`;
  const o = [em('🎁', `<h2>Sua Retrospectiva ${a}</h2><p>${esc(S.name)}, vamos ver como foi seu ano?</p>`), em('🐷', `<p>Este ano você guardou</p><div class="num">${R(D.sav)}</div><p class="soft">${D.sav ? 'Dinheiro que podia ter sumido no mês.' : 'Tudo bem. Você começou a anotar, e isso já é o primeiro passo.'}</p>`)];
  if (D.usados) o.push(`<h2>Você bateu a meta em ${D.metas} de ${pl(D.usados, 'mês', 'meses')}</h2><div class="ms">${D.ms.map(x => `<div class="${x.bateu ? 'ok' : ''}">${MES[x.m - 1].slice(0, 3)}<br>${x.bateu ? '✓' : x.atual && x.tem ? '…' : '–'}</div>`).join('')}</div><p>${D.metas === 0 ? 'Cada real anotado já te ensinou muito.' : D.metas === 1 ? 'Conseguiu uma vez, consegue de novo! 💪' : 'Você provou que consegue! 💪'}</p>`);
  if (D.melhor) o.push(em('🏆', `<p>Seu melhor mês foi</p><div class="num">${MES[D.melhor.m - 1]}</div><p>Guardou ${Math.round(D.melhor.pct)}% do que entrou</p>`));
  if (tc) o.push(em(tc[1], `<p>Onde mais foi dinheiro</p><div class="num" style="font-size:34px">${tc[2]}</div><p>${R(D.top[1])} no ano</p>`));
  if (D.dn) o.push(em('🍔', `<p>Delivery e lanche</p><div class="num">${pl(D.dn, 'vez', 'vezes')}</div><p>${R(D.dv)} no ano. O fogão mandou lembranças! 😅</p>`));
  if (D.rec > 1) o.push(em('🔥', `<p>Seu recorde foi</p><div class="num">${D.rec} dias</div><p>seguidos anotando</p>`));
  o.push(em('🚀', `<h2>E em ${a + 1}?</h2><p>${S.pouco ? 'Continuar guardando toda semana. Um dia, subir pros 10%.' : S.level === 20 ? 'Manter os 20% e cuidar do seu sonho.' : C.vezesMeta(S, hoje()) >= 3 ? 'Você já pode subir pra meta de 20%!' : 'Guardar 10% em 3 meses e liberar a meta de 20%.'}</p><p><b>E você, faria o quê?</b></p>`));
  const z = `🎁 Minha Retrospectiva ${a} com a Zuri: guardei ${Math.round(D.pct)}% do que entrou${D.metas ? `, bati a meta em ${pl(D.metas, 'mês', 'meses')}` : ''}${D.rec > 1 ? ` e anotei ${D.rec} dias seguidos 🔥` : ''}! Faz a conta comigo também 👉 @zurivanna.oficial`;
  o.push(`<p>Minha Retrospectiva ${a}</p><div class="num">${Math.round(D.pct)}%</div><p>do que entrou foi guardado</p><p>${D.metas ? `✅ ${pl(D.metas, 'mês', 'meses')} na meta<br>` : ''}${D.rec > 1 ? `🔥 ${D.rec} dias seguidos` : ''}</p><b style="color:var(--gold)">@zurivanna.oficial</b><a class="bt zap full" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(z)}">Mandar no WhatsApp</a><p class="soft">Seu salário não aparece.</p>`);
  return o;
}
T.retro = () => { const s = slides(); sIdx = Math.max(0, Math.min(sIdx, s.length - 1)); return `${volta('inicio')}<div class="slide" aria-live="polite">${s[sIdx]}</div><p class="soft" style="text-align:center">${sIdx + 1} de ${s.length}</p><div class="dois">${bt('slide', '‹ Voltar', '', `data-n="-1" ${sIdx ? '' : 'disabled style="opacity:.3"'}`)}${sIdx < s.length - 1 ? bt('slide', 'Próximo ›', 'main', 'data-n="1"') : bt('ir', 'Fechar', 'main', 'data-v="inicio"')}</div>`; };

/* ---------- Exemplo ---------- */
function exemplo() {
  demo = true; S = C.novo(); S.name = 'Maria'; S.salary = 180000; S.day = 5; S.start = C.somaDias(hoje(), -200); let id = 1; const h = hoje();
  const P = (t, c, v, d, x) => { if (d <= h) { S.items.push({ id: id++, t, c, v, d, ...x }); S.days[d] = 1; } };
  for (let i = 5; i >= 0; i--) { const k = C.somaMes(mk(), -i), d = n => C.diaNoMes(k, n), g = [8, 11, 5, 12, 10, 6][5 - i];
    P('in', 'salario', 180000, d(5)); P('save', 'guardar', 1800 * g, d(6), { pot: i % 3 ? 'reserva' : 'sonho' }); P('out', 'moradia', 55000, d(6)); P('out', 'contas', 14350, d(8)); P('out', 'mercado', 21890, d(7)); P('out', 'mercado', 16240, d(16)); P('out', 'transporte', 9600, d(9)); P('out', 'delivery', 3890, d(12)); P('out', 'delivery', 4250, d(18)); P('out', 'lazer', 6000, d(14)); }
  for (let i = 1; i < 9; i++) S.days[C.somaDias(h, -i)] = 1;
  S.carnes = [{ id: 9001, shop: 'Loja de móveis', v: 8900, n: 10, ini: 7, prox: C.somaDias(h, 3) }]; S.curso = { 0: { ini: C.somaDias(h, -5), fim: C.somaDias(h, -5) }, 1: { ini: C.somaDias(h, -5), fim: C.somaDias(h, -2) } }; S.pots.reserva.goal = 180000; S.pots.sonho = { name: 'praia', goal: 90000, ini: 0 }; S.seen.med7 = h; S.seen.sonho = 1; vai('inicio');
}

/* ---------- Ações ---------- */
function vai(v) { vista = v; if (v === 'mes' && !mesVer) mesVer = mk(); desenha(); scrollTo(0, 0); }
function desenha() { topo(); $('tela').innerHTML = T[vista](); if (vista === 'anotar') extra(); if (vista === 'confere') pintaEx(); if (vista === 'lembrete') { linksAgenda(); $('lHora').addEventListener('input', linksAgenda); } }
const A = {
  instala: async () => { if (convite) { convite.prompt(); const r = await convite.userChoice.catch(() => ({})); convite = null; if (r.outcome === 'accepted') desenha(); return; }
    fala(dentroDeRede ? 'Primeiro toca nos três pontinhos e escolhe <b>Abrir no navegador</b>.' : iphone ? passosIphone + '<br><br>No iPhone, o app da tela começa vazio. Antes, toca em <b>Guardar cópia</b>, e lá dentro usa <b>Trazer de volta</b>.' : 'Toca nos <b>três pontinhos</b> do navegador e escolhe <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.'); },
  aula: d => { F = { n: Number(d.n) }; if (!S.curso[F.n]) { S.curso[F.n] = { ini: hoje() }; salva(); } vai('aula'); }, medalha, certificado, proxAula: () => { fecha(); A.aula({ n: F.n + 1 }); },
  toca: () => { $('vd').innerHTML = `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${K.AULAS[F.n].video}?autoplay=1&playsinline=1&rel=0" title="Vídeo da aula" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; },
  semDivida: () => { S.seen.semdivida = 1; salva(); desenha(); medalha(); }, mandaCert: async () => { try { await arquivo('certificado-zuri.png', 'image/png', cert, true); } catch (e) { if (e.name !== 'AbortError') fala('O celular não deixou salvar. Segura o dedo na imagem e escolhe salvar.', bt('certificado', 'Ver o certificado de novo', 'main') + bt('fecha', 'Fechar', 'linha')); } },
  escolheEx: () => $('arqEx').click(), senhaNao: () => respondeSenha ? respondeSenha(null) : fecha(), trazer: () => { const s = somaEx(); if (!s.n) { const m = E.l.filter(x => x.mexeu && x.e === 'x' && !x.ja); return E.l.some(x => !x.e) ? fala('Escolhe a categoria de pelo menos um lançamento.') : fala('Não tem nada novo pra salvar neste arquivo.' + (m.length ? ' Mas já aprendi o que não contar.' : ''), bt('fechaEx', 'Entendi', 'main')); }; s.falta ? fala(`Ainda tem ${pl(s.falta, 'lançamento', 'lançamentos')} sem categoria. Se salvar agora, ${s.falta === 1 ? 'ele fica' : 'eles ficam'} de fora.`, bt('fecha', 'Voltar e escolher', 'main') + bt('trazerSim', 'Salvar sem eles', 'linha')) : trazer(); }, fechaEx: () => { for (const x of E.l) if (x.mexeu && x.e && /^[a-z ]+$/.test(x.k)) S.learn[x.k] = x.e; E = null; salva(); fecha(); vai('mes'); }, trazerSim: () => { fecha(); trazer(); },
  ir: d => { fecha(); if (d.v === 'mes') mesVer = vista === 'resumo' || vista === 'anotar' ? mesVer : mk(); vai(d.v); },
  medalha7, renda: (d, b) => { for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); const v = d.n === '1'; $('cSalT').textContent = pergunta(v); $('cAj').textContent = ajuda(v); $('cDiaL').style.display = v ? 'none' : ''; $('erro').textContent = ''; },
  sonha: d => { fecha(); const k = d.n === 'reserva' ? 'reserva' : 'sonho'; F = { pot: k }; vai('meta'); if (k === 'sonho') $('mNome').value = d.n; $(k === 'sonho' && !d.n ? 'mNome' : 'mVal').focus(); },
  fecha, gastei: () => abre('out'), recebi: () => abre('in'), mic, puxao, grava, exemplo,
  sairExemplo: () => { demo = false; carrega(); mesVer = null; vai(S.name ? 'inicio' : 'cadastro'); },
  cat: (d, b) => { F.c = d.c; for (const x of $('cats').children) x.setAttribute('aria-pressed', x === b); $('erro').textContent = ''; extra(); },
  pote: (d, b) => { F.pot = d.p; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); },
  dia: (d, b) => { for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); const o = d.d === 'x'; $('data').hidden = !o; if (!o) F.d = d.d; else { try { $('data').showPicker(); } catch (e) { $('data').focus(); } } },
  nada: () => { marcaDia(); S.seen.nada = hoje(); salva(); desenha(); fala(`Dia sem gastar nada! 😇<br>🔥 ${pl(C.sequencia(S, hoje()), 'dia seguido', 'dias seguidos')} anotando.`, bt('fecha', 'Boa!', 'main')); },
  adia: d => { S.snooze[d.k] = C.somaDias(hoje(), Number(d.n)); salva(); desenha(); }, viu: d => { S.seen[d.k] = 1; salva(); desenha(); },
  salCaiu: () => { poe({ t: 'in', c: 'salario', v: S.salary, d: C.diaNoMes(mk(), S.day) }); salva(); desenha(); }, salOutro: () => abre('in', { c: 'salario' }),
  separei: d => fala(`Pra qual pote vão os ${R(Number(d.n))}?`, bt('separaEm', '🛟 Reserva de emergência', 'main', `data-n="${d.n}" data-p="reserva"`) + bt('separaEm', '🌟 ' + nomeSonho(), '', `data-n="${d.n}" data-p="sonho"`)),
  separaEm: d => { poe({ t: 'save', c: 'guardar', v: Number(d.n), pot: d.p }); const r = refez(); salva(); desenha(); fala(r || 'Muito bem! <b>Você se pagou primeiro.</b> 💪<br>O que sobrou é pra viver o mês.'); },
  guardaParte: d => { fecha(); abre('save', { v: Number(d.n) || '' }); }, guarda: d => abre('save', { pot: d.p }),
  mesMuda: d => { mesVer = C.somaMes(mesVer, Number(d.n)); desenha(); }, verResumo: d => { mesVer = d.k; S.seen.vres = hoje(); salva(); if (d.k < mk()) { S.seen.resumo = d.k; salva(); } vai('resumo'); },
  edita: d => { const x = S.items.find(x => x.id === Number(d.n)); if (!x) return; if (x.t === 'use' || x.carne) { F = { id: x.id }; return fala(`Quer apagar esta anotação de ${R(x.v)}?${x.carne ? ' A parcela volta a ficar aberta.' : ' O dinheiro volta pro pote.'}`, bt('apagaSim', 'Apagar', 'main') + bt('fecha', 'Deixar como está', 'linha')); } abre(x.t, { ...x }); },
  apaga: () => fala('Apagar esta anotação?', bt('apagaSim', 'Apagar', 'main') + bt('fecha', 'Deixar como está', 'linha')),
  apagaSim: () => { const x = S.items.find(x => x.id === F.id); if (x && x.t === 'save' && C.saldo(S, x.pot || 'reserva') < x.v) return fala('Esse dinheiro já foi usado do pote. Apaga primeiro a retirada.'); S.items = S.items.filter(y => y !== x); if (x && x.t === 'use' && !S.items.some(y => y.t === 'use' && y.pot === 'reserva')) S.rebuild = 0; refez(); salva(); fecha(); vai('mes'); },
  novoCarne: () => { fecha(); vai('carne'); },
  pagaCarne: d => { const c0 = S.carnes.find(c => c.id === Number(d.n)), c = c0 && C.carne(S, c0, hoje()); if (!c || !c.faltam) return; poe({ t: 'out', c: 'carne', v: c.v, carne: c.id }); salva(); vista === 'anotar' ? vai('inicio') : desenha(); const f = c.faltam - 1;
    fala(f ? `Parcela paga! ${f === 1 ? '<b>Falta só 1!</b>' : f <= 3 ? `<b>Faltam só ${f}!</b>` : `Faltam ${f}.`}` : `<b>Quitou o carnê ${esc(c.shop)}!</b> 🎉<br>Mês que vem sobram ${R(c.v)}. Que tal mandar uma parte pro seu sonho?`, bt('fecha', f ? 'Beleza' : 'Livre!', 'main')); },
  tiraCarne: d => fala('Apagar este carnê? As parcelas que você já pagou continuam no seu mês.', bt('tiraCarneSim', 'Apagar carnê', 'main', `data-n="${d.n}"`) + bt('fecha', 'Deixar como está', 'linha')),
  tiraCarneSim: d => { const n = Number(d.n); S.carnes = S.carnes.filter(c => c.id !== n); for (const x of S.items) if (x.carne === n) delete x.carne; salva(); fecha(); desenha(); },
  meta: d => { F = { pot: d.p }; vai('meta'); }, usei: d => { if (!C.saldo(S, d.p)) return fala('Este pote ainda tá vazio. Bora colocar o primeiro dinheirinho?', bt('guarda', '+ Guardar', 'main', `data-p="${d.p}"`) + bt('fecha', 'Depois', 'linha')); F = { pot: d.p, c: null }; vai('usei'); },
  gravaUso: () => gravaUso(), tipoUso: d => { fecha(); gravaUso(d.c); },
  escolheMeta: () => fala('<b>Quanto dá pra guardar agora?</b><br><span class="soft">Pouco também vale. Você muda quando quiser.</span>', [500, 1000, 2000].map(v => bt('poeMeta', `${R(v)} por semana`, S.pouco === v ? 'linha' : '', `data-n="${v}"`)).join('') + bt('poeMeta', '10% do que eu ganho', S.pouco || S.level === 20 ? '' : 'linha', 'data-n="0"') + bt('fecha', 'Deixar como está', 'linha')),
  poeMeta: d => { S.pouco = Number(d.n); S.level = 10; S.seen.subiu = C.somaMes(mk(), -1); S.seen.meta = 1; salva(); desenha(); fala(S.pouco ? `Combinado! <b>${R(S.pouco)} por semana.</b><br>Em um ano, são ${R(S.pouco * 52)}. 💚` : 'Combinado! <b>10% do que você ganha.</b> Se apertar, é só mudar.', bt('fecha', 'Bora!', 'main')); },
  ficaMeta: d => { S.seen.subiu = d.k; salva(); desenha(); },
  nivel: () => { S.level = S.level === 10 ? 20 : 10; S.seen.sobe = 1; salva(); desenha(); fala(S.level === 20 ? 'Meta de 20%! 🚀 Se apertar, você volta pros 10% quando quiser.' : 'Voltamos pros 10%. O importante é continuar guardando.'); },
  tipoErro: (d, b) => { relato.tipo = b.lastChild.textContent; $('erro').textContent = ''; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); },
  icsBaixa: async () => { try { await arquivo('lembretes-zuri.ics', 'text/calendar', C.ics($('lHora').value || '20:00', hoje())); } catch (e) { if (e.name !== 'AbortError') fala('O celular não deixou baixar. Usa os botões da Agenda do Google aí embaixo.'); } },
  copia: async () => { if (demo) return fala('Isto é um exemplo. A cópia funciona quando você usar com os seus dados.'); try { await arquivo('zuri-copia-' + hoje() + '.json', 'application/json', JSON.stringify({ app: 'faz-a-conta-comigo', dados: { ...S, backup: hoje() } }), true); S.backup = hoje(); salva(); desenha(); fala('Pronto! Guarda esse arquivo num lugar seguro: no seu e-mail, no Drive ou numa conversa sua no WhatsApp. Ele tem as suas contas, então não manda pra outras pessoas.'); } catch (e) { if (e.name !== 'AbortError') fala('A cópia não foi salva. Tenta de novo.'); } },
  restaura: () => $('arq').click(), restauraSim: () => { demo = false; S = volver; mesVer = null; salva(); vai('inicio'); fecha(); },
  zera: () => fala('Apagar <b>tudo</b>? Não dá pra desfazer.', bt('zeraSim', 'Apagar tudo', 'full gr g') + bt('fecha', 'Não apagar', 'linha')),
  zeraSim: () => { if (!demo) try { localStorage.removeItem(CHAVE); } catch (e) {} demo = false; S = C.novo(); carrega(); mesVer = null; fecha(); vai(S.name ? 'inicio' : 'cadastro'); },
  retro: () => { sIdx = 0; const r = anoRetro(); if (r) { S.seen.retro = String(r); salva(); } S.items.length ? vai('retro') : fala('Ainda não tem nada anotado. Anota uns dias e volta aqui!'); }, slide: d => { sIdx += Number(d.n); desenha(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset, b); });
document.addEventListener('submit', e => { e.preventDefault(); ({ fErro: mandaErro, fCad: lerCadastro, fCarne: gravaCarne, fMeta: gravaMeta, fSenha: () => respondeSenha && respondeSenha($('senha').value), fFala: () => entendeu($('fala').value) })[e.target.id](); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'valor') { e.preventDefault(); vista === 'usei' ? gravaUso() : grava(); } });
/* ---------- Contador anônimo ----------
   Uma vez por dia, avisa que alguém usou o app. Não vai nome, valor nem código do aparelho. Só conta no endereço oficial. */
const CONTADOR = 'https://docs.google.com/forms/d/e/1FAIpQLSfTsPjFqWFhiM8cfvNVmLWIqBJUhKpC7etcNnDIB9iKQY_FXw/formResponse';
let contando = false;
async function conta() {
  if (contando || demo || !S.name || location.hostname !== 'zurivanna.digital') return;
  let c; try { c = JSON.parse(localStorage.getItem('zuri-conta') || '{}') || {}; } catch (e) { return; }
  const h = hoje(), dias = Math.max(0, Math.round((new Date(h + 'T12:00') - new Date((S.start || h) + 'T12:00')) / 864e5));
  const lista = []; if (c.dia !== h) lista.push(['dia', h, !c.dia && dias === 0 ? 'Começou' : `Voltou (dia ${dias})`]); if (!c.curso && K.n(S) === 8) lista.push(['curso', 1, 'Terminou o curso']);
  contando = true;
  try { for (const [k, v, uso] of lista) { if (!navigator.onLine) break; await fetch(CONTADOR, { method: 'POST', mode: 'no-cors', keepalive: true, credentials: 'omit', body: new URLSearchParams({ 'entry.573955526': uso }) }); c[k] = v; localStorage.setItem('zuri-conta', JSON.stringify(c)); } } catch (e) {}
  contando = false;
}
addEventListener('online', conta);
let diaTela = hoje(); document.addEventListener('visibilitychange', () => { if (!document.hidden) conta(); if (!document.hidden && diaTela !== hoje()) { diaTela = hoje(); if (vista === 'inicio') desenha(); } });

function comeca(d) {
  carrega(); vista = S.name ? 'inicio' : 'cadastro';
  if (d && d.demo) exemplo(); else if (d && d.vista && T[d.vista] && d.vista !== 'confere' && (S.name || d.vista === 'cadastro')) { vista = d.vista; F = d.F; mesVer = d.mesVer; }
  desenha(); if (d && d.val && !d.demo) for (const [i, v] of d.val) if ($(i)) $(i).value = v;
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ demo, vista, F, mesVer, val: [...$('tela').querySelectorAll('input[id]')].map(i => [i.id, i.value]) }));
comeca(); conta(); if (hot && hot.ready) hot.ready(d => { if (d && d.vista) comeca(d); });
}
