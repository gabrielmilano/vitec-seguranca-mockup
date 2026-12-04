/* Vitec · prévia
   - WhatsApp com frase pronta por serviço
   - Relógio da moldura de câmera, letreiro em loop, título linha a linha
   - Planta: Dia/Noite e alarme; no computador ela se monta com a rolagem (seção fixa)
   - Com reduzir-movimento: só fades, nada fixo nem correndo */
(function () {
    "use strict";

    var ZAP = "5548996252194";
    document.querySelectorAll("[data-zap]").forEach(function (a) {
        var s = a.dataset.zap;
        var msg = s === "geral"
            ? "Olá! Vi o site da Vitec e gostaria de um orçamento."
            : "Olá! Vi o site da Vitec e gostaria de um orçamento de " + s + ".";
        a.href = "https://wa.me/" + ZAP + "?text=" + encodeURIComponent(msg);
        a.target = "_blank";
        a.rel = "noopener";
    });

    var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dois = function (n) { return String(n).padStart(2, "0"); };

    /* hora do celular de ilustração e relógio da moldura */
    var hora = document.querySelector("[data-hora]");
    var relogio = document.querySelector("[data-relogio]");
    function tique() {
        var d = new Date();
        if (hora) hora.textContent = dois(d.getHours()) + ":" + dois(d.getMinutes());
        if (relogio) relogio.textContent = dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + " " + dois(d.getHours()) + ":" + dois(d.getMinutes()) + ":" + dois(d.getSeconds());
    }
    tique();
    if (relogio) setInterval(tique, 1000);

    /* letreiro: duplica os itens para o loop não ter emenda */
    var trilho = document.querySelector(".letreiro__trilho");
    if (trilho) {
        Array.prototype.slice.call(trilho.children).forEach(function (li) {
            var c = li.cloneNode(true);
            c.setAttribute("aria-hidden", "true");
            c.querySelector("a").tabIndex = -1;
            trilho.appendChild(c);
        });
    }

    /* título: embrulha as palavras para subirem por baixo de uma máscara */
    var h1 = document.querySelector("h1");
    if (h1 && !reduz) {
        h1.innerHTML = h1.textContent.trim().split(/\s+/).map(function (p) {
            return '<span class="palavra"><span>' + p + "</span></span>";
        }).join(" ");
        h1.removeAttribute("data-sobe");
    }

    /* planta */
    var planta = document.querySelector("[data-planta]");
    var arma = document.querySelector("[data-arma]");
    var armaTxt = document.querySelector("[data-arma-txt]");
    function modo(m) {
        planta.dataset.modo = m;
        document.querySelectorAll("button[data-modo]").forEach(function (o) { o.setAttribute("aria-pressed", String(o.dataset.modo === m)); });
    }
    function armado(on) {
        arma.setAttribute("aria-pressed", String(on));
        planta.dataset.armado = String(on);
        armaTxt.textContent = on ? "Alarme armado" : "Alarme desarmado";
    }
    if (planta) {
        document.querySelectorAll("button[data-modo]").forEach(function (b) {
            b.addEventListener("click", function () { modo(b.dataset.modo); });
        });
        arma.addEventListener("click", function () { armado(arma.getAttribute("aria-pressed") !== "true"); });
    }

    window.addEventListener("load", function () {
        if (!window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        var y = reduz ? 0 : 22;

        if (!reduz && h1) gsap.from("h1 .palavra > span", { yPercent: 110, duration: 1, ease: "power4.out", stagger: .045, delay: .1 });
        gsap.from(".heroi [data-sobe]", { opacity: 0, y: y, duration: .9, ease: "power3.out", stagger: .1, delay: reduz ? 0 : .35 });
        if (!reduz) gsap.from(".cel", { y: 40, rotate: 4, duration: 1.2, ease: "power3.out", delay: .5 });
        if (!reduz) gsap.from(".ficha li", { opacity: 0, x: 16, duration: .6, ease: "power2.out", stagger: .07, delay: .6 });

        gsap.utils.toArray("main section:not(.heroi) [data-sobe]").forEach(function (el) {
            gsap.from(el, { opacity: 0, y: y, duration: .8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
        gsap.utils.toArray(".situacoes__grade li").forEach(function (el, i) {
            gsap.from(el, { opacity: 0, y: y * 1.5, duration: .8, delay: i * .08, ease: "power3.out", scrollTrigger: { trigger: ".situacoes__grade", start: "top 85%", once: true } });
        });

        /* personagem sobe da faixa e o balão aparece */
        if (document.querySelector(".final__boneco")) {
            var tb = gsap.timeline({ scrollTrigger: { trigger: ".final", start: "top 80%", once: true } });
            tb.from(".final__boneco img", { y: reduz ? 0 : 60, opacity: 0, duration: .9, ease: "power3.out" })
              .from(".balao", { scale: reduz ? 1 : .6, opacity: 0, transformOrigin: "0% 100%", duration: .5, ease: "back.out(2)" }, "-=.3");
        }

        if (!planta) return;
        var paredes = document.querySelectorAll(".pl-paredes rect, .pl-paredes line, .pl-garagem");
        var mm = gsap.matchMedia();

        /* computador: seção fixa, a planta se monta conforme a rolagem */
        mm.add("(min-width: 981px) and (prefers-reduced-motion: no-preference)", function () {
            var secao = document.querySelector(".projeto");
            var etapas = document.querySelectorAll(".etapas li");
            var atual = -1;
            secao.classList.add("projeto--fixo");
            modo("dia"); armado(false);

            var tl = gsap.timeline({
                defaults: { ease: "none" },
                scrollTrigger: {
                    trigger: secao, start: "top top", end: "+=1800", pin: true, scrub: .6,
                    onUpdate: function (st) {
                        var e = Math.min(3, Math.floor(st.progress * 4.4));
                        if (e === atual) return;
                        atual = e;
                        etapas.forEach(function (li, i) { li.classList.toggle("ativa", i === e); });
                        armado(e >= 2);
                        modo(e === 3 ? "noite" : "dia");
                    }
                }
            });
            paredes.forEach(function (p) {
                var len = p.getTotalLength ? p.getTotalLength() : 1000;
                tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1 }, 0);
            });
            tl.from(".pl-nomes text", { opacity: 0, stagger: .05, duration: .3 }, .6)
              .from(".pl-cams circle", { scale: 0, transformOrigin: "50% 50%", stagger: .15, duration: .3 }, 1.1)
              .fromTo(".pl-cones", { opacity: 0 }, { opacity: 1, duration: .6 }, 1.2)
              .from(".pl-sensores circle", { scale: 0, transformOrigin: "50% 50%", stagger: .12, duration: .3 }, 2.1)
              .to({}, { duration: 1.3 }, 2.7);

            return function () {
                secao.classList.remove("projeto--fixo");
                paredes.forEach(function (p) { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; });
            };
        });

        /* celular ou reduzir-movimento: só revela quando entra na tela */
        mm.add("(max-width: 980px), (prefers-reduced-motion: reduce)", function () {
            if (!reduz) {
                paredes.forEach(function (p) {
                    var len = p.getTotalLength ? p.getTotalLength() : 1000;
                    gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
                        strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut",
                        scrollTrigger: { trigger: ".planta", start: "top 75%", once: true },
                        onComplete: function () { p.style.strokeDasharray = ""; }
                    });
                });
                gsap.from(".pl-cones path", { opacity: 0, duration: 1, stagger: .15, delay: .8, ease: "power2.out", clearProps: "opacity", scrollTrigger: { trigger: ".planta", start: "top 75%", once: true } });
            }
            gsap.from(".pl-cams circle, .pl-sensores circle", { opacity: 0, duration: .6, stagger: .06, clearProps: "opacity", delay: reduz ? 0 : 1, scrollTrigger: { trigger: ".planta", start: "top 75%", once: true } });
        });
    });
})();
