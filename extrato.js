/* Faz a conta comigo — leitura de extrato e fatura (CSV, OFX e PDF). Tudo acontece no próprio aparelho. */
(function (raiz) {
'use strict';
const C = typeof module !== 'undefined' ? require('./conta.js') : raiz.Conta;
const limpa = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const MESES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
const monta = (a, m, d) => { const k = a + '-' + C.pad(m) + '-' + C.pad(d); return m >= 1 && m <= 12 && d >= 1 && C.dKey(C.paraData(k)) === k ? k : ''; };

/* "-1.234,56", "1234.56", "1,234.56" -> centavos com sinal */
function dinheiro(s) {
  s = String(s).replace(/[−–]/g, '-').replace(/r\$|\s|"/gi, ''); const neg = /^-|-$|^\(.*\)$/.test(s); s = s.replace(/[-+()]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return NaN;
  const v = /,\d{3}\./.test(s) || /^\d+(,\d{3})+$/.test(s) ? C.valor(s.replace(/,/g, '')) : C.valor(s); return neg ? -v : v;
}
function data(s) {
  s = String(s).trim(); let m;
  if ((m = s.match(/^(\d{4})[-/](\d\d)[-/](\d\d)/)) || (m = s.match(/^(\d{4})(\d\d)(\d\d)/))) return monta(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d\d?)[-/.](\d\d?)[-/.](\d{4}|\d\d)\b/))) return monta(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
  return '';
}

/* ---------- CSV ---------- */
function colunas(txt) {
  const l0 = txt.split(/\r?\n/).slice(0, 15).join('\n'), n = c => l0.split(c).length, sep = [';', '\t', ','].sort((a, b) => (n(b) - n(a)) || 0)[0];
  const sp = n(';') > 3 ? ';' : sep, out = []; let r = [''], q = false;
  for (let i = 0; i < txt.length; i++) { const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else q = false; } else r[r.length - 1] += c; }
    else if (c === '"') q = true; else if (c === sp) r.push(''); else if (c === '\n') { out.push(r); r = ['']; } else if (c !== '\r') r[r.length - 1] += c; }
  out.push(r); return out.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}
function csv(txt) {
  const L = colunas(txt), tl = L.slice(0, 8).find(r => /^(cliente|titular|nome)$/i.test(r[0])), titular = tl && tl[1] || '', h = L.findIndex(r => { const x = r.map(limpa); return x.some(c => /^(data|date|release_date)/.test(c)) && x.some(c => /valor|amount|value|credito|debito/.test(c)); }), rs = [];
  if (h < 0) { for (const r of L) { const d = data(r[0]), v = r.length > 2 ? dinheiro(r[r.length - 1]) : NaN; if (d && isFinite(v)) rs.push({ d, v, n: r.slice(1, -1).join(' ') }); } return { rs, cartao: false, titular, bate: null }; }
  const H = L[h].map(limpa), ach = re => H.findIndex(c => re.test(c)), cd = ach(/^(data|date|release_date)/), cv = ach(/^valor|amount|^value/), cr = ach(/^credito/), db = ach(/^debito/), tp = ach(/^tipo/);
  const cn = H.map((c, i) => i !== cd && i !== cv && /descri|title|hist|lancamento|detalhe|transaction_type|estabelecimento|parcela/.test(c) && !/^(data|tipo)/.test(c) ? i : -1).filter(i => i >= 0);
  const cartao = H.includes('title') && H.includes('amount') || ach(/estabelecimento|parcela/) >= 0;
  for (const r of L.slice(h + 1)) { const d = data(r[cd] || ''); if (!d) continue; let v = cv >= 0 ? dinheiro(r[cv] || '') : NaN;
    if (cv < 0) { const a = dinheiro(r[cr] || ''), b = dinheiro(r[db] || ''); v = a ? Math.abs(a) : b ? -Math.abs(b) : NaN; }
    if (tp >= 0 && v > 0 && /^(saida|debito|d$)/.test(limpa(r[tp] || ''))) v = -v; if (cartao) v = -v;
    const n = [...new Set(cn.map(i => r[i]).filter(Boolean))].join(' '); if (isFinite(v) && v && !/^(saldo|s a l d o)/.test(limpa(n))) rs.push({ d, v, n }); }
  const cs = ach(/^saldo/), sl = cs < 0 || cartao ? [] : L.slice(h + 1).filter(r => data(r[cd] || '')).map(r => [dinheiro(r[cs] || ''), cv >= 0 ? dinheiro(r[cv] || '') : NaN]).filter(a => isFinite(a[0]) && isFinite(a[1]));
  const cad = f => sl.length > 1 && sl.every((a, i) => !i || f(sl[i - 1], a)), bate = sl.length > 1 ? cad((a, b) => a[0] - b[0] === a[1]) || cad((a, b) => b[0] - a[0] === b[1]) : null;
  return { rs, cartao, titular, bate, vazio: !rs.length };
}

