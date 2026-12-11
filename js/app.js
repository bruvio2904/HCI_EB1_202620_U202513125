(function () {
  "use strict";

  const screen = document.body.dataset.screen;

  // 1. Accesibilidad compartida: tamaño de texto persistente
  const btnTextSize = document.getElementById("btn-text-size");
  if (localStorage.getItem("ce_large_text") === "true") {
    document.documentElement.classList.add("large-text");
    if (btnTextSize) btnTextSize.setAttribute("aria-pressed", "true");
  }

  if (btnTextSize) {
    btnTextSize.addEventListener("click", () => {
      const active = document.documentElement.classList.toggle("large-text");
      btnTextSize.setAttribute("aria-pressed", String(active));
      localStorage.setItem("ce_large_text", String(active));
    });
  }

  function announce(statusId, message) {
    const el = document.getElementById(statusId);
    if (el) el.textContent = message;
  }

  // Utilidad reutilizable para el control del usuario en paneles IA
  function initAiControls(config) {
    const toggle = document.getElementById(config.toggleId);
    const body = document.getElementById(config.bodyId);
    const form = document.getElementById(config.formId);
    const select = document.getElementById(config.selectId);
    const suggestionBox = document.getElementById(config.suggestionId);
    const explainBox = document.getElementById(config.explainId);
    const btnAccept = document.getElementById(config.acceptId);
    const btnReject = document.getElementById(config.rejectId);
    const btnExplain = document.getElementById(config.explainIdBtn);
    const btnUndo = document.getElementById(config.undoId);

    let lastState = null;

    toggle.addEventListener("change", () => {
      body.hidden = !toggle.checked;
      announce(
        config.statusId,
        toggle.checked
          ? "Asistencia IA activada (Simulación)."
          : "Asistencia IA desactivada por el usuario."
      );
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = select.value;
      const data = config.options[val];
      if (!data) return;
      lastState = suggestionBox.innerHTML;
      suggestionBox.innerHTML = `<h3>${data.title}</h3><p>${data.desc}</p>`;
      btnUndo.disabled = false;
      announce(config.statusId, "Criterios de IA actualizados según tus preferencias.");
    });

    btnExplain.addEventListener("click", () => {
      const isHidden = explainBox.hidden;
      explainBox.hidden = !isHidden;
      btnExplain.setAttribute("aria-expanded", String(isHidden));
    });

    btnAccept.addEventListener("click", () => {
      lastState = suggestionBox.innerHTML;
      suggestionBox.innerHTML = `<h3>✔ Sugerencia aceptada</h3><p>Se guardó en tu plan personal. Puedes deshacer esta acción en cualquier momento.</p>`;
      btnUndo.disabled = false;
      announce(config.statusId, "Sugerencia de IA aceptada y guardada.");
    });

    btnReject.addEventListener("click", () => {
      lastState = suggestionBox.innerHTML;
      suggestionBox.innerHTML = `<h3>Sugerencia descartada</h3><p>No volveremos a mostrar esta recomendación con los criterios actuales.</p>`;
      btnUndo.disabled = false;
      announce(config.statusId, "Sugerencia de IA rechazada.");
    });

    btnUndo.addEventListener("click", () => {
      if (!lastState) return;
      suggestionBox.innerHTML = lastState;
      lastState = null;
      btnUndo.disabled = true;
      announce(config.statusId, "Última acción de IA deshecha.");
    });
  }

  // ================= PANTALLA 1 (S1) =================
  if (screen === "s1") {
    const formFiltro = document.getElementById("form-filtro-s1");
    const cards = Array.from(document.querySelectorAll("#lista-s1 .card"));

    formFiltro.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("s1-busqueda").value.trim().toLowerCase();
      const tipo = document.getElementById("s1-tipo").value;
      const mod = document.getElementById("s1-modalidad").value;
      let visibles = 0;

      cards.forEach((card) => {
        const matchQ = !q || card.dataset.titulo.toLowerCase().includes(q);
        const matchT = tipo === "todos" || card.dataset.tipo === tipo;
        const matchM = mod === "todas" || card.dataset.modalidad === mod;
        const show = matchQ && matchT && matchM;
        card.hidden = !show;
        if (show) visibles++;
      });

      announce("status-s1", `Se encontraron ${visibles} oportunidad(es) con tus filtros.`);
    });

    document.querySelectorAll(".btn-postular-s1").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.disabled = true;
        btn.textContent = "✔ Postulación registrada";
        announce("status-s1", "Tu postulación fue registrada correctamente con tu perfil guardado (sin duplicados).");
      });
    });

    document.querySelectorAll(".btn-guardar-s1").forEach((btn) => {
      btn.addEventListener("click", () => {
        const saved = btn.getAttribute("aria-pressed") === "true";
        btn.setAttribute("aria-pressed", String(!saved));
        btn.textContent = saved ? "Guardar alerta" : "⏰ Alerta activada";
        announce("status-s1", saved ? "Alerta eliminada." : "Recordatorio de fecha límite activado.");
      });
    });

    initAiControls({
      statusId: "status-s1",
      toggleId: "ia-toggle-s1",
      bodyId: "ia-body-s1",
      formId: "ia-prefs-s1",
      selectId: "ia-meta-s1",
      suggestionId: "ia-sugerencia-s1",
      explainId: "ia-explicacion-s1",
      acceptId: "ia-aceptar-s1",
      rejectId: "ia-rechazar-s1",
      explainIdBtn: "ia-explicar-s1",
      undoId: "ia-deshacer-s1",
      options: {
        datos: {
          title: "Brecha detectada: SQL y Excel intermedio",
          desc: "El 78% de vacantes en Análisis de Datos Junior piden consultas básicas. Te sugerimos la certificación gratuita."
        },
        web: {
          title: "Brecha detectada: JavaScript y Accesibilidad",
          desc: "Refuerza manipulación del DOM y diseño responsive para aumentar tu compatibilidad en puestos Front-end."
        },
        ux: {
          title: "Brecha detectada: Portafolio con casos reales",
          desc: "Agrega 2 prototipos comentados y asiste a la mentoría de CV para destacar en procesos UX."
        }
      }
    });
  }

  // ================= PANTALLA 2 (S2) =================
  if (screen === "s2") {
    const formPriv = document.getElementById("form-privacidad-s2");
    formPriv.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("s2-visibilidad");
      const label = val.options[val.selectedIndex].text;
      announce("status-s2", `Privacidad actualizada: ${label}.`);
    });

    document.querySelectorAll(".btn-postular-s2").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cumple = btn.dataset.cumple === "true";
        const puesto = btn.dataset.puesto;
        if (!cumple) {
          announce(
            "status-s2",
            `Aviso preventivo en "${puesto}": te falta el requisito indispensable "Inglés C1". Revisa antes de enviar.`
          );
          return;
        }
        btn.disabled = true;
        btn.textContent = "✔ Enviada";
        announce("status-s2", `Postulación a "${puesto}" confirmada. Ya aparece en tu panel de seguimiento.`);
      });
    });

    initAiControls({
      statusId: "status-s2",
      toggleId: "ia-toggle-s2",
      bodyId: "ia-body-s2",
      formId: "ia-prefs-s2",
      selectId: "ia-prioridad-s2",
      suggestionId: "ia-sugerencia-s2",
      explainId: "ia-explicacion-s2",
      acceptId: "ia-aceptar-s2",
      rejectId: "ia-rechazar-s2",
      explainIdBtn: "ia-explicar-s2",
      undoId: "ia-deshacer-s2",
      options: {
        salario: {
          title: "Mejor opción (94% afinidad): Líder Técnico Front-end",
          desc: "Cumples 3/3 requisitos indispensables y ofrece el mayor rango salarial (S/ 7,500 – 8,500)."
        },
        remoto: {
          title: "Mejor opción (96% afinidad): Líder Técnico Front-end",
          desc: "Única oferta 100% remota verificada que cumple con tu perfil técnico actual."
        },
        crecimiento: {
          title: "Opción destacada: Especialista de Producto (con alerta)",
          desc: "Incluye plan de capacitaciones y EPS, pero requiere acreditar Inglés C1 antes de postular."
        }
      }
    });
  }

  // ================= PANTALLA 3 (S3) =================
  if (screen === "s3") {
    const formTrans = document.getElementById("form-transicion-s3");
    const cards = Array.from(document.querySelectorAll("#lista-s3 .card"));

    formTrans.addEventListener("submit", (e) => {
      e.preventDefault();
      const dest = document.getElementById("s3-destino").value;
      let visibles = 0;
      cards.forEach((card) => {
        const show = dest === "todos" || card.dataset.destino === dest;
        card.hidden = !show;
        if (show) visibles++;
      });
      announce("status-s3", `Mostrando ${visibles} ruta(s) de transición laboral compatible(s).`);
    });

    document.querySelectorAll(".btn-ruta-s3").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.disabled = true;
        btn.textContent = "✔ Ruta iniciada";
        announce("status-s3", `Iniciaste la ruta "${btn.dataset.ruta}". Te guiaremos paso a paso.`);
      });
    });

    initAiControls({
      statusId: "status-s3",
      toggleId: "ia-toggle-s3",
      bodyId: "ia-body-s3",
      formId: "ia-prefs-s3",
      selectId: "ia-habilidad-s3",
      suggestionId: "ia-sugerencia-s3",
      explainId: "ia-explicacion-s3",
      acceptId: "ia-aceptar-s3",
      rejectId: "ia-rechazar-s3",
      explainIdBtn: "ia-explicar-s3",
      undoId: "ia-deshacer-s3",
      options: {
        comunicacion: {
          title: "Equivalencia sugerida: Capacitación Corporativa / EdTech",
          desc: "Tu fortaleza en comunicación y enseñanza cubre 4 de 5 competencias en formación digital."
        },
        organizacion: {
          title: "Equivalencia sugerida: Coordinador de Operaciones Digitales",
          desc: "Tu experiencia ordenando procesos se transfiere directamente a gestión de proyectos."
        },
        negociacion: {
          title: "Equivalencia sugerida: Experiencia del Cliente (Customer Success)",
          desc: "Tu trato con personas encaja con el acompañamiento de usuarios en empresas de servicios."
        }
      }
    });
  }
})();