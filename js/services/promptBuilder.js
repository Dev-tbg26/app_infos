/**
 * Servicio puro de dominio para ensamblar el Prompt Maestro.
 * Utiliza internamente las reglas del estilo seleccionado e inyecta siempre
 * la instrucción obligatoria de la franja corporativa (picks.jpg) en la
 * parte superior o inferior según elija el usuario.
 * @namespace InfoStudio.PromptBuilder
 */
(function (App) {
  'use strict';

  function buildMasterPrompt(formValues, activeState) {
    const title = (formValues.title || '').trim() || 'Infografía Temática';
    const subtitle = (formValues.subtitle || '').trim();
    const content = (formValues.content || '').trim() || 'Conceptos clave organizados visualmente';
    const ratio = formValues.ratio || '1:1';
    const lang = formValues.lang || 'Español';

    const s = activeState.selectedStyle;
    const p = s.color_palette;
    const isTopBanner = activeState.bannerPosition === 'superior';
    const rulesList = s.prompt_injection_rules.map((r) => `- ${r}`).join('\n');

    const corporateBannerSection = isTopBanner
      ? `[FRANJA CORPORATIVA OBLIGATORIA — UBICACIÓN: PARTE SUPERIOR (CABECERA)]
- Incluir SIEMPRE de extremo a extremo en el borde SUPERIOR de la infografía (arriba del titular principal) una franja horizontal limpia de fondo blanco puro (#FFFFFF) integrando exactamente la imagen corporativa "picks.jpg" (con los 4 logotipos institucionales en fila: TribOil servicios petroleros, CONEXPET Transporte, CONSHORAMA Tecnología Petrolera y Turcónagro Nutrición Empática).
- Mantener los 4 logotipos nítidos, en su proporción y colores originales, sin recortarlos ni superponer otros elementos encima.`
      : `[FRANJA CORPORATIVA OBLIGATORIA — UBICACIÓN: PARTE INFERIOR (FOOTER)]
- Incluir SIEMPRE de extremo a extremo en el borde INFERIOR de la infografía (pie de página) una franja horizontal limpia de fondo blanco puro (#FFFFFF) integrando exactamente la imagen corporativa "picks.jpg" (con los 4 logotipos institucionales en fila: TribOil servicios petroleros, CONEXPET Transporte, CONSHORAMA Tecnología Petrolera y Turcónagro Nutrición Empática).
- Mantener los 4 logotipos nítidos, en su proporción y colores originales, sin recortarlos ni superponer otros elementos encima.`;

    return `Diseña una infografía profesional completa de alta resolución en formato ${ratio}.
Todo el texto visible dentro de la imagen debe estar redactado estrictamente en ${lang}, con ortografía perfecta, jerarquía clara y sin texto inventado.

[CONTENIDO DE LA INFOGRAFÍA]
- TÍTULO PRINCIPAL: "${title}"
${subtitle ? `- SUBTÍTULO: "${subtitle}"\n` : ''}- INFORMACIÓN Y PUNTOS A REPRESENTAR:
${content}

${corporateBannerSection}

[DIRECCIÓN DE ARTE Y ESTILO VISUAL: ${s.display_name}]
- Concepto: ${s.visual_concept}
- Composición y Layout: ${s.layout_and_composition.structure_type}. ${s.layout_and_composition.alignment_and_spacing}.
- Contenedores: ${s.layout_and_composition.containers}.
- Tipografía: ${s.typography.heading_style}. Cuerpo de texto: ${s.typography.body_style}. ${s.typography.hierarchy_rules}.
- Ilustraciones y Gráficos: ${s.graphic_elements.illustrations_or_icons}. ${s.graphic_elements.data_visualization}.
- Efectos y Texturas: ${s.graphic_elements.textures_and_effects}.
- Paleta base del estilo: Fondo ${p.background} | Superficies ${p.surface_cards} | Primario ${p.primary} | Secundario ${p.secondary} | Acento ${p.accent} | Texto ${p.text_primary}

[REGLAS IMPERATIVAS DE DISEÑO]
${rulesList}
- Garantizar que la franja blanca corporativa (TribOil, CONEXPET, CONSHORAMA, Turcónagro) quede perfectamente visible e integrada en la ${
      isTopBanner ? 'parte superior' : 'parte inferior'
    } del diseño.`;
  }

  App.PromptBuilder = {
    buildMasterPrompt,
  };
})(window.InfoStudio = window.InfoStudio || {});