/* ---------- OFX ---------- */
function ofx(txt) {
  const rs = [], pega = (b, t) => { const m = b.match(new RegExp('<' + t + '>([^<\\r\\n]*)', 'i')); return m ? m[1].trim().replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : ''; };
  for (const b of txt.split(/<STMTTRN>/i).slice(1)) { const t = b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0], d = data(pega(t, 'DTPOSTED')); let v = dinheiro(pega(t, 'TRNAMT')); const a = pega(t, 'NAME'), m = pega(t, 'MEMO');
    if (v > 0 && /^debit$/i.test(pega(t, 'TRNTYPE'))) v = -v;
    if (d && isFinite(v) && v) rs.push({ d, v, n: a && !m.includes(a) ? (a + ' ' + m).trim() : m }); }
  return { rs, cartao: /<CREDITCARDMSGSRS/i.test(txt) };
}

/* ---------- PDF: recebe linhas [{y, pg, it:[{s,x,w,h}]}] ---------- */
const PAGO = /pagamento|pagto|pgto/;
const VAL = /(?:(^|\s)([-−–+])\s*)?(?:R\$\s*)?([-−–+])?\s?(\d{1,3}(?:\.\d{3})+,\d{2}|\d+,\d{2})(?!\d|%)(?:\s?\(([+-])\)|([-+])(?=\s|$)|\s?([CD])(?![A-Za-z]))?/g;
const SEMANA = /^\s*(?:domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado)(?:-feira)?\s*,?\s*/i;
const ehFatura = t => (t.replace(/(pagamento|pagto) (de |da )?fatura/g, '').match(/fatura/g) || []).length > 1 && /pagamento minimo|limite (total|disponivel|de credito|unico)|rotativo/.test(t) && !/extrato (de conta|da conta|conta|mensal|por periodo)|saldo do dia/.test(t);
/* fatura em duas colunas: lê a coluna da esquerda inteira e depois a da direita */
function separa(linhas) {
  const out = []; for (const pg of [...new Set(linhas.map(l => l.pg))]) { const P = linhas.filter(l => l.pg === pg), meio = (P[0].pw || 0) / 2, xs = P.flatMap(l => l.it).filter(i => /^(descricao|estabelecimento|lancamentos?)$/.test(limpa(i.s).trim())).map(i => i.x);
    if (!meio || !xs.some(x => x < meio) || !xs.some(x => x > meio)) { out.push(...P); continue; }
    for (const lado of [0, 1]) for (const l of P) { const it = l.it.filter(i => (i.x >= meio) === !!lado); if (it.length) out.push({ ...l, pg: pg + lado / 2, it }); } }
  return out;
}
function pdf(linhas, hoje) {
  const cartao = ehFatura(limpa(linhas.map(l => l.it.map(i => i.s).join(' ')).join('\n'))); if (cartao) linhas = separa(linhas);
  const L = linhas.map(l => { let s = '', px = null; const pos = []; for (const i of l.it) { if (px !== null && i.x - px > 1.2 && !s.endsWith(' ')) s += ' '; pos.push([s.length, i.x + i.w]); s += i.s; px = i.x + i.w; } return { ...l, h: Math.max(...l.it.map(i => i.h || 9)), s: s.replace(/[\u00a0\u2009]/g, ' '), pos }; });
  const tudo = limpa(L.map(l => l.s).join('\n')), anos = {}; for (const a of tudo.match(/\b20[2-4]\d\b/g) || []) anos[a] = (anos[a] || 0) + 1;
  const base = +(Object.entries(anos).filter(a => a[0] <= hoje.slice(0, 4)).sort((a, b) => b[1] - a[1])[0] || [hoje.slice(0, 4)])[0];
  const temInicio = cartao && /detalhamento da fatura|lancamentos nesta fatura/.test(tudo);
  const cheio = !cartao && L.filter(l => /^\s*\d\d[/.-]\d\d[/.-]\d{2,4}/.test(l.s)).length > 2;   // o extrato usa data completa: "20/12 loja" é descrição, não data
  const ano = (m, d) => { const k = monta(base, m, d); return k > hoje ? monta(base - 1, m, d) : k; };
  const tira = s0 => { let m; const s = (cartao ? s0.replace(/^\s*[^\d\s]?\s*\d?\s+(?=\d\d\/\d\d\s)/, '') : s0).replace(SEMANA, '');
    if ((m = s.match(/^\s*(\d\d)[/.-](\d\d)[/.-](\d{4}|\d\d)(?!\d)(?:\s+\d\d:\d\d(?::\d\d)?)?\s*/))) return [monta(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1]), s.slice(m[0].length)];
    if ((m = s.match(/^\s*(\d\d?)\s*(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s*(?:de\s+)?(20\d\d))?(?=[\s,]|$)[\s,]*/i))) { const me = MESES[m[2].toLowerCase()]; return [m[3] ? monta(+m[3], me, +m[1]) : ano(me, +m[1]), s.slice(m[0].length)]; }
    if (!cheio && (m = s.match(/^\s*(\d\d)\/(\d\d)(?![\d/])\s*/))) return [ano(+m[2], +m[1]), s.slice(m[0].length)];
    return ['', s0]; };
  let titular = (L.map(l => l.s.match(/^\s*(?:cliente|titular|nome)\s*:\s*([A-Za-zÀ-ú ]{3,60})/i)).find(Boolean) || [])[1] || '';
  if (!titular) { const i = L.findIndex(l => /^\s*cpf(\/cnpj)?\s*[:•*\d]/i.test(l.s)); if (i > 0 && /^[A-Za-zÀ-ú ]{5,60}$/.test(L[i - 1].s.trim())) titular = L[i - 1].s; }
  /* totais que o próprio banco imprime, pra conferir a leitura */
  const tot = {}; L.slice(0, 40).forEach((l, i) => { const x = limpa(l.s), v = [...l.s.matchAll(VAL)]; let m;
    if ((m = x.match(/^\W*entradas:?\s*(?:r\$)?\s*\+?([\d.]+,\d\d)$/))) tot.in = C.valor(m[1]); if ((m = x.match(/^\W*saidas:?\s*(?:r\$)?\s*-?([\d.]+,\d\d)$/))) tot.out = C.valor(m[1]);
    if (/rendimento liquido/.test(tudo) && (m = x.match(/^\W*total de (entradas|saidas)\s*[-+]?\s*([\d.]+,\d\d)$/)) && !(({ entradas: 'in', saidas: 'out' })[m[1]] in tot)) tot[m[1] === 'entradas' ? 'in' : 'out'] = C.valor(m[2]);
    if (!v.length && /entradas/.test(x) && /saidas/.test(x) && L[i + 1]) for (const [k, re] of [['in', /entradas/], ['out', /saidas/]]) { const c = l.it.find(i => re.test(limpa(i.s))), w = c && L[i + 1].it.filter(i => /\d,\d\d/.test(i.s)).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0], q = w && [...w.s.matchAll(VAL)][0]; if (q) tot[k] = C.valor(q[4]); } });

  const tx = [], soltas = []; let d = '', sinal = 0, col = null, fim = temInicio, bloco = 0; const ft = {};
  for (const l of L) {
    const x = limpa(l.s);
    if (cartao) { const m = [...l.s.matchAll(VAL)][0]; if (m && ft.ant === undefined && /^\W*saldo (da )?(fatura )?anterior/.test(x)) ft.ant = C.valor(m[4]); if (m && /total (da|desta) fatura|saldo desta fatura/.test(x)) ft.tot = C.valor(m[4]);
      if (/^\W*(resumo da fatura|total da fatura|saldo total consolidado)/.test(x)) { fim = true; continue; } if (/detalhamento da fatura|lancamentos nesta fatura/.test(x)) { fim = false; continue; } if (/cotacao/.test(x)) continue; }
    if (/lancamentos futuros|proximas faturas|compras parceladas - proximas|informacoes (adicionais|complementares)/.test(x)) fim = true; else if (/^\W*(lancamentos( nacionais| do periodo)?|movimentacoes|detalhe dos movimentos)\W*$/.test(x)) fim = false;
    if (/credito/.test(x) && /debito/.test(x) && !/\d,\d\d/.test(x)) { const ac = w => l.it.find(i => limpa(i.s).includes(w)), a = ac('credito'), b = ac('debito'); if (a && b && a !== b) col = { c: a.x + a.w, d: b.x + b.w }; bloco++; continue; }
    let [nd, resto] = tira(l.s); if (nd) { d = nd; if (/^\s*\d\d[/.-]\d\d[/.-]\d{2,4}/.test(resto)) [, resto] = tira(resto); }
    if (/total de entradas/.test(x)) { sinal = 1; bloco++; continue; } if (/total de saidas/.test(x)) { sinal = -1; bloco++; continue; }
    const vs = [...resto.matchAll(VAL)];
    if (fim || /^\W*(saldo|total|s a l d o|sdo |limite|subtotal|rendimento liquido|valor (total|minimo|liberado)|pagamento minimo|vencimento|entradas|saidas)/.test(limpa(resto)) || /saldo (do dia|anterior|final|inicial|em conta|disponivel|total)/.test(x) || /^data\b.*(valor|saldo)/.test(x)) { bloco++; continue; }
    if (!vs.length) { const t = resto.trim(); if (nd && (!t || SEMANA.test(t + ' ') && t.length < 16)) { if (/\d{4}/.test(l.s) && !/^\s*\d\d[/.-]/.test(l.s)) bloco++; continue; } if (t && t.length <= 70 && !(cartao && !/[a-z]{4}/.test(x)) && !/pagina|ouvidoria|\bsac\b|cnpj n|www\.|^\d+\/\d+$/.test(x)) soltas.push({ t, y: l.y, pg: l.pg, b: bloco, h: l.h, d }); continue; }
    if (!d) continue;
    tx.push({ d, l, m: vs[0], resto, n: resto.slice(0, vs[0].index).trim() || resto.slice(vs[0].index + vs[0][0].length).replace(VAL, '').trim(), sinal, col, b: bloco, p: [] });
  }
  /* cada pedaço de descrição vai para o valor mais perto dele */
  for (const s of soltas) { let q = null, qd = 1e9; for (const t of tx) { if (t.l.pg !== s.pg || t.b !== s.b || cartao && /[a-z]{3}/i.test(t.n)) continue; const k = Math.abs(t.l.y - s.y) * (t.l.y > s.y ? 1 : 1.02); if (k < qd) { qd = k; q = t; } } if (q && qd < 3.4 * Math.max(s.h, q.l.h)) q.p.push(s); }
  const sg = t => t.m[2] || t.m[3] || t.m[5] || t.m[6], temMenos = tx.some(t => /[-−–]/.test(sg(t) || '')), temMais = tx.some(t => sg(t) === '+'), rs = [];
  for (const t of tx) {
    const n = t.p.concat({ t: t.n, y: t.l.y }).sort((a, b) => b.y - a.y).map(a => a.t).join(' ').replace(/R\$\s*$/, '').replace(cartao ? /\s+BR\s*$/ : /$^/, '').replace(/\b\d{9,}\b(?!\/)/g, ' ').replace(/\s+/g, ' ').trim(), v = C.valor(t.m[4]); if (!v || !n) continue;
    let s = t.m[7] ? (t.m[7] === 'C' ? 1 : -1) : sg(t) ? (sg(t) === '+' ? 1 : -1) : 0, duvida = false;
    if (cartao) s = s === -1 || t.m[7] === 'C' ? 1 : -1;
    else if (!s && t.col) { const p = t.l.s.length - t.resto.length + t.m.index + t.m[0].length, q = t.l.pos.filter(a => a[0] < p).pop(); if (q) s = Math.abs(q[1] - t.col.c) < Math.abs(q[1] - t.col.d) ? 1 : -1; }
    if (!s) s = t.sinal; if (!s && temMenos && !temMais) s = 1;                    // só o que sai tem sinal: sem sinal é entrada
    if (!s) { s = /recebid|deposito|salario|provento|estorno|reembolso|credito|rendimento|remunerac|correcao monet/.test(limpa(n)) ? 1 : -1; duvida = true; }
    rs.push({ d: t.d, v: s * v, n, duvida });
  }
  const so = k => rs.reduce((a, r) => a + (r.v * k > 0 ? r.v * k : 0), 0);
  if (cartao) { const pg = rs.filter(r => r.v > 0 && PAGO.test(limpa(r.n))).reduce((a, r) => a + r.v, 0), dif = -rs.reduce((a, r) => a + r.v, 0) + (ft.ant || 0);
    return { rs, cartao, titular: titular.trim(), bate: ft.tot === undefined ? null : dif === ft.tot || (ft.ant === undefined && dif + pg === ft.tot), vazio: false }; }
  return { rs, cartao, titular: titular.trim(), bate: tot.in >= 0 && tot.out >= 0 ? so(1) === tot.in && so(-1) === tot.out : null, vazio: !rs.length && /saldo/.test(tudo) };
}

