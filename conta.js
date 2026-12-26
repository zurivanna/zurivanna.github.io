/* Faz a conta comigo — contas do app (sem tela). Todo dinheiro é guardado em CENTAVOS, pra conta nunca sair errada. */
(function (raiz) {
'use strict';
const CATS = [
  ['mercado','🛒','Mercado','ess'], ['contas','💡','Contas da casa','ess'], ['moradia','🏠','Moradia','ess'],
  ['transporte','🚌','Transporte','ess'], ['saude','💊','Saúde','ess'], ['educacao','🎒','Educação e filhos','ess'],
  ['delivery','🍔','Delivery e lanche','vida'], ['lazer','🎉','Lazer e compras','vida'],
  ['dividas','💳','Dívidas e parcelas','div'], ['carne','🧾','Carnê ou crediário','div'], ['guardar','🐷','Guardei','save']];
const INCATS = [['salario','💼','Salário'], ['extra','🛠️','Bico ou extra'], ['decimo','🎄','13º'], ['outro','💰','Outro']];
const MOTIVOS = [['saude','💊','Saúde'], ['conserto','🔧','Conserto'], ['renda','💼','Fiquei sem renda'], ['inesperada','📄','Conta inesperada'], ['outra','💬','Outra coisa']];
/* Médias do Banco Central, outubro de 2026 (ao mês). Atualizar aqui quando mudar. */
const JUROS = { cartao: 0.152, cheque: 0.074, fonte: 'Médias do Banco Central, outubro de 2026' };

const pad = n => String(n).padStart(2, '0');
const dKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const mKey = d => dKey(d).slice(0, 7);
const paraData = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d || 1, 12); };
const somaDias = (k, n) => { const d = paraData(k); d.setDate(d.getDate() + n); return dKey(d); };
const somaMes = (mk, n) => { const d = paraData(mk + '-01'); d.setMonth(d.getMonth() + n); return mKey(d); };
const ultimoDia = mk => { const [a, m] = mk.split('-').map(Number); return new Date(a, m, 0).getDate(); };
const diaNoMes = (mk, dia) => mk + '-' + pad(Math.min(dia, ultimoDia(mk)));

const brl = c => { const neg = c < 0; c = Math.abs(Math.round(c)); const r = Math.floor(c / 100).toString().replace(/\B(?=(\d{3})+$)/g, '.');
  return (neg ? '− ' : '') + 'R$ ' + r + (c % 100 ? ',' + pad(c % 100) : ''); };
/* "1.234,56" · "1.200" · "30,5" · "12.50" -> centavos */
function valor(s) {
  s = String(s == null ? '' : s).replace(/r\$|\s/gi, '');
  if (!/^\d[\d.,]*$/.test(s)) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return isFinite(n) ? Math.round(n * 100) : NaN;
}

const novo = () => ({ v: 2, name: '', salary: 0, varia: 0, day: 5, level: 10, pouco: 0, start: '', items: [], days: {}, carnes: [],
  pots: { reserva: { goal: 0, ini: 0 }, sonho: { name: '', goal: 0, ini: 0 } }, rebuild: 0, snooze: {}, seen: {}, learn: {}, curso: {}, backup: '' });
