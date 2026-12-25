{
// ---------- para editar ----------
const WHATSAPP = ""; // ex.: "5511999999999". Vazio: o botão copia a mensagem do pedido.
const LANCHES = [
  ["classico", "Clássico", 34, "Carne no carvão, cheddar, alface, tomate e cebola roxa."],
  ["bacon", "Bacon duplo", 42, "Duas carnes, cheddar em dobro, bacon grosso e cebola caramelizada."],
  ["costela", "Costela desfiada", 46, "Costela assada sem pressa, barbecue, queijo branco e rúcula."],
  ["coalho", "Coalho com melaço", 39, "Queijo coalho grelhado, melaço de cana, cebola roxa e rúcula."],
  ["frango", "Frango crocante", 36, "Sobrecoxa frita, salada de repolho, picles e maionese picante."],
  ["cogumelo", "Cogumelo e feijão", 35, "Disco de cogumelo com feijão-preto, pimentão assado e queijo. Sem carne."],
];
const EXTRAS = [
  ["batata", "Batata rústica", 22, "Com casca, alecrim e molho da casa."],
  ["aneis", "Anéis de cebola", 24, "Empanados na cerveja, com barbecue."],
  ["limonada", "Limonada", 14, "Limão, hortelã e muito gelo."],
  ["milkshake", "Milkshake de caramelo", 23, "Com chantili e biscoito."],
];
// ---------------------------------

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const faixa = (p, a, b) => lim((p - a) / (b - a));
const suave = t => t * t * (3 - 2 * t);
const reais = n => "R$\u00a0" + n;

/* abertura: 120 quadros tirados do vídeo; 0 = fechado, 83 = mais aberto, 119 = assentado.
   Eles vêm em 8 pacotes (quadros/0.js a 7.js), cada um com 1 quadro a cada 8. */
const N = 120, quadros = Array(N), ctx = $("#palco canvas").getContext("2d");
const estreita = matchMedia("(max-width:820px)");
const hero = $("#hero"), palco = $("#palco"), mao = $("#mao"), trilho = $("#trilho"), cartaz = $(".cz"), selo = $("#selo"), ini = $("#ini"), fim = $("#fim"), pe = $("#pe"), cams = $$(".cam");
let alvo = 0, prog = 0, ultimo = -1, sujo = true;
const pronto = i => quadros[i]?.ok;
function poe(i, src) {
  return new Promise(r => { const im = quadros[i] = new Image(); im.onload = () => { im.ok = true; sujo = true; r(); }; im.onerror = r; im.src = src; });
}
window.QUADROS = (k, lista) => lista.forEach((b, j) => { const i = k + j * 8; if (!pronto(i)) poe(i, "data:image/webp;base64," + b); });
const pacote = k => new Promise(r => { const e = document.createElement("script"); e.src = `quadros/${k}.js`; e.onload = e.onerror = r; document.head.append(e); });
(async () => {
  if (calmo) return poe(N - 1, "quadros/aberto.webp");
  await poe(0, "quadros/fechado.webp");
  for (const k of navigator.connection?.saveData ? [0, 4] : [0, 4, 2, 6, 1, 3, 5, 7]) await pacote(k);
})();
function desenha(q) {
  let i = Math.round(q);
  for (let d = 0; d < N; d++) { if (pronto(i - d)) { i -= d; break; } if (pronto(i + d)) { i += d; break; } }
  if (!pronto(i) || i === ultimo) return;
  ctx.clearRect(0, 0, 720, 1020); ctx.drawImage(quadros[i], 0, 0); ultimo = i;
}
function mede() { const r = hero.getBoundingClientRect(); alvo = lim(-r.top / Math.max(1, r.height - innerHeight)); }
function pinta(p, t) {
  const cel = estreita.matches;
  const abre = suave(faixa(p, .03, .3)), deriva = faixa(p, .3, .78), fecha = suave(faixa(p, .8, .95));
  desenha((abre * 83 + deriva * 36) * (1 - fecha));
  const junto = 1 - abre + fecha, boia = Math.sin(t / 1300) * 5 * junto;
  palco.style.transform = `translate(-50%,-50%) translateY(calc(${junto * (cel ? 8 : 2.2)}% + ${boia}px)) scale(${1 + (cel ? .02 : .2) * junto}) rotate(${junto * -4}deg)`;
  // o título descola como papel; o do fim entra colado de uma vez
  const sai = faixa(p, .02, .17), vem = faixa(p, .87, .91);
  ini.style.opacity = 1 - faixa(sai, .55, 1);
  [...ini.children].forEach((l, i) => l.style.transform = cel ? `translateY(${-sai * 60}%) rotate(${sai * (i ? 5 : -5)}deg)` : `translateX(${-sai * (70 + i * 25)}%) rotate(${sai * (i ? 4 : -7)}deg)`);
  fim.style.opacity = vem; fim.style.transform = `scale(${1.2 - .2 * suave(vem)}) rotate(${-3 * (1 - vem)}deg)`;
  selo.style.transform = `rotate(${p * 200}deg)`; if (!cel) cartaz.style.transform = `translateX(${(1 - junto) * 2.5}%)`; else cartaz.style.transform = "";
  const pev = Math.max(1 - sai * 1.4, vem); pe.style.opacity = pev; pe.style.visibility = pev > .05 ? "" : "hidden";
  cams.forEach((c, i) => {
    const a = .27 + i * .075, e = faixa(p, a, a + .025), risca = faixa(p, a + .025, a + .055);
    const s = cel ? (i < 5 ? faixa(p, a + .06, a + .075) : faixa(p, .77, .8)) : faixa(p, .78 + i * .008, .8 + i * .008);
    c.style.opacity = e * (1 - s); c.style.setProperty("--k", risca * (1 - s)); c.style.transform = `scale(${1.25 - .25 * suave(e)})`;
  });
}
if (calmo) { $("#cams").classList.add("solta"); hero.append($("#cams")); const espera = setInterval(() => { if (pronto(N - 1)) { desenha(N - 1); clearInterval(espera); } }, 100); }
else {
  addEventListener("scroll", mede, { passive: true }); addEventListener("resize", mede); mede(); prog = alvo;
  let antes = 0;
  const laco = t => {
    const dt = Math.min(50, t - antes); antes = t;
    prog += (alvo - prog) * (1 - Math.exp(-dt / 90)); if (Math.abs(alvo - prog) < .0002) prog = alvo;
    if (sujo) { ultimo = -1; sujo = false; }
    pinta(prog, t);
    if (visivel) requestAnimationFrame(laco);
  };
  let visivel = false;
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visivel) { visivel = true; mede(); requestAnimationFrame(t => { antes = t; laco(t); }); } visivel = v; }).observe(hero);
}

