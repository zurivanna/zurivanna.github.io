/* Faz a conta comigo — curso da Zuri. Para ligar um vídeo, cole o código do YouTube em "video" (o que vem depois de youtu.be/). */
window.Curso = (() => {
const C = window.Conta;
const besteira = S => new Set(S.items.filter(x => x.t === 'out' && (x.c === 'delivery' || x.c === 'lazer')).map(x => x.d));
const AULAS = [
  { t: 'Por que cuidar do dinheiro', video: '2TH2tlDg--E', em: '👣', med: 'Primeiro Passo', des: 'Anota uma coisa que você comprou hoje.', faz: ['gastei', 'Anotar um gasto'], ok: S => S.items.some(x => x.t === 'out'),
    txt: ['Você não precisa ganhar muito pra começar. Precisa começar com o que tem.', 'A Marlene anotou tudo por um mês e achou R$ 200 indo embora em coisa que ela nem lembrava. O salário não mudou. Ela só passou a saber pra onde ele ia.', 'Cuidar do dinheiro não é virar pão-duro. É dormir em paz quando o gás acaba.'] },
  { t: 'Pra onde vai seu dinheiro', video: '1tOfqi_ncH0', em: '👀', med: 'Olho Vivo', des: 'Anota seus gastos por 3 dias seguidos.', faz: ['ir', 'Anotar os de hoje', 'inicio'], ok: S => C.recorde(S) >= 3, falta: (S, h) => { const n = C.sequencia(S, h); return n ? `Você está com ${n} de 3 dias.` : ''; },
    txt: ['Um café com salgado custa R$ 12. Em 22 dias de trabalho, são R$ 264. Em um ano, R$ 3.168.', 'O problema não é o gasto pequeno. É o gasto pequeno que ninguém vê.', 'Não precisa cortar tudo. O Cláudio passou a levar lanche 3 vezes na semana e comprar nas outras 2.'] },
  { t: 'Se pague primeiro', video: 'IlVwjfu9huk', em: '💪', med: 'Se Pagou Primeiro', des: 'Guarda qualquer valor num dos seus potes.', faz: ['ir', 'Guardar um valor', 'potes'], ok: S => S.items.some(x => x.t === 'save'),
    txt: ['Quando o salário cai, todo mundo recebe: o aluguel, a luz, a loja. Você também tem que receber.', 'Separa a sua parte antes de pagar as contas. Quem ganha R$ 1.800 e guarda 10% separa R$ 180 por mês. Em um ano, são R$ 2.160.', '10% é muito agora? Começa com R$ 20. O valor cresce depois.'] },
  { t: 'Reserva de emergência', video: 'bOHOz9rFBBc', em: '☂️', med: 'Guarda-Chuva', des: 'Escolhe quanto você quer juntar na sua reserva.', faz: ['meta', 'Escolher o valor', 'reserva'], ok: S => S.pots.reserva.goal > 0,
    txt: ['Reserva é dinheiro separado pra susto: doença, conserto, ficar sem trabalho.', 'A Neide guardou R$ 75 por mês. Em 12 meses, juntou R$ 900 e pagou o conserto da geladeira à vista.', 'O primeiro degrau é juntar um mês do que você ganha. Deixa num lugar seguro e fácil de tirar.', 'Precisou usar? Usa. Foi pra isso que você guardou. Depois a gente reconstrói.'] },
  { t: 'Precisa ou quer?', video: 'VDEbHydt_MI', em: '🧊', med: 'Cabeça Fria', des: 'Passa um dia inteiro sem gastar com besteira.', faz: ['ir', 'Ir pro início', 'inicio'], falta: () => 'Anota o seu dia. Se não gastar com delivery nem com lazer, amanhã a medalha é sua.', ok: (S, h, ini) => { const b = besteira(S); return Object.keys(S.days).some(k => k >= ini && !b.has(k) && (k < h || S.seen.nada === k)); },
    txt: ['Precisar é comida, remédio, aluguel, passagem. Querer é todo o resto. E querer não é pecado.', 'O segredo é não decidir na hora da emoção. Quis comprar? Espera 48 horas.', 'Se depois de dois dias você ainda quiser e couber no mês, compra sem culpa.'] },
  { t: 'O perigo dos juros', video: 'xWGi52Nd1qc', em: '🔎', med: 'De Olho nos Juros', des: 'Abre o Resumo e olha quanto foi pra dívidas.', faz: ['verResumo', 'Abrir o Resumo'], ok: (S, h, ini) => (S.seen.vres || '') >= ini,
    txt: ['Juro é o aluguel do dinheiro. No cartão de crédito, esse aluguel é caríssimo.', 'Quem deixa R$ 500 da fatura sem pagar entra no rotativo. O juro anda perto de 15% ao mês: são R$ 75 em um mês só.', 'Pagar só o mínimo parece alívio, mas a dívida continua crescendo. Quem paga a fatura inteira, no dia certo, não paga juro.', 'Não deu pra pagar tudo? Fala com o banco e pergunta o total antes de aceitar um parcelamento.'] },
  { t: 'Como sair das dívidas', video: 'KYBXW85NdD0', em: '🦁', med: 'Coragem', des: 'Anota uma parcela que você está pagando.', faz: ['novoCarne', 'Anotar a parcela'], ok: S => S.carnes.length > 0 || S.items.some(x => x.t === 'out' && (x.c === 'dividas' || x.c === 'carne')) || !!S.seen.semdivida, outro: ['semDivida', 'Não devo nada'],
    txt: ['1. Coloca todas as dívidas no papel, com o valor de cada uma.', '2. Protege o básico: comida, aluguel, água e luz vêm antes.', '3. Ataca primeiro a dívida com o juro mais alto. Quase sempre é o cartão.', '4. Liga, negocia e só aceita parcela que cabe no mês.', 'Cuidado com golpe: usa só os canais oficiais e não paga nada adiantado pra conseguir empréstimo.'] },
  { t: 'Seu sonho tem preço', video: 'Sc4yO-xVsKo', em: '🌟', med: 'Sonho com Preço', des: 'Dá um nome e um valor pro pote Meu sonho.', faz: ['meta', 'Dar nome ao meu sonho', 'sonho'], ok: S => !!S.pots.sonho.name && S.pots.sonho.goal > 0,
    txt: ['Sonho sem preço é só vontade. Quando você sabe quanto custa, ele vira plano.', 'A Vera queria levar a mãe pra ver o mar. Custava R$ 1.200. Dividiu por 12 meses: R$ 100 por mês.', 'Faz igual: dá um nome, descobre o preço, escolhe a data e divide.'] }];
const feita = (S, i) => !!(S.curso[i] && S.curso[i].fim), n = S => AULAS.filter((_, i) => feita(S, i)).length;
const pronta = (S, i, h) => !!S.curso[i] && !feita(S, i) && AULAS[i].ok(S, h, S.curso[i].ini);

/* Certificado em imagem, pra compartilhar. Sem nenhum valor em dinheiro. */
async function certificado(nome, data) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  try { await Promise.all(['900 60px Nunito', '700 40px Nunito'].map(f => document.fonts.load(f))); } catch (e) {}
  const f = (p, t) => g.font = `${p} ${t}px Nunito, system-ui, sans-serif`, tx = (s, y) => g.fillText(s, W / 2, y);
  g.fillStyle = '#0b5a55'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f0bd45'; g.lineWidth = 10; g.strokeRect(40, 40, W - 80, H - 80); g.lineWidth = 2; g.strokeRect(60, 60, W - 120, H - 120);
  const im = new Image(); im.src = 'zuri.jpg'; try { await im.decode(); g.save(); g.beginPath(); g.arc(W / 2, 285, 160, 0, 7); g.clip(); g.drawImage(im, W / 2 - 160, 125, 320, 320); g.restore(); g.beginPath(); g.arc(W / 2, 285, 160, 0, 7); g.strokeStyle = '#f0bd45'; g.lineWidth = 10; g.stroke(); } catch (e) {}
  g.textAlign = 'center'; g.fillStyle = '#cdebe7'; f(700, 44); tx('Certificado', 545);
  let t = 110; g.fillStyle = '#f0bd45'; do f(900, t -= 4); while (g.measureText(nome).width > W - 200 && t > 40); tx(nome, 665);
  g.fillStyle = '#fff'; f(700, 46); tx('se formou no', 755); f(900, 88); tx('Básico da Zuri', 855); f(700, 38); g.fillStyle = '#cdebe7'; tx('8 aulas e 8 desafios cumpridos', 930);
  AULAS.forEach((a, i) => { const x = W / 2 + (i % 4 - 1.5) * 150, y = 1020 + (i > 3 ? 120 : 0); g.beginPath(); g.arc(x, y, 48, 0, 7); g.fillStyle = '#f0bd45'; g.fill(); f(700, 48); g.fillStyle = '#2b2103'; g.fillText(a.em, x, y + 17); });
  g.fillStyle = '#cdebe7'; f(700, 32); tx(data + '  ·  @zurivanna.oficial', 1258);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
return { AULAS, feita, n, pronta, certificado };
})();