/* Confere um backup antes de aceitar: só entra o que tem formato certo. */
function arruma(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.items)) return null;
  const S = novo(), int = (x, d = 0) => Number.isFinite(x) && x >= 0 ? Math.round(x) : d, txt = (x, n = 40) => typeof x === 'string' ? x.slice(0, n) : '';
  const data = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && dKey(paraData(x)) === x;
  S.name = txt(o.name); S.salary = int(o.salary); S.varia = o.varia ? 1 : 0; S.day = Math.min(31, Math.max(1, int(o.day, 5))); S.level = o.level === 20 ? 20 : 10; S.pouco = [500, 1000, 2000].includes(o.pouco) ? o.pouco : 0;
  S.start = data(o.start) ? o.start : ''; S.rebuild = int(o.rebuild); S.backup = data(o.backup) ? o.backup : '';
  const okc = { in: INCATS.map(c => c[0]), out: CATS.filter(c => c[3] !== 'save').map(c => c[0]), save: ['guardar'], use: MOTIVOS.map(c => c[0]).concat('vontade', 'sonho') };
  for (const x of o.items) {
    if (!x || !okc[x.t] || !okc[x.t].includes(x.c) || !data(x.d) || !(x.v > 0)) continue;
    const y = { id: int(x.id), t: x.t, c: x.c, v: int(x.v), d: x.d };
    if (x.pot === 'sonho' || x.pot === 'reserva') y.pot = x.pot; if (x.carne) y.carne = int(x.carne); if (x.n) y.n = txt(x.n, 60); if (x.f) y.f = txt(x.f, 120);
    S.items.push(y);
  }
  for (const k of Object.keys(o.days || {})) if (data(k)) S.days[k] = 1;
  for (const c of Array.isArray(o.carnes) ? o.carnes : []) if (c && c.v > 0 && c.n > 0 && data(c.prox)) S.carnes.push({ id: int(c.id), shop: txt(c.shop), v: int(c.v), n: int(c.n), ini: int(c.ini), prox: c.prox });
  const p = o.pots || {}; for (const k of ['reserva', 'sonho']) if (p[k]) { S.pots[k].goal = int(p[k].goal); S.pots[k].ini = int(p[k].ini); }
  S.pots.sonho.name = txt(p.sonho && p.sonho.name);
  for (const g of ['snooze', 'seen']) for (const [k, v] of Object.entries(o[g] || {})) if (/^[\w-]{1,30}$/.test(k) && (typeof v === 'string' || v === 1)) S[g][k] = txt(v) || 1;
  for (const [k, v] of Object.entries(o.curso || {})) if (/^[0-7]$/.test(k) && v && data(v.ini)) S.curso[k] = data(v.fim) ? { ini: v.ini, fim: v.fim } : { ini: v.ini };
  for (const [k, v] of Object.entries(o.learn || {}).slice(-400)) if (/^[a-z ]{1,40}$/.test(k) && /^(x|(in|out|save):[a-z]+)$/.test(v)) S.learn[k] = v;
  return S;
}

function totais(S, mk) {
  const t = { in: 0, out: 0, sav: 0, vontade: 0, renda: 0, by: {}, n: {}, it: [] };
  for (const x of S.items) {
    if (x.d.slice(0, 7) !== mk) continue;
    t.it.push(x);
    if (x.t === 'in') t.in += x.v;
    else if (x.t === 'save') t.sav += x.v;
    else if (x.t === 'use') { if (x.c === 'vontade') t.vontade += x.v; if (x.c === 'renda') t.renda += x.v; }
    else { t.out += x.v; t.by[x.c] = (t.by[x.c] || 0) + x.v; t.n[x.c] = (t.n[x.c] || 0) + 1; }
  }
  t.meta = S.pouco ? S.pouco * 4 : Math.round(t.in * S.level / 100);   // “Começar com pouco”: valor por semana, 4 semanas no mês
  t.guardou = Math.max(0, t.sav - t.vontade);              // o que ficou guardado de verdade no mês
  t.falta = Math.max(0, t.meta - t.guardou);
  t.pct = t.in ? t.guardou / t.in * 100 : 0;
  t.bateu = (t.in > 0 || !!S.pouco) && t.guardou >= t.meta;
  t.bateu10 = t.in > 0 && t.guardou * 10 >= t.in;
  t.pode = t.in + t.renda - t.out - t.sav - (t.in ? t.falta : 0);       // entrou − saiu − meta
  t.top = Object.entries(t.by).sort((a, b) => b[1] - a[1])[0] || null;
  return t;
}
const meses = S => [...new Set(S.items.map(x => x.d.slice(0, 7)))].sort();
const vezesMeta = (S, hoje) => meses(S).filter(k => k < hoje.slice(0, 7) && totais(S, k).bateu10).length;
const saldo = (S, pot) => S.items.reduce((a, x) => (x.pot || 'reserva') !== pot ? a : x.t === 'save' ? a + x.v : x.t === 'use' ? a - x.v : a, S.pots[pot].ini);