/* ---------- Classificar ---------- */
const chave = n => limpa(n).replace(/\d+/g, ' ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
const EXTRA = [['delivery', /\bifd\b|ifood|uber ?eats|ze delivery|\bburger|mc ?donald|subway|habib|\brest\b|pizz|\bmassas\b|lanch|acai|doceria|cafeteria|convenienc|restaurant/], ['transporte', /\buber|\b99 ?(app|pop|tax|\*|tecn)|posto(de)?\b|auto ?posto|autopec|automotiv|pedagio|ipiranga|shell|petrobras|sem parar|combust/], ['saude', /drog(a|as|ar)|farma|\bfarm\b|clinica|pague menos|laborat|odonto|hosp\b/], ['mercado', /superm|\bsup\b|hiperm|atacad|hortifr|sacol|panif|padar|acoug|mercear|assai|carrefour|extrabom|minimerc/], ['contas', /\bedp\b|enel|cemig|copel|cpfl|light\b|equatorial|energisa|cesan|sabesp|copasa|cedae|sanepar|embasa|\bvivo\b|\bclaro\b|\btim\b|telefonica|\boi\b/], ['moradia', /aluguel|condomin|imobil|habitac/], ['lazer', /netflix|spotify|shopee|shein|aliexpress|mercado ?livre|amazon|magalu|magazine|renner|riachuelo|\bcea\b|c&a|havan|cinema|tiktok|petz|apple\.com|google|disney|hbo|prime video|youtube|globoplay/], ['dividas', /emprest|crediar|financ|renegoc|juros|\biof\b|parcelamento/]];
const nomes = s => limpa(s).replace(/[^a-z ]/g, ' ').split(' ').filter(w => w.length > 2 && !/^(das|dos)$/.test(w));
/* 2 = com certeza é a própria pessoa; 1 = só o primeiro nome é igual */
function propria(n, titular, S) { if (!/pix|transf|\bted\b|\bdoc\b/.test(limpa(n))) return 0; const D = nomes(n), T = nomes(titular || ''), tem = w => D.some(q => q === w || (q.length > 3 && w.startsWith(q)));
  if (T.length > 1) return T.every(tem) ? 2 : 0; const p = T[0] || nomes(S.name || '')[0]; return p && D.includes(p) ? 1 : 0; }
function classifica(r, cartao, S, titular) {
  const x = limpa(r.n), k = chave(r.n), ap = S.learn && S.learn[k], eu = cartao ? 0 : propria(r.n, titular, S);
  if (ap === 'x') return ['x', 'Lembrei da última vez.'];
  if (cartao ? r.v > 0 && PAGO.test(x) : /(pagamento|pagto|pgto|pag|deb)[^a-z]*(de |da |do |aut\w* )*(fatura|cart)|fatura (de |do )?cartao|cartao credito fatura/.test(x)) return ['x', 'Pagamento da fatura: os gastos entram pela fatura do cartão.'];
  if (/rendimento|credito juros|correcao monet|remunerac\w* (de )?aplic/.test(x) && r.v > 0) return ['x', 'Rendimento do dinheiro guardado.'];
  if (eu === 2) return ['x', 'Dinheiro indo de uma conta sua pra outra.'];
  if (/aplicac|resgate|\brdb\b|\bcdb\b|caixinha|cofrinho|porquinho|poupanca|bb rende|rende facil|invest facil|valor adicionado|transferencia entre contas|mesma titularidade/.test(x)) return ['x', 'Parece dinheiro indo ou voltando do que você guarda.'];
  if (ap && ap.startsWith(r.v > 0 ? 'in' : ap.startsWith('save') ? 'save' : 'out')) return [ap, 'Lembrei da última vez.'];
  if (eu === 1) return ['', 'É você mesmo, de uma conta pra outra? Então escolhe “Não contar”.'];
  if (r.v > 0) return [/salari|folha|provento|remunerac|pagto sal|liquido de venc/.test(x) ? 'in:salario' : /13|decimo/.test(x) && /salari/.test(x) ? 'in:decimo' : 'in:outro', ''];
  if (/tarifa|cesta|anuidade|manutencao de conta/.test(x)) return ['out:contas', ''];
  for (const [c, re] of EXTRA) if (re.test(x)) return ['out:' + c, ''];
  const c = C.categoria(x.replace(/mercado ?(pago|livre)|cartao|credito|debito|compra|parcela \d+|em conta|carne\b(?= )/g, ' ')); return [c ? 'out:' + c : '', ''];
}
function prepara(lido, S, hoje) {
  const conta = {}, ult = lido.rs.reduce((m, r) => r.d > m ? r.d : m, ''), jaF = new Set(S.items.map(x => x.f).filter(Boolean)), usados = new Set(), out = [];
  for (const r of lido.rs) {
    if (r.d > hoje) continue; const x = limpa(r.n); if (/^(saldo|s a l d o)/.test(x)) continue;
    let d = r.d; if (lido.cartao && /\b\d{1,2}\s*(\/|de)\s*\d{1,2}\b/.test(x) && d < C.somaDias(ult, -40)) d = ult;   // parcela antiga conta no mês da fatura
    const k0 = r.d + '|' + r.v + '|' + chave(r.n) + (lido.cartao ? '|' + ult.slice(0, 7) : ''); conta[k0] = (conta[k0] || 0) + 1; const f = k0 + '|' + conta[k0];
    let [e, pq] = classifica(r, lido.cartao, S, lido.titular), ja = false;
    if (jaF.has(f)) { e = 'x'; pq = 'Você já trouxe este antes.'; ja = true; }
    else if (e !== 'x') { const dias = r.v > 0 ? 3 : 4, m = S.items.find(y => !y.f && !usados.has(y.id) && (r.v > 0 ? y.t === 'in' : y.t === 'out') && y.v === Math.abs(r.v) && y.d >= C.somaDias(d, -dias) && y.d <= C.somaDias(d, r.v > 0 ? 3 : 1)); if (m) { usados.add(m.id); e = 'x'; pq = 'Parece que você já anotou este.'; } }
    out.push({ d, v: Math.abs(r.v), t: r.v > 0 ? 'in' : 'out', n: r.n.slice(0, 60), k: chave(r.n), f, e, pq: pq || (r.duvida ? 'Confere se é entrada ou saída.' : ''), ja });
  }
  if (lido.cartao) { const dv = out.filter(x => x.t === 'in' && x.e !== 'x'), marca = (...a) => a.forEach(x => { x.e = 'x'; x.pq = 'Compra devolvida: uma anula a outra.'; });
    const compra = v => out.find(x => x.t === 'out' && x.e !== 'x' && x.v === v);
    for (const a of dv) { const c = compra(a.v); if (c) marca(a, c); }
    for (const a of dv) for (const b of dv) { if (a === b || a.e === 'x' || b.e === 'x') continue; const c = compra(a.v + b.v); if (c) marca(a, b, c); }
    for (const a of dv) if (a.e !== 'x' && !a.pq) a.pq = 'Dinheiro devolvido no cartão.'; }
  return out;
}
const texto = buf => { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); } };
const leTexto = t => /<OFX>|<STMTTRN>/i.test(t) ? ofx(t) : csv(t.replace(/^\ufeff/, ''));

