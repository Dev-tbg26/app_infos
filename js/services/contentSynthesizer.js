/**
 * Motor local de análisis de densidad y síntesis editorial para infografías.
 * Evita que párrafos extensos o comunicados corporativos saturen las tarjetas visuales,
 * conservando redacción natural y gramaticalmente limpia en español.
 * @namespace InfoStudio.ContentSynthesizer
 */
(function (App) {
  'use strict';

  const DANGLING_STOPWORDS = /^(de|del|la|el|los|las|en|con|para|por|y|e|o|u|a|al|que|un|una|su|sus|como|sin|sobre|hacia|entre|mediante|a\s+trav[eé]s)$/i;

  // Reemplazos semánticos limpios que acortan frases corporativas sin romper los verbos
  const SMART_REPLACEMENTS = [
    { pattern: /\b(cabe destacar que|es importante mencionar que|vale la pena señalar que)\s+/gi, replace: '' },
    { pattern: /\bofrece a los usuarios un control directo y una visi[oó]n sin precedentes sobre\b/gi, replace: 'brinda control directo sobre' },
    { pattern: /\bofrece a los usuarios\b/gi, replace: 'brinda' },
    { pattern: /\bproporciona una combinaci[oó]n inigualable de\b/gi, replace: 'combina' },
    { pattern: /\besto supone un ahorro significativo de tiempo y una mayor productividad,?\s*(ya que)?\b/gi, replace: 'ahorrando tiempo y elevando la productividad' },
    { pattern: /\bde manera eficiente y efectiva\b/gi, replace: 'con eficiencia' },
    { pattern: /\ben toda la organizaci[oó]n\b/gi, replace: '' },
    { pattern: /\bInterfaz de programaci[oó]n de aplicaciones\b/gi, replace: 'API' },
  ];

  function countWords(text) {
    const clean = (text || '').trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  }

  function trimDanglingWords(wordsArray, minWords) {
    const arr = [...wordsArray];
    while (arr.length > minWords && DANGLING_STOPWORDS.test(arr[arr.length - 1].replace(/[,;:\.]$/, ''))) {
      arr.pop();
    }
    return arr;
  }

  /**
   * Evalúa qué tan denso es el texto actual para una infografía visual.
   */
  function analyzeDensity(title, content) {
    const titleWords = countWords(title);
    const contentWords = countWords(content);
    const totalWords = titleWords + contentWords;

    const lines = (content || '')
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    const maxLineWords = lines.reduce((max, line) => Math.max(max, countWords(line)), 0);

    if (totalWords === 0) {
      return {
        level: 'empty',
        wordCount: 0,
        label: 'Sin contenido',
        badgeClass: 'bg-slate-800 text-slate-400 border-slate-700',
      };
    }

    if (contentWords > 95 || maxLineWords > 26 || titleWords > 11) {
      return {
        level: 'high',
        wordCount: contentWords,
        label: `Saturado (${contentWords} pal.) • Sintetiza`,
        badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      };
    }

    if (contentWords > 58 || maxLineWords > 19) {
      return {
        level: 'medium',
        wordCount: contentWords,
        label: `Densidad Media (${contentWords} pal.)`,
        badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      };
    }

    return {
      level: 'optimal',
      wordCount: contentWords,
      label: `Óptimo (${contentWords} pal.)`,
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    };
  }

  /**
   * Resume una oración larga conservando sujeto, verbo e idea central sin cortar preposiciones.
   */
  function condenseSentence(rawSentence, maxWords) {
    let text = (rawSentence || '')
      .replace(/\([^)]{14,}\)/g, '') // Elimina aclaraciones largas entre paréntesis
      .trim();

    SMART_REPLACEMENTS.forEach(({ pattern, replace }) => {
      text = text.replace(pattern, replace);
    });

    text = text.replace(/\s+/g, ' ').replace(/^[,;:\-\s]+/, '').trim();

    // Tomar la oración principal antes del primer punto seguido
    const firstSentence = text.split(/\.\s+/)[0];
    if (countWords(firstSentence) >= 4) {
      text = firstSentence;
    }

    // Si tiene cláusulas subordinadas muy largas después de coma (", ya que...", ", permitiendo..."), priorizar la cláusula nuclear
    if (countWords(text) > maxWords && text.includes(',')) {
      const mainClause = text.split(',')[0].trim();
      if (countWords(mainClause) >= 6 && countWords(mainClause) <= maxWords + 2) {
        text = mainClause;
      }
    }

    const words = text.split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) {
      const cleanWords = trimDanglingWords(words, 3);
      return cleanWords.join(' ').replace(/[,;:\.]$/, '') + '.';
    }

    const sliced = trimDanglingWords(words.slice(0, maxWords), 4);
    return sliced.join(' ').replace(/[,;:\.]$/, '') + '.';
  }

  function condenseHeading(rawHeading, maxWords) {
    let heading = (rawHeading || '')
      .replace(/\([^)]*\)/g, '')
      .replace(/—.*$/, '')
      .trim();

    SMART_REPLACEMENTS.forEach(({ pattern, replace }) => {
      heading = heading.replace(pattern, replace);
    });

    const words = heading.replace(/\s+/g, ' ').split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) {
      return trimDanglingWords(words, 2).join(' ').replace(/[,;:\.]$/, '');
    }
    return trimDanglingWords(words.slice(0, maxWords), 2).join(' ').replace(/[,;:\.]$/, '');
  }

  /**
   * Sintetiza título, subtítulo y contenido en puntos breves y escaneables (máx. 6 tarjetas).
   */
  function synthesizeInfographicContent({ title, subtitle, content }) {
    let cleanTitle = (title || '')
      .trim()
      .replace(/\([^)]{12,}\)/g, '')
      .replace(/\b(incluyen|consisten en|son los siguientes)\s*:?$/i, '')
      .replace(/:$/, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (countWords(cleanTitle) > 9) {
      cleanTitle = condenseHeading(cleanTitle, 8);
    }

    let cleanSubtitle = (subtitle || '').trim();
    if (countWords(cleanSubtitle) > 12) {
      cleanSubtitle = condenseSentence(cleanSubtitle, 11).replace(/\.$/, '');
    }

    const rawContent = (content || '').trim();
    if (!rawContent) {
      return { title: cleanTitle, subtitle: cleanSubtitle, content: '' };
    }

    let rawBlocks = rawContent
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    // Si es un único párrafo extenso sin saltos de línea, dividir por oraciones
    if (rawBlocks.length === 1 && countWords(rawBlocks[0]) > 26) {
      rawBlocks = rawBlocks[0]
        .split(/(?<=\.)\s+/)
        .map((s) => s.trim())
        .filter((s) => countWords(s) >= 4);
    }

    // Unir encabezados sueltos seguidos de su párrafo descriptivo en la línea inferior
    const mergedBlocks = [];
    for (let i = 0; i < rawBlocks.length; i++) {
      const current = rawBlocks[i];
      const next = rawBlocks[i + 1];
      const isShortHeader =
        countWords(current) <= 12 &&
        !current.includes(':') &&
        !/\.$/.test(current) &&
        next &&
        countWords(next) > 10 &&
        !/^\d+[\.\)\-]/.test(next);

      if (isShortHeader) {
        mergedBlocks.push(`${current}: ${next}`);
        i++;
      } else {
        mergedBlocks.push(current);
      }
    }

    const targetBlocks = mergedBlocks.slice(0, 6);

    const synthesizedLines = targetBlocks.map((line, idx) => {
      const stripped = line.replace(/^\d+[\.\)\-]\s*|^[\•\-\*]\s*/, '').trim();
      const colonIdx = stripped.indexOf(':');

      if (colonIdx > 0 && colonIdx < 85) {
        const heading = condenseHeading(stripped.slice(0, colonIdx), 6);
        const body = condenseSentence(stripped.slice(colonIdx + 1), 14);
        return `${idx + 1}. ${heading}: ${body}`;
      }

      return `${idx + 1}. ${condenseSentence(stripped, 15)}`;
    });

    return {
      title: cleanTitle || title,
      subtitle: cleanSubtitle,
      content: synthesizedLines.join('\n'),
    };
  }

  App.ContentSynthesizer = {
    countWords,
    analyzeDensity,
    synthesizeInfographicContent,
  };
})(window.InfoStudio = window.InfoStudio || {});
