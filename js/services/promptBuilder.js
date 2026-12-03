/**
 * Servicio puro de dominio para ensamblar el Prompt Maestro optimizado,
 * tanto en modalidad de Infografía Única como en Carrusel Secuencial (por lámina o guion completo).
 * @namespace InfoStudio.PromptBuilder
 */
(function (App) {
  'use strict';

  const RATIO_GUIDELINES = Object.freeze({
    '1:1': 'Formato cuadrado equilibrado (1:1), ideal para carruseles y feeds de LinkedIn/Instagram, con márgenes amplios y simetría limpia.',
    '16:9': 'Formato panorámico horizontal ancho (16:9), ideal para presentaciones ejecutivas y pantallas, organizando el flujo visual de izquierda a derecha.',
    '9:16': 'Formato vertical móvil (9:16), estructurando los bloques de arriba hacia abajo con aire generoso.',
    '3:4': 'Formato retrato editorial vertical (3:4), óptimo para carruseles PDF de alto alcance en LinkedIn y lectura móvil.',
  });

  const TONE_GUIDELINES = Object.freeze({
    'Corporativo / Ejecutivo': 'Lenguaje profesional, claro, directo y orientado a resultados de negocio.',
    'Didáctico / Explicativo': 'Lenguaje pedagógico, cercano y fácil de entender paso a paso.',
    'Comercial / Marketing': 'Lenguaje persuasivo, dinámico y enfocado en beneficios clave.',
    'Humor Tech': 'Lenguaje ingenioso, irónico y relatable sobre situaciones reales de tecnología y operación.',
  });

  function sanitizeStructureForRatio(text) {
    return String(text || '')
      .replace(/\(16:9\)/gi, '')
      .replace(/\b16:9\b/g, '')
      .replace(/\b1:1\b/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function buildBannerBlock(styleName, isTopBanner) {
    const bannerLocationLabel = isTopBanner
      ? 'PARTE SUPERIOR (encabezado, justo arriba del título)'
      : 'PARTE INFERIOR (pie de cierre en la base del lienzo)';

    return `[INTEGRACIÓN CAMALEÓNICA DE LA FRANJA CORPORATIVA — UBICACIÓN: ${bannerLocationLabel}]
- Ubica obligatoriamente en la ${bannerLocationLabel} la franja institucional con las 4 marcas corporativas en fila horizontal: "TribOil (servicios petroleros)", "CONEXPET (Transporte)", "CONSHORAMA (Tecnología Petrolera)" y "Turcónagro (Nutrición Empática)".
- Si se adjunta la imagen de referencia "banner_corporativo.jpg", úsala para respetar fielmente la forma e identidad de los 4 isotipos y nombres, pero NO pegues un recuadro blanco rígido ajeno al diseño: la franja corporativa DEBE adoptar el MISMO ESTILO ARTÍSTICO de "${styleName}" (misma textura de fondo, iluminación, trazo y armonía cromática), fundiéndose como parte nativa de la lámina.`;
  }

  function buildArtDirectionBlock(s, cleanStructure) {
    const p = s.color_palette;
    const rulesList = s.prompt_injection_rules.map((r) => `- ${r}`).join('\n');

    return `[DIRECCIÓN DE ARTE Y ESTILO VISUAL: ${s.display_name}]
- Concepto estético: ${s.visual_concept}
- Estructura espacial base: ${cleanStructure}. ${s.layout_and_composition.alignment_and_spacing}.
- Contenedores visuales: ${s.layout_and_composition.containers}.
- Estilo tipográfico: ${s.typography.heading_style}. Cuerpo: ${s.typography.body_style}. ${s.typography.hierarchy_rules}.
- Ilustraciones y gráficos: ${s.graphic_elements.illustrations_or_icons}. ${s.graphic_elements.data_visualization}.
- Acabado y texturas: ${s.graphic_elements.textures_and_effects}.
- Guía cromática del estilo (solo referencia visual, NO escribir códigos): fondo ${p.background}, superficies ${p.surface_cards}, primario ${p.primary}, secundario ${p.secondary}, acento ${p.accent} y texto ${p.text_primary}.

[DIRECTRICES ESPECÍFICAS DEL ESTILO]
${rulesList}`;
  }

  function buildSingleInfographicPrompt(formValues, activeState) {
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

    const focusSection = focusSubject
      ? `\n[FOCO O PERSONAJE PRINCIPAL]\n- Protagonista o elemento visual central de la escena: "${focusSubject}" (integrado con la técnica artística de "${s.display_name}").\n`
      : '';

    const authorSection = author
      ? `\n[CRÉDITO DE AUTORÍA DE LA INFOGRAFÍA]\n- Incluye de forma elegante, legible y armónica con la tipografía y el estilo "${s.display_name}" la firma de autoría: "Elaborado por: ${author}" (ubicada discretamente cerca del cierre o margen editorial sin competir con el título principal).\n`
      : '\n';

    return `Actúa como un Director de Arte Senior e Infografista Editorial. Diseña una INFOGRAFÍA ÚNICA de alta resolución con proporción exacta ${ratio}.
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
${focusSection}${authorSection}${buildBannerBlock(s.display_name, isTopBanner)}

${buildArtDirectionBlock(s, cleanStructure)}

[RESTRICCIONES NEGATIVAS ESTRICTAS — NO ESCRIBIR EN LA IMAGEN]
- NO escribas códigos hexadecimales (como ${p.primary} o ${p.accent}), ni etiquetas meta del prompt ("Título principal:", "Subtítulo:", "Parte inferior:", "${ratio}"), ni texto inventado o ilegible.`;
  }

  /**
   * Construye el Prompt Maestro específico para UNA lámina individual del carrusel
   * garantizando continuidad visual absoluta con el resto de la serie.
   */
  function buildCarouselSlidePrompt(slide, plan, formValues, activeState) {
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

    const pointsText =
      slide.points.length > 0
        ? slide.points
            .map((pt) => (pt.body ? `  • "${pt.heading}": ${pt.body}` : `  • "${pt.heading}"`))
            .join('\n')
        : '  • Sin bloques secundarios: enfocar toda la fuerza visual en el impacto de portada.';

    const continuitySubject = focusSubject
      ? `Mantén exactamente el mismo diseño de protagonista/foco visual ("${focusSubject}") a lo largo de toda la serie.`
      : `Mantén exactamente el mismo trazo de personajes, grosor de línea e iluminación de "${s.display_name}" en toda la serie.`;

    const authorBlock =
      slide.includeAuthorCredit && author
        ? `\n[FIRMA DE AUTORÍA EN LÁMINA DE CIERRE]\n- Incluye con elegancia editorial el crédito: "Elaborado por: ${author}".\n`
        : '';

    const bannerBlock = `\n[SIN FRANJA CORPORATIVA EN LÁMINAS INDIVIDUALES]\n- Esta es una lámina individual del carrusel (${slide.slideNumber}/${slide.totalSlides}): NO incluyas la franja corporativa aquí; mantén los bordes despejados y limpios para dar máximo aire al diseño.\n`;

    return `Actúa como un Director de Arte Senior especializado en Carruseles Editoriales de Alto Impacto.
Diseña la LÁMINA ${slide.slideNumber} DE ${slide.totalSlides} de un carrusel secuencial coherente, en proporción exacta ${ratio}.
${ratioGuide}

[ADN DE CONTINUIDAD VISUAL DE LA SERIE — OBLIGATORIO]
- Esta imagen forma parte de una serie unificada de ${slide.totalSlides} láminas sobre "${formValues.title || 'Infografía'}".
- Estilo unificado invariable: "${s.display_name}".
- ${continuitySubject}
- Incluye una discreta insignia de paginación "${slide.slideNumber}/${slide.totalSlides}" integrada con la estética del estilo${
      slide.hasSwipeCue ? ' y un indicador visual sutil de avance ("→") hacia la siguiente lámina' : ''
    }.

[OBJETIVO COMPOSITIVO DE ESTA LÁMINA (${slide.roleBadge.toUpperCase()})]
- ${slide.visualDirective}
- Tono de comunicación (${tone}): ${toneGuide}
- Carga gráfica: Equilibrada y Rica en Iconos y Detalles, con al menos 40% de aire limpio y CERO párrafos largos (máx. 12 a 15 palabras por idea, 100% en ${lang} con ortografía impecable).

[CONTENIDO EXACTO DE LA LÁMINA ${slide.slideNumber}/${slide.totalSlides}]
- Titular protagonista de la lámina: "${slide.headline}"
${slide.subheadline ? `- Subtítulo / Apoyo: "${slide.subheadline}"\n` : ''}- Elementos clave a visualizar en esta lámina:
${pointsText}
${authorBlock}${bannerBlock}
${buildArtDirectionBlock(s, cleanStructure)}

[RESTRICCIONES NEGATIVAS ESTRICTAS — NO ESCRIBIR EN LA IMAGEN]
- NO mezcles en esta imagen el contenido de otras láminas; representa ÚNICAMENTE esta Lámina ${slide.slideNumber}/${slide.totalSlides}.
- NO escribas códigos hexadecimales (${p.primary}, ${p.accent}) ni etiquetas de instrucción del prompt.`;
  }

  /**
   * Construye un Guion Maestro Completo con las N láminas estructuradas
   * para pegarlo en un chat conversacional (Gemini / ChatGPT / Copilot) y pedir la secuencia.
   */
  function buildFullCarouselScriptPrompt(plan, formValues, activeState) {
    const author = (formValues.author || '').trim();
    const tone = formValues.tone || 'Corporativo / Ejecutivo';
    const focusSubject = (formValues.focusSubject || '').trim();
    const ratio = formValues.ratio || '1:1';
    const lang = formValues.lang || 'Español';
    const s = activeState.selectedStyle;
    const p = s.color_palette;
    const isTopBanner = activeState.bannerPosition === 'superior';

    const slidesBreakdown = plan.slides
      .map((sl) => {
        const pts =
          sl.points.length > 0
            ? sl.points
                .map((pt) => (pt.body ? `     • ${pt.heading}: ${pt.body}` : `     • ${pt.heading}`))
                .join('\n')
            : '     • Escena de portada de alto impacto visual sin texto secundario denso.';
        const isLastSlide = sl.slideNumber === sl.totalSlides;
        const bannerNote = isLastSlide
          ? `   - Integrar Franja Corporativa ("banner_corporativo.jpg": TribOil, CONEXPET, CONSHORAMA, Turcónagro) ÚNICAMENTE en esta última lámina de cierre en la ${
              isTopBanner ? 'PARTE SUPERIOR' : 'PARTE INFERIOR'
            }, adaptada al estilo "${s.display_name}" (cuando el usuario adjunte el banner manualmente).`
          : '   - Sin franja corporativa en esta lámina para priorizar limpieza visual.';
        const authorNote =
          sl.includeAuthorCredit && author
            ? `\n   - Firma de cierre: "Elaborado por: ${author}".`
            : '';

        return `▶ LÁMINA ${sl.slideNumber}/${sl.totalSlides} (${sl.roleBadge}):
   - Titular: "${sl.headline}"${sl.subheadline ? `\n   - Subtítulo: "${sl.subheadline}"` : ''}
   - Enfoque visual: ${sl.visualDirective}
   - Contenido sintetizado:
${pts}
${bannerNote}${authorNote}`;
      })
      .join('\n\n');

    return `Actúa como un Director de Arte Senior. Vamos a diseñar un CARRUSEL COHERENTE DE ${plan.totalSlides} LÁMINAS INDIVIDUALES en proporción ${ratio} e idioma ${lang} (Tono: ${tone}).

[REGLAS DE CONTINUIDAD Y ANTI-SATURACIÓN PARA TODAS LAS LÁMINAS]
1. Genera CADA LÁMINA como una imagen independiente de alta resolución (empieza generando la Lámina 1/${plan.totalSlides} y continúa en orden hasta la ${plan.totalSlides}/${plan.totalSlides}).
2. Mantén 100% de consistencia visual en las ${plan.totalSlides} imágenes: mismo estilo "${s.display_name}", misma paleta (${p.background}, ${p.primary}, ${p.secondary}, ${p.accent})${
      focusSubject ? `, mismo protagonista/foco ("${focusSubject}")` : ''
    } y misma familia tipográfica.
3. Nivel gráfico: Equilibrado y Rico en Iconos y Detalles, con máximo 12-15 palabras por bloque y al menos 40% de aire limpio.
4. La franja corporativa ("banner_corporativo.jpg": TribOil, CONEXPET, CONSHORAMA, Turcónagro) se integra ÚNICAMENTE en la última lámina del guion (cuando el usuario la adjunte manualmente) y NUNCA debe pegarse como parche blanco rígido: adáptala al mismo trazo, fondo e iluminación del estilo "${s.display_name}".
5. Prohibido escribir códigos hexadecimales o etiquetas meta dentro de las imágenes.

[DIRECCIÓN DE ARTE GLOBAL DEL CARRUSEL: ${s.display_name}]
- Concepto: ${s.visual_concept}
- Tipografía: ${s.typography.heading_style} | ${s.typography.body_style}
- Gráficos y Texturas: ${s.graphic_elements.illustrations_or_icons}. ${s.graphic_elements.textures_and_effects}

[ESTRUCTURA LÁMINA POR LÁMINA (${plan.totalSlides} SLIDES)]
${slidesBreakdown}`;
  }

  /**
   * Punto de entrada principal según la modalidad activa en el Store.
   */
  function buildMasterPrompt(formValues, activeState) {
    if (activeState.outputFormat !== 'carousel') {
      return buildSingleInfographicPrompt(formValues, activeState);
    }

    const plan = App.CarouselPlanner.buildCarouselPlan(formValues, activeState);
    if (activeState.activeSlideTab === 0) {
      return buildFullCarouselScriptPrompt(plan, formValues, activeState);
    }

    const targetIdx = Math.max(1, Math.min(plan.totalSlides, activeState.activeSlideTab || 1));
    const slide = plan.slides[targetIdx - 1];
    return buildCarouselSlidePrompt(slide, plan, formValues, activeState);
  }

  App.PromptBuilder = {
    buildMasterPrompt,
    buildSingleInfographicPrompt,
    buildCarouselSlidePrompt,
    buildFullCarouselScriptPrompt,
  };
})(window.InfoStudio = window.InfoStudio || {});