/* pdf.js só é carregado quando a pessoa escolhe um PDF */
let carregando;
const motor = () => carregando = carregando || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'pdf.min.js'; s.onload = () => { raiz.pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js'; ok(raiz.pdfjsLib); }; s.onerror = () => { carregando = null; no(new Error('motor')); }; document.head.append(s); });
async function lePdf(buf, pedeSenha, hoje) {
  const J = await motor(), tk = J.getDocument({ data: buf, isEvalSupported: false, disableFontFace: true });
  tk.onPassword = async (usa, motivo) => { const s = await pedeSenha(motivo === J.PasswordResponses.INCORRECT_PASSWORD); if (s === null) tk.destroy(); else usa(s); };
  const doc = await tk.promise, L = []; let letras = 0;
  try { for (let p = 1; p <= Math.min(doc.numPages, 60); p++) { const pg = await doc.getPage(p), tc = await pg.getTextContent(), ls = [];
    for (const i of tc.items) { if (!i.str || !i.str.trim()) continue; letras += i.str.length; const pw = pg.view[2], y = i.transform[5], h = i.height || Math.abs(i.transform[3]) || 9, l = ls.find(l => Math.abs(l.y - y) < Math.max(2.5, h * .4)); const o = { s: i.str, x: i.transform[4], w: i.width, h }; l ? l.it.push(o) : ls.push({ y, pg: p, pw, it: [o] }); }
    ls.sort((a, b) => b.y - a.y); for (const l of ls) { l.it.sort((a, b) => a.x - b.x);
      l.it = l.it.reduce((r, i) => { const u = r[r.length - 1]; if (u && i.x - u.x - u.w <= 1.2) { u.s += i.s; u.w = i.x + i.w - u.x; } else r.push(i); return r; }, []); L.push(l); } } } finally { tk.destroy(); }
  if (letras < 40) throw new Error('foto'); return pdf(L, hoje);
}
const api = { dinheiro, data, csv, ofx, pdf, chave, propria, classifica, prepara, texto, leTexto, lePdf };
if (typeof module !== 'undefined') module.exports = api; else raiz.Extrato = api;
})(typeof window !== 'undefined' ? window : this);
