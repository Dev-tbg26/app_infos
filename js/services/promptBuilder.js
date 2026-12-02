/**
 * Servicio puro de dominio para ensamblar el Prompt Maestro optimizado.
 * Incluye:
 *  1. Reglas estrictas anti-saturación de texto y carga gráfica equilibrada/rica en iconos por defecto.
 *  2. Tono de comunicación y Foco / Personaje principal configurable por el usuario.
 *  3. Integración camaleónica de la franja corporativa (banner_corporativo.jpg) adaptada al estilo elegido.
 *  4. Crédito de autoría del creador integrado en la estética visual.
 *  5. Reconciliación dinámica de proporción (Aspect Ratio) y restricciones negativas.
 * @namespace InfoStudio.PromptBuilder
 */
(function (App) {
  'use strict';

  const RATIO_GUIDELINES = Object.freeze({
    '1:1': 'Formato cuadrado equilibrado (1:1), ideal para feed de redes sociales, distribuyendo los módulos con simetría y amplio aire visual.',
    '16:9': 'Formato panorámico horizontal ancho (16:9), organizando el flujo visual de izquierda a derecha o en columnas amplias sin apilar texto excesivo.',
    '9:16': 'Formato vertical alargado (9:16), estructurando las secciones de arriba hacia abajo en niveles claros y espaciados.',
    '3:4': 'Formato póster editorial vertical (3:4), balanceando cabecera protagonista, cuerpo modular aireado y cierre limpio.',
  });

  const TONE_GUIDELINES = Object.freeze({
    'Corporativo / Ejecutivo': 'Lenguaje profesional, claro, directo y orientado a resultados de negocio.',
    'Didáctico / Explicativo': 'Lenguaje pedagógico, cercano y fácil de entender paso a paso.',
    'Comercial / Marketing': 'Lenguaje persuasivo, dinámico y enfocado en beneficios clave.',
    'Humor Tech': 'Lenguaje ingenioso, irónico y relatable sobre situaciones reales de tecnología y oficina.',
  });

  function sanitizeStructureForRatio(text) {
    return String(text || '')
      .replace(/\(16:9\)/gi, '')
      .replace(/\b16:9\b/g, '')
      .replace(/\b1:1\b/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function buildMasterPrompt(formValues, activeState) {
    const title = (formValues.title || '').trim() || 'Infografía Temática';
    const subtitle = (formValues.subtitle || '').trim();
    const content = (formValues.content || '').trim() || 'Conceptos clave organizados visualmente';
    const author = (formValues.author || '').trim();
    const tone = formValues.tone || 'Corporativo / Ejecutivo';
    const focusSubject = (formValues.focusSubject || '').trim();
    const ratio = formValues.ratio || '1:1';
    const lang = formValues.lang || 'Español';

    const s = activeState.selectedStyle;
    const p = s.color_palette;
    const isTopBanner = activeState.bannerPosition === 'superior';
    const ratioGuide = RATIO_GUIDELINES[ratio] || RATIO_GUIDELINES['1:1'];
    const toneGuide = TONE_GUIDELINES[tone] || TONE_GUIDELINES['Corporativo / Ejecutivo'];

    const cleanStructure = sanitizeStructureForRatio(s.layout_and_composition.structure_type);
    const rulesList = s.prompt_injection_rules.map((r) => `- ${r}`).join('\n');

    const bannerLocationLabel = isTopBanner
      ? 'PARTE SUPERIOR (encabezado, justo arriba del título principal)'
      : 'PARTE INFERIOR (pie de cierre en la base del lienzo)';

    const corporateBannerSection = `[INTEGRACIÓN CAMALEÓNICA DE LA FRANJA CORPORATIVA — UBICACIÓN: ${bannerLocationLabel}]
- Ubica obligatoriamente en la ${bannerLocationLabel} la franja institucional con las 4 marcas corporativas en fila horizontal: "TribOil (servicios petroleros)", "CONEXPET (Transporte)", "CONSHORAMA (Tecnología Petrolera)" y "Turcónagro (Nutrición Empática)".
- Si se adjunta la imagen de referencia "banner_corporativo.jpg", úsala para respetar fielmente la forma e identidad de los 4 isotipos y nombres, pero NO pegues un recuadro blanco rígido ajeno al diseño: la franja corporativa DEBE adoptar el MISMO ESTILO ARTÍSTICO de las diapositivas/infografía "${s.display_name}" (misma textura de fondo, iluminación, trazo y armonía cromática), logrando que luzca dibujada o renderizada como parte orgánica de la obra.`;

    const focusSection = focusSubject
      ? `\n[FOCO O PERSONAJE PRINCIPAL]\n- Protagonista o elemento visual central de la escena: "${focusSubject}" (integrado con la técnica artística de "${s.display_name}").\n`
      : '';

    const authorSection = author
      ? `\n[CRÉDITO DE AUTORÍA DE LA INFOGRAFÍA]\n- Incluye de forma elegante, legible y armónica con la tipografía y el estilo "${s.display_name}" la firma de autoría: "Elaborado por: ${author}" (ubicada discretamente cerca del cierre o margen editorial sin competir con el título principal).\n`
      : '\n';

    return `Actúa como un Director de Arte Senior e Infografista Editorial. Diseña una infografía visual de alta resolución con proporción exacta ${ratio}.
${ratioGuide}

[TONO DE COMUNICACIÓN: ${tone}]
- ${toneGuide}

[REGLA DE ORO ANTI-SATURACIÓN Y CARGA GRÁFICA EQUILIBRADA]
- Nivel visual por defecto: Equilibrado y Rico en Iconos y Detalles (prioriza ilustraciones claras, iconos vectoriales expresivos y diagramas limpios sobre bloques densos de texto).
- PROHIBIDO saturar las tarjetas con párrafos largos o muros de texto diminuto.
- Sintetiza y destila la información proporcionada en micro-bloques ejecutivos ultra-escaneables:
  • Título principal corto y contundente (máximo 6 a 8 palabras).
  • Encabezado de cada bloque o viñeta: máximo 3 a 5 palabras en negrita.
  • Texto explicativo dentro de cada tarjeta/bocadillo: MÁXIMO 12 a 15 palabras (1 o 2 líneas breves).
- Deja al menos un 35% de espacio limpio/aire visual.
- Todo el texto visible debe estar 100% en ${lang} con ortografía y tildes impecables.

[CONTENIDO BASE A SINTETIZAR Y VISUALIZAR]
- Idea de Título Principal: "${title}"
${subtitle ? `- Bajada / Subtítulo: "${subtitle}"\n` : ''}- Puntos e ideas clave a representar visualmente:
${content}
${focusSection}${authorSection}${corporateBannerSection}

[DIRECCIÓN DE ARTE Y ESTILO VISUAL: ${s.display_name}]
- Concepto estético: ${s.visual_concept}
- Estructura espacial: ${cleanStructure}. ${s.layout_and_composition.alignment_and_spacing}.
- Contenedores visuales: ${s.layout_and_composition.containers}.
- Estilo tipográfico: ${s.typography.heading_style}. Cuerpo: ${s.typography.body_style}. ${s.typography.hierarchy_rules}.
- Ilustraciones y gráficos: ${s.graphic_elements.illustrations_or_icons}. ${s.graphic_elements.data_visualization}.
- Acabado y texturas: ${s.graphic_elements.textures_and_effects}.
- Referencia cromática del estilo (solo guía visual, NO escribir estos códigos): fondo dominante ${p.background}, superficies ${p.surface_cards}, color primario ${p.primary}, secundario ${p.secondary}, acento ${p.accent} y texto ${p.text_primary}.

[DIRECTRICES ESPECÍFICAS DEL ESTILO]
${rulesList}

[RESTRICCIONES NEGATIVAS ESTRICTAS — NO ESCRIBIR EN LA IMAGEN]
- NO escribas códigos hexadecimales (como ${p.primary} o ${p.accent}), ni etiquetas meta del prompt ("Título principal:", "Subtítulo:", "Parte inferior:", "${ratio}"), ni texto inventado o ilegible.`;
  }

  App.PromptBuilder = {
    buildMasterPrompt,
  };
})(window.InfoStudio = window.InfoStudio || {});