/* mural do preparo: a rolagem para baixo move o papel para o lado */
if (!calmo) {
  const anda = () => { if (estreita.matches) return; const r = mao.getBoundingClientRect(), p = lim(-r.top / Math.max(1, r.height - innerHeight)); trilho.style.transform = `translate3d(${-p * Math.max(0, trilho.scrollWidth - innerWidth)}px,0,0)`; };
  addEventListener("scroll", anda, { passive: true }); addEventListener("resize", anda); anda();
}

/* menu do topo e vídeo da brasa */
let y0 = scrollY; const nav = $("#nav");
addEventListener("scroll", () => {
  const y = scrollY; if (Math.abs(y - y0) > 6) { nav.classList.toggle("some", y > hero.offsetHeight - 80 && y > y0); y0 = y; }
}, { passive: true });
const vid = $("#brasa video"), pausa = $("#pausa");
let parado = calmo; // com movimento reduzido, o vídeo só toca se a pessoa pedir
const rotulo = () => pausa.textContent = parado ? "Tocar vídeo" : "Pausar vídeo"; rotulo();
const toca = () => vid.play().catch(() => { parado = true; rotulo(); });
pausa.onclick = () => { parado = !parado; rotulo(); parado ? vid.pause() : toca(); };
new IntersectionObserver(([e]) => { if (!e.isIntersecting) vid.pause(); else if (!parado) toca(); }).observe(vid);

