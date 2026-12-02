/**
 * Generador inteligente del Kit de Publicación Multicanal (LinkedIn, Correo Interno y WhatsApp/Teams).
 * Adapta estructura, tono, idioma, formato (Infografía vs Carrusel), autoría y hashtags dinámicos.
 * @namespace InfoStudio.CopyGenerator
 */
(function (App) {
  'use strict';

  const STOPWORDS_HASHTAGS = new Set([
    'para', 'como', 'este', 'esta', 'estos', 'estas', 'todo', 'todos', 'todas', 'sobre',
    'entre', 'desde', 'hasta', 'donde', 'cuando', 'porque', 'pero', 'mas', 'menos',
    'muy', 'sin', 'con', 'por', 'una', 'uno', 'unos', 'unas', 'del', 'las', 'los',
    'que', 'nos', 'les', 'sus', 'son', 'ser', 'estar', 'tiene', 'tienen', 'hacer',
    'cada', 'otro', 'otra', 'mismo', 'mismas', 'distinto', 'nuevo', 'nueva', 'nuevas',
  ]);

  function normalizeAsciiWord(word) {
    return word
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '');
  }

  /**
   * Extrae hashtags relevantes a partir del título y los puntos clave del usuario.
   */
  function generateSmartHashtags(title, items, lang) {
    const rawWords = `${title} ${items.map((i) => i.heading).join(' ')}`
      .split(/\s+/)
      .map((w) => w.trim())
      .filter(Boolean);

    const picked = [];
    const seen = new Set();

    rawWords.forEach((w) => {
      const clean = normalizeAsciiWord(w);
      const lower = clean.toLowerCase();
      if (clean.length >= 4 && !STOPWORDS_HASHTAGS.has(lower) && !/^\d+$/.test(clean) && !seen.has(lower)) {
        seen.add(lower);
        picked.push('#' + clean.charAt(0).toUpperCase() + clean.slice(1));
      }
    });

    const baseTags =
      lang === 'Inglés'
        ? ['#Innovation', '#Operations', '#Leadership', '#Industry']
        : lang === 'Portugués'
        ? ['#Inovacao', '#Operacoes', '#Gestao', '#Industria']
        : ['#Innovación', '#ExcelenciaOperativa', '#GestiónEmpresarial', '#Industria'];

    const combined = [...picked.slice(0, 4), ...baseTags];
    return Array.from(new Set(combined)).slice(0, 6).join(' ');
  }

  function buildToneIntro(tone, title, subtitle, lang) {
    if (lang === 'Inglés') {
      return {
        hook: `🚀 ${title}`,
        lead: subtitle || 'Key insights and practical takeaways you need to keep on your radar:',
        ctaQuestion: 'Which of these points has the biggest impact on your daily operations?',
      };
    }

    if (lang === 'Portugués') {
      return {
        hook: `🚀 ${title}`,
        lead: subtitle || 'Principais pontos e aprendizados práticos para aplicar hoje:',
        ctaQuestion: 'Qual destes pontos gera maior impacto na sua operação diária?',
      };
    }

    switch (tone) {
      case 'Humor Tech':
        return {
          hook: `😅 ${title}`,
          lead:
            subtitle ||
            'Entre la teoría ideal y el día a día real en la operación, hay verdades que todos hemos vivido:',
          ctaQuestion: '¿Con cuál de estos puntos te identificas más en tu equipo? Te leo en comentarios 👇',
        };
      case 'Didáctico / Explicativo':
        return {
          hook: `📘 Guía práctica: ${title}`,
          lead:
            subtitle ||
            'Sintetizamos de forma clara y directa los pilares fundamentales para entender y aplicar este tema:',
          ctaQuestion: '¿Qué otro paso o recomendación sumarías a esta guía? Compártelo abajo 👇',
        };
      case 'Comercial / Marketing':
        return {
          hook: `⚡ ${title}`,
          lead:
            subtitle ||
            'Transformar desafíos complejos en resultados medibles requiere enfoque en lo que realmente mueve la aguja:',
          ctaQuestion: '¿Listo para llevar estos estándares a tu operación? Conversemos.',
        };
      case 'Corporativo / Ejecutivo':
      default:
        return {
          hook: `📊 ${title}`,
          lead:
            subtitle ||
            'Compartimos una síntesis ejecutiva con los ejes clave para fortalecer la toma de decisiones y la eficiencia operativa:',
          ctaQuestion: '¿Cuál considera que es hoy la prioridad número uno en su organización?',
        };
    }
  }

  /**
   * Genera los textos listos para copiar en LinkedIn, Correo Interno y WhatsApp/Teams.
   */
  function generatePublicationKit(formValues, activeState) {
    const title = (formValues.title || '').trim() || 'Infografía Ejecutiva';
    const subtitle = (formValues.subtitle || '').trim();
    const author = (formValues.author || '').trim();
    const tone = formValues.tone || 'Corporativo / Ejecutivo';
    const lang = formValues.lang || 'Español';
    const isCarousel = activeState.outputFormat === 'carousel';

    const plan = App.CarouselPlanner.buildCarouselPlan(formValues, activeState);
    const items = plan.items;
    const intro = buildToneIntro(tone, title, subtitle, lang);
    const hashtags = generateSmartHashtags(title, items, lang);

    const bulletsLinkedin = items
      .slice(0, 6)
      .map((it) => (it.body ? `🔹 ${it.heading}: ${it.body}` : `🔹 ${it.heading}`))
      .join('\n');

    const visualCallout = isCarousel
      ? `👉 Desliza las ${plan.totalSlides} láminas del carrusel para revisar cada punto al detalle.`
      : '👇 Revisa la infografía adjunta con el mapa visual completo.';

    const authorLine = author ? `\n✍️ Elaborado por: ${author}` : '';
    const groupSignature = '🏢 Grupo Corporativo: TribOil • CONEXPET • CONSHORAMA • Turcónagro';

    // 1. POST PARA LINKEDIN
    const linkedin = `${intro.hook}

${intro.lead}

${bulletsLinkedin}

${visualCallout}

💬 ${intro.ctaQuestion}${authorLine}

${hashtags} #TribOil #Conexpet #Conshorama #Turconagro`;

    // 2. CORREO / COMUNICADO INTERNO CORPORATIVO
    const emailBullets = items
      .slice(0, 6)
      .map((it, idx) =>
        it.body ? `${idx + 1}. ${it.heading}: ${it.body}` : `${idx + 1}. ${it.heading}`
      )
      .join('\n');

    const emailFormatLabel = isCarousel
      ? `el carrusel informativo (${plan.totalSlides} láminas)`
      : 'la infografía resumen';

    const email = `Asunto: [Infografía] ${title}${subtitle ? ' — ' + subtitle : ''}

Estimado equipo,

Compartimos con ustedes ${emailFormatLabel} sobre "${title}", diseñada para facilitar una consulta ágil y clara de los puntos clave:

${emailBullets}

Les invitamos a revisar el material visual adjunto y aplicar estos lineamientos en sus respectivas áreas.${
      author ? `\n\nAtentamente,\n${author}` : '\n\nSaludos cordiales,'
    }
${groupSignature}`;

    // 3. WHATSAPP / MICROSOFT TEAMS (Con formato nativo *negritas*)
    const waBullets = items
      .slice(0, 5)
      .map((it) => (it.body ? `• *${it.heading}:* ${it.body}` : `• *${it.heading}*`))
      .join('\n');

    const whatsapp = `📌 *${title}*${subtitle ? `\n_${subtitle}_` : ''}

${waBullets}

${
  isCarousel
    ? `📎 _Revisa las ${plan.totalSlides} láminas adjuntas para ver el detalle completo._`
    : '📎 _Te compartimos la infografía resumen adjunta._'
}${author ? `\n✍️ _Por: ${author}_` : ''}`;

    return {
      linkedin,
      email,
      whatsapp,
    };
  }

  App.CopyGenerator = {
    generatePublicationKit,
  };
})(window.InfoStudio = window.InfoStudio || {});
