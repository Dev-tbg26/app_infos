/**
 * Planificador inteligente de arquitectura narrativa para Carruseles (Multi-Lámina).
 * Divide los puntos del usuario en una secuencia editorial coherente:
 *  - Lámina 1: Portada de Alto Impacto (Hook + Contexto)
 *  - Láminas Intermedias: Desarrollo enfocado (1 o 2 ideas máx. por lámina, cero saturación)
 *  - Lámina Final: Conclusión Ejecutiva + Llamado a la Acción + Cierre Institucional
 * @namespace InfoStudio.CarouselPlanner
 */
(function (App) {
  'use strict';

  /**
   * Extrae ítems limpios a partir del textarea de contenido del usuario.
   */
  function extractCleanItems(rawContent) {
    const trimmed = String(rawContent || '').trim();
    if (!trimmed) {
      return [
        { heading: ' Idea Clave 1', body: 'Concepto principal desarrollado visualmente.' },
        { heading: ' Idea Clave 2', body: 'Aplicación práctica y beneficios operativos.' },
      ];
    }

    let lines = trimmed
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    // Si es un solo párrafo largo sin saltos de línea, segmentar por oraciones
    if (lines.length === 1 && lines[0].split(/\s+/).length > 22) {
      lines = lines[0]
        .split(/(?<=\.)\s+/)
        .map((s) => s.trim())
        .filter((s) => s.split(/\s+/).length >= 4);
    }

    return lines.map((line, idx) => {
      const withoutNum = line.replace(/^\d+[\.\)\-]\s*|^[\•\-\*]\s*/, '').trim();
      const colonIdx = withoutNum.indexOf(':');
      if (colonIdx > 0 && colonIdx < 70) {
        return {
          heading: withoutNum.slice(0, colonIdx).trim(),
          body: withoutNum.slice(colonIdx + 1).trim(),
        };
      }
      // Si no tiene ':', crear un encabezado corto con las primeras 4 palabras
      const words = withoutNum.split(/\s+/);
      if (words.length > 7) {
        return {
          heading: `Punto Clave ${idx + 1}`,
          body: withoutNum,
        };
      }
      return {
        heading: withoutNum,
        body: '',
      };
    });
  }

  /**
   * Agrupa un arreglo de puntos en exactamente `bucketCount` grupos equilibrados.
   */
  function distributeItemsIntoBuckets(items, bucketCount) {
    if (bucketCount <= 0) return [];
    const buckets = Array.from({ length: bucketCount }, () => []);
    if (items.length === 0) return buckets;

    if (items.length <= bucketCount) {
      items.forEach((item, idx) => {
        buckets[idx].push(item);
      });
      // Si el usuario pidió más láminas intermedias que puntos, subdividir o crear lámina de profundización
      for (let i = items.length; i < bucketCount; i++) {
        const refItem = items[i % items.length];
        buckets[i].push({
          heading: `Enfoque Práctico: ${refItem.heading}`,
          body: refItem.body || 'Impacto directo y aplicación real en el entorno operativo.',
        });
      }
      return buckets;
    }

    // Reparto proporcional equilibrado cuando hay más puntos que láminas intermedias
    items.forEach((item, idx) => {
      const targetBucket = Math.min(
        bucketCount - 1,
        Math.floor((idx * bucketCount) / items.length)
      );
      buckets[targetBucket].push(item);
    });

    return buckets;
  }

  /**
   * Construye el plan completo de láminas del carrusel.
   */
  function buildCarouselPlan(formValues, activeState) {
    const title = (formValues.title || '').trim() || 'Infografía Temática';
    const subtitle = (formValues.subtitle || '').trim();
    const items = extractCleanItems(formValues.content);

    let totalSlides;
    if (activeState.carouselSlideCount === 'auto') {
      // Portada (1) + 1 lámina por punto (entre 1 y 5) + Cierre (1) => entre 3 y 7 láminas
      const bodySlidesCount = Math.max(1, Math.min(5, items.length));
      totalSlides = bodySlidesCount + 2;
    } else {
      totalSlides = Math.max(3, Math.min(7, Number(activeState.carouselSlideCount) || 4));
    }

    const bodySlideCount = totalSlides - 2;
    const buckets = distributeItemsIntoBuckets(items, bodySlideCount);
    const includeBannerEverywhere = activeState.carouselBannerMode === 'all';

    const slides = [];

    // LÁMINA 1: PORTADA GANCHO
    slides.push({
      slideNumber: 1,
      totalSlides,
      role: 'cover',
      shortTabLabel: '1. Portada',
      roleBadge: 'Lámina 1 • Portada Gancho',
      headline: title,
      subheadline: subtitle || 'Desliza para descubrir las claves principales',
      points: [],
      hasSwipeCue: true,
      includeCorporateBanner: true,
      includeAuthorCredit: false,
      visualDirective:
        'Composición de PORTADA HERO de máximo impacto visual: el título principal domina con jerarquía monumental, acompañado de una gran escena central protagonista limpia, indicador sutil de deslizar ("Desliza →" / "1/' +
        totalSlides +
        '") y cero bloques densos de texto secundario.',
    });

    // LÁMINAS INTERMEDIAS: DESARROLLO PASO A PASO
    buckets.forEach((bucketItems, bIdx) => {
      const slideNum = bIdx + 2;
      const primaryTitle =
        bucketItems.length === 1
          ? bucketItems[0].heading
          : `Claves ${bIdx + 1}: ${bucketItems[0].heading}`;

      slides.push({
        slideNumber: slideNum,
        totalSlides,
        role: 'body',
        shortTabLabel: `${slideNum}. Desarrollo`,
        roleBadge: `Lámina ${slideNum} de ${totalSlides} • Desarrollo`,
        headline: primaryTitle,
        subheadline: '',
        points: bucketItems,
        hasSwipeCue: true,
        includeCorporateBanner: includeBannerEverywhere,
        includeAuthorCredit: false,
        visualDirective:
          bucketItems.length === 1
            ? `Lámina enfocada en UNA SOLA IDEA CENTRAL ("${primaryTitle}"): gran ilustración o diagrama protagonista ocupando el 55% del lienzo, numeración de serie "${slideNum}/${totalSlides}", micro-texto ultra-conciso (máx. 15 palabras) y flecha sutil de continuidad a la derecha ("→").`
            : `Lámina comparativa/modular limpia con solo ${bucketItems.length} bloques visuales aireados, numeración de serie "${slideNum}/${totalSlides}", iconos grandes expresivos y flecha sutil de continuidad ("→").`,
      });
    });

    // LÁMINA FINAL: SÍNTESIS EJECUTIVA + AUTORÍA + CIERRE CORPORATIVO
    const summaryTakeaways = items.slice(0, 4).map((it) => it.heading);
    slides.push({
      slideNumber: totalSlides,
      totalSlides,
      role: 'closing',
      shortTabLabel: `${totalSlides}. Cierre`,
      roleBadge: `Lámina ${totalSlides} de ${totalSlides} • Resumen y Cierre`,
      headline: 'Resumen Clave y Conclusión',
      subheadline: title,
      points: summaryTakeaways.map((h, i) => ({
        heading: `${i + 1}. ${h}`,
        body: '',
      })),
      hasSwipeCue: false,
      includeCorporateBanner: true,
      includeAuthorCredit: true,
      visualDirective: `Lámina de CIERRE EJECUTIVO Y SÍNTESIS ("${totalSlides}/${totalSlides}"): recapitulación visual ultra-limpia mediante checklist o insignias con los ${summaryTakeaways.length} titulares clave (solo titulares cortos, sin párrafos), remate visual memorable, firma de autoría destacada con elegancia y protagonismo institucional de la franja corporativa.`,
    });

    return {
      totalSlides,
      items,
      slides,
    };
  }

  App.CarouselPlanner = {
    extractCleanItems,
    buildCarouselPlan,
  };
})(window.InfoStudio = window.InfoStudio || {});