/* cardápio e pedido */
const TODOS = [...LANCHES, ...EXTRAS], qtd = {};
const GUARDA = "ticao-cartaz-pedido"; // o pedido continua aqui se a página recarregar
try { const g = JSON.parse(localStorage.getItem(GUARDA) || "{}"); for (const [id] of TODOS) if (Number.isInteger(g[id]) && g[id] > 0) qtd[id] = Math.min(99, g[id]); } catch {}
const CORES = ["#ffc21f", "#efe8da", "#efe8da", "#ffc21f", "#ffc21f", "#efe8da"], GIROS = [-.7, .8, .6, -.5, -.6, .7];
const mais = (id, nome) => `<button class="mais" data-id="${id}" data-nome="${nome}" aria-label="Adicionar ${nome}">+</button>`;
$("#lanches").innerHTML = LANCHES.map(([id, nome, preco, txt], i) => `<li class="po" style="--f:${CORES[i % 6]};--r:${GIROS[i % 6]}deg"><h3>${nome}</h3><div class="f"><img src="midia/${id}.webp" alt="${nome}" loading="lazy" width="1000" height="922"></div><div class="r"><p>${txt}</p><span class="t">${reais(preco)}</span>${mais(id, nome)}</div></li>`).join("");
$("#extras").innerHTML = EXTRAS.map(([id, nome, preco, txt]) => `<li><img src="midia/${id}.webp" alt="${nome}" loading="lazy" width="1000" height="922"><div class="d"><h3>${nome}</h3><p>${txt}</p></div><span class="t pr">${reais(preco)}</span>${mais(id, nome)}</li>`).join("");
const ped = $("#ped"), barra = $("#barra");
const itens = () => TODOS.filter(([id]) => qtd[id]);
const soma = () => itens().reduce((s, [id, , p]) => s + p * qtd[id], 0);
function atualiza() {
  const n = itens().reduce((s, [id]) => s + qtd[id], 0);
  barra.inert = !n; if (n) barra.textContent = `Ver pedido (${n}) · ${reais(soma())}`;
  $$(".mais").forEach(b => { const q = qtd[b.dataset.id]; b.textContent = q ? `${q}×` : "+"; b.setAttribute("aria-label", q ? `${q} no pedido. Adicionar mais: ${b.dataset.nome}` : `Adicionar ${b.dataset.nome}`); b.classList.toggle("on", !!q); });
  $("#lista").innerHTML = itens().map(([id, nome, p]) => `<li><span>${nome}</span><span class="qt"><button type="button" data-id="${id}" data-d="-1" aria-label="Tirar um ${nome}">−</button><output>${qtd[id]}</output><button type="button" data-id="${id}" data-d="1" aria-label="Mais um ${nome}">+</button></span><b>${reais(p * qtd[id])}</b></li>`).join("");
  $("#total").textContent = reais(soma()); $("#st").textContent = "";
  $("#form").hidden = !n; $("#vazio").hidden = !!n;
  try { localStorage.setItem(GUARDA, JSON.stringify(qtd)); } catch {}
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-id]"); if (!b) return;
  const { id, d } = b.dataset; qtd[id] = Math.max(0, (qtd[id] || 0) + +(d || 1)); atualiza();
  const nome = TODOS.find(i => i[0] === id)[1];
  $("#avisa").textContent = `${nome}: ${qtd[id]} no pedido. Total ${reais(soma())}.`;
  if (d) ($(`#lista [data-id="${id}"][data-d="${d}"]`) || $("#lista button") || $("#volta")).focus();
  else { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
});
barra.onclick = () => ped.showModal();
$(".x").onclick = $("#volta").onclick = () => ped.close(); ped.addEventListener("click", e => e.target === ped && ped.close());
const modo = () => $("[name=modo]:checked").value;
$$("[name=modo]").forEach(r => r.onchange = () => { $("#cend").hidden = modo() !== "Entrega"; });
const campo = (id, msg) => { const c = $("#" + id); $("#e" + id).textContent = msg; c.setAttribute("aria-invalid", !!msg); if (msg) c.focus(); return !msg; };
for (const id of ["nome", "ende"]) $("#" + id).oninput = () => campo(id, "");
$("#env").textContent = WHATSAPP ? "Enviar pelo WhatsApp" : "Copiar pedido";
$("#form").onsubmit = async e => {
  e.preventDefault();
  const nome = $("#nome").value.trim(), ende = $("#ende").value.trim(), st = $("#st");
  if (!campo("nome", nome ? "" : "Escreva seu nome para a gente chamar.")) return;
  if (modo() === "Entrega" && !campo("ende", ende ? "" : "Escreva rua, número e bairro da entrega.")) return;
  const msg = [`Olá! Sou ${nome} e quero pedir:`, ...itens().map(([id, n, p]) => `${qtd[id]}x ${n}: ${reais(p * qtd[id])}`), `Total: ${reais(soma())}`, modo() === "Entrega" ? `Entrega em: ${ende}` : "Vou retirar no balcão."].join("\n");
  if (WHATSAPP) { const a = document.createElement("a"); a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`; a.target = "_blank"; a.rel = "noopener"; a.click(); return; }
  try { await navigator.clipboard.writeText(msg); st.textContent = "Pedido copiado. Agora é só colar na conversa."; } catch { st.textContent = "Não deu para copiar neste navegador. Tire um print do pedido e envie na conversa."; }
};
atualiza();
}