function sequencia(S, hoje) { let n = 0, k = S.days[hoje] ? hoje : somaDias(hoje, -1); while (S.days[k]) { n++; k = somaDias(k, -1); } return n; }
/* Quantos dias a pessoa ficou sem anotar (0 se anotou hoje ou se nunca anotou) */
function ausente(S, hoje) { const u = Object.keys(S.days).filter(k => k <= hoje).sort().pop(); return u ? Math.round((paraData(hoje) - paraData(u)) / 864e5) : 0; }
/* Desafio dos 7 dias: vale qualquer dia anotado, não precisa ser seguido */
function sete(S) { const d = Object.keys(S.days).sort().slice(0, 7), q = new Set(d); return { n: d.length, besteira: S.items.reduce((a, x) => x.t === 'out' && (x.c === 'delivery' || x.c === 'lazer') && q.has(x.d) ? a + x.v : a, 0) }; }
function recorde(S, ano) { let r = 0, n = 0, ant = ''; for (const k of Object.keys(S.days).filter(k => !ano || k.startsWith(ano)).sort()) { n = ant && somaDias(ant, 1) === k ? n + 1 : 1; r = Math.max(r, n); ant = k; } return r; }
function semBesteira(S, mk) { const b = new Set(S.items.filter(x => x.t === 'out' && (x.c === 'delivery' || x.c === 'lazer')).map(x => x.d)); return Object.keys(S.days).filter(k => k.startsWith(mk) && !b.has(k)).length; }

/* Carnê: "prox" é o vencimento da próxima parcela no dia em que foi anotado. */
function carne(S, c, hoje) {
  const aqui = S.items.filter(x => x.carne === c.id).length, pagas = Math.min(c.n, c.ini + aqui), faltam = c.n - pagas;
  const venc = faltam ? diaNoMes(somaMes(c.prox.slice(0, 7), aqui), Number(c.prox.slice(8))) : '';
  return { ...c, pagas, faltam, venc, resta: faltam * c.v, atrasado: !!venc && venc < hoje };
}
/* Quanto de carnê ainda vence neste mês (ou já venceu) e não foi pago */
function carneNoMes(S, hoje) {
  let s = 0; for (const c0 of S.carnes) { const c = carne(S, c0, hoje); if (!c.faltam) continue;
    for (let i = 0; i < c.faltam; i++) { if (somaMes(c.venc.slice(0, 7), i) > hoje.slice(0, 7)) break; s += c.v; } } return s;
}
const juros = v => ({ cartao: Math.round(v * JUROS.cartao), cheque: Math.round(v * JUROS.cheque) });

function ano(S, a, hoje) {
  const D = { ano: a, sav: 0, in: 0, by: {}, dn: 0, dv: 0, ms: [] };
  for (let m = 1; m <= 12; m++) { const mk = a + '-' + pad(m), t = totais(S, mk); D.sav += t.guardou; D.in += t.in; D.dn += t.n.delivery || 0; D.dv += t.by.delivery || 0;
    for (const [c, v] of Object.entries(t.by)) D.by[c] = (D.by[c] || 0) + v;
    D.ms.push({ m, tem: t.in > 0, pct: t.pct, bateu: t.bateu10, atual: mk === hoje.slice(0, 7), futuro: mk > hoje.slice(0, 7) }); }
  const ok = D.ms.filter(x => x.tem && (!x.atual || x.bateu));
  D.usados = ok.length; D.metas = ok.filter(x => x.bateu).length;
  D.melhor = D.ms.filter(x => x.tem && x.pct > 0).sort((x, y) => y.pct - x.pct)[0] || null;
  D.top = Object.entries(D.by).sort((x, y) => y[1] - x[1])[0] || null;
  D.rec = recorde(S, String(a)); D.pct = D.in ? D.sav / D.in * 100 : 0;
  return D;
}

