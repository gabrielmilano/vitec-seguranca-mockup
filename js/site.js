/* Vitec · prévia
   - WhatsApp com frase pronta por serviço
   - Planta: Dia/Noite e alarme armado/desarmado
   - Revelações com GSAP (com reduzir-movimento: só fades) */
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

    /* hora do celular de ilustração */
    var hora = document.querySelector("[data-hora]");
    if (hora) {
        var d = new Date();
        hora.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    }

    /* planta */
    var planta = document.querySelector("[data-planta]");
    document.querySelectorAll("[data-modo]").forEach(function (b) {
        if (b.tagName !== "BUTTON") return;
        b.addEventListener("click", function () {
            planta.dataset.modo = b.dataset.modo;
            document.querySelectorAll("button[data-modo]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        });
    });
    var arma = document.querySelector("[data-arma]");
    var armaTxt = document.querySelector("[data-arma-txt]");
    arma.addEventListener("click", function () {
        var on = arma.getAttribute("aria-pressed") !== "true";
        arma.setAttribute("aria-pressed", String(on));
        planta.dataset.armado = String(on);
        armaTxt.textContent = on ? "Alarme armado" : "Alarme desarmado";
    });

    var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.addEventListener("load", function () {
        if (!window.gsap || !window.ScrollTrigger) return;
        gsap.registerPlugin(ScrollTrigger);
        var y = reduz ? 0 : 22;

        gsap.from(".heroi [data-sobe]", { opacity: 0, y: y, duration: .9, ease: "power3.out", stagger: .1 });
        if (!reduz) gsap.from(".cel", { y: 40, rotate: 4, duration: 1.2, ease: "power3.out", delay: .35 });

        gsap.utils.toArray("main section:not(.heroi) [data-sobe]").forEach(function (el) {
            gsap.from(el, { opacity: 0, y: y, duration: .8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });

        /* planta: paredes se desenham e os cones abrem ao entrar na tela */
        var paredes = document.querySelectorAll(".pl-paredes rect, .pl-paredes line, .pl-garagem");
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
})();