/* ---------- Entender frase: "trinta reais no mercado" ---------- */
const limpa = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const PAL = {
  contas: 'luz|energia|agua|internet|wifi|gas|botijao|telefone|celular|recarga|conta de luz|conta de agua',
  moradia: 'aluguel|condominio|iptu|prestacao da casa|casa propria',
  transporte: 'uber|99 ?pop|99 ?app|99 ?taxi|99 tecnologia|taxi|onibus|passagem|gasolina|combustivel|etanol|alcool|diesel|posto|estacionamento|pedagio|metro|trem|mototaxi|bilhete unico|oficina|pneu',
  delivery: 'ifood|delivery|lanche|pizza|pizzaria|hamburguer|hamburgueria|pastel|acai|marmita|marmitex|restaurante|lanchonete|sorvete|coxinha|rappi|aiqfome|refrigerante|salgado|churrasquinho|mcdonalds|burger king|bk',
  saude: 'farmacia|drogaria|drogasil|remedio|medico|medica|dentista|exame|consulta|oculos|hospital|clinica|plano de saude',
  educacao: 'escola|material escolar|faculdade|curso|creche|fralda|uniforme|mensalidade|livro|caderno|leite do bebe|brinquedo|papelaria',
  lazer: 'cinema|roupa|sapato|tenis|bar|cerveja|show|shopping|presente|netflix|spotify|passeio|viagem|festa|jogo|praia|maquiagem|salao|perfume|shopee|shein|unha|cabelo',
  dividas: 'divida|emprestimo|parcela|cartao|fatura|juros|acordo|financiamento',
  mercado: 'mercado|supermercado|mercadinho|feira|acougue|padaria|hortifruti|atacadao|atacado|assai|carrefour|sacolao|pao|carne|arroz|feijao|leite|compra do mes|compras do mes|quitanda|verdura|fruta' };
const RX = Object.entries(PAL).map(([c, p]) => [c, new RegExp('(?:^|[^a-z0-9])(?:' + p + ')(?:s|es)?(?![a-z0-9])')]);
function categoria(txt) { if (/carn[êe]s?\s+d[aeo]|carnê|credi[aá]rio/i.test(txt) && !/carne d[eo] (boi|porco|sol|frango)/i.test(txt)) return 'carne'; const l = limpa(txt); for (const [c, r] of RX) if (r.test(l)) return c; return null; }

const UNI = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9 };
const DEZ = { dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90 };
const CEN = { cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
function numeros(l) {
  const w = l.replace(/r\$\s*/g, '').match(/\d[\d.,]*\d|\d|[a-z]+/g) || [], achou = [];
  for (let i = 0; i < w.length;) {
    let j = i, total = 0, parte = 0, nivel = 4, cent = 0, leu = false, dig = false;
    for (; j < w.length; j++) {
      const p = w[j];
      if (/^\d/.test(p)) { if (leu) break; const c = valor(p.replace(/[.,]$/, '')); if (!(c >= 0)) break; total = c / 100; leu = dig = true; nivel = 0; continue; }
      if (p === 'mil' && !(total >= 1000)) { if (dig) { total *= 1000; dig = false; } else { total = (parte || 1) * 1000; parte = 0; } leu = true; nivel = 4; continue; }
      if (p === 'e' && leu && (w[j + 1] in UNI || w[j + 1] in DEZ || w[j + 1] in CEN)) {
        const q = w[j + 1], grau = q in CEN ? 3 : q in DEZ ? (DEZ[q] < 20 ? 1.5 : 2) : 1;
        if (grau < nivel) continue;
        if (grau >= 1.5 && grau <= 2) { cent = DEZ[q]; j += 2; if (w[j] === 'e' && w[j + 1] in UNI && cent >= 20) { cent += UNI[w[j + 1]]; j += 2; } }
        break;
      }
      const grau = p in CEN ? 3 : p in DEZ ? (DEZ[p] < 20 ? 1 : 2) : p in UNI ? 1 : 0;
      if (!grau || grau >= nivel) break;
      parte += CEN[p] || DEZ[p] || UNI[p]; nivel = p in DEZ && DEZ[p] < 20 ? 1 : grau; leu = true;
    }
    if (!leu) { i++; continue; }
    let real = false;
    if (/^(reais|real|conto|contos|pila)$/.test(w[j] || '')) { real = true; j++;
      if (w[j] === 'e') { let k = j + 1, c = 0; if (/^\d{1,2}$/.test(w[k] || '')) { c = Number(w[k]); k++; } else { if (w[k] in DEZ) { c = DEZ[w[k]]; k++; if (c >= 20 && w[k] === 'e' && w[k + 1] in UNI) { c += UNI[w[k + 1]]; k += 2; } } else if (w[k] in UNI && w[k + 1] === 'centavos') { c = UNI[w[k]]; k++; } }
        if (c) { cent = c; j = k; if (w[j] === 'centavos') j++; } } }
    else if (w[j] === 'centavos') { cent = total + parte; total = parte = 0; real = true; j++; }
    achou.push({ v: Math.round((total + parte) * 100 + cent), real });
    i = Math.max(j, i + 1);
  }
  return achou;
}
function frase(txt) {
  const l = limpa(txt), ns = numeros(l), n = ns.find(x => x.real) || ns.sort((a, b) => b.v - a.v)[0];
  let t = 'out', c = categoria(txt);
  if (/\b(guardei|separei|poupei|guardar)\b/.test(l)) { t = 'save'; c = 'guardar'; }
  else if (/\b(recebi|ganhei|caiu|entrou|salario|bico|decimo terceiro|13o|vendi)\b/.test(l)) { t = 'in'; c = /salario/.test(l) ? 'salario' : /decimo|13o/.test(l) ? 'decimo' : /bico|extra|servico|faxina|vendi/.test(l) ? 'extra' : 'outro'; }
  return { v: n ? n.v : 0, t, c };
}

/* ---------- Lembretes (.ics) ---------- */
function ics(hora, hoje) {
  const [h, m] = hora.split(':'), d = hoje.replace(/-/g, ''), p1 = somaMes(hoje.slice(0, 7), 1).replace('-', '') + '01';
  const ev = (id, ini, regra, tit, desc) => ['BEGIN:VEVENT', 'UID:' + id + '@fazacontacomigo', 'DTSTAMP:' + d + 'T000000Z', 'DTSTART:' + ini, 'DURATION:PT10M', 'RRULE:' + regra, 'SUMMARY:' + tit, 'DESCRIPTION:' + desc, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + tit, 'END:VALARM', 'END:VEVENT'];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zurivanna//Faz a conta comigo//PT', 'CALSCALE:GREGORIAN',
    ...ev('diario', d + 'T' + h + m + '00', 'FREQ=DAILY', 'Faz a conta comigo!', 'Anota o que gastou hoje.'),
    ...ev('mes', p1 + 'T090000', 'FREQ=MONTHLY;BYMONTHDAY=1', 'Ver o resumo do mês com a Zuri', 'Abre o app e toca em Resumo.'), 'END:VCALENDAR', ''].join('\r\n');
}

const api = { CATS, INCATS, MOTIVOS, JUROS, pad, dKey, mKey, paraData, somaDias, somaMes, ultimoDia, diaNoMes, brl, valor, novo, arruma, totais, meses, vezesMeta, saldo, sequencia, ausente, sete, recorde, semBesteira, carne, carneNoMes, juros, ano, categoria, frase, ics };
if (typeof module !== 'undefined') module.exports = api; else raiz.Conta = api;
})(typeof window !== 'undefined' ? window : this);
