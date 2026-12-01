/**
 * Catálogo de plataformas de IA con sus iconos oficiales en ./assets/img_logos/*.webp
 * y soporte de auto-llenado de prompt por parámetro URL (?q=) donde la plataforma lo permite.
 * @namespace InfoStudio.Data
 */
(function (App) {
  'use strict';

  App.Data = App.Data || {};

  const CORPORATE_BANNER_PATH = 'assets/img_empresa/picks.jpg';

  const AI_MODELS = Object.freeze([
    {
      id: 'chatgpt',
      name: 'ChatGPT',
      logoPath: 'assets/img_logos/gpt.webp',
      badge: '⚡ Auto-pega Prompt',
      description: 'Abre ChatGPT con tu Prompt Maestro ya escrito en la caja de mensaje.',
      baseUrl: 'https://chatgpt.com/',
      supportsQueryPrefill: true,
      queryParam: 'q',
      accentClass: 'from-emerald-500/15 to-teal-600/15 border-emerald-500/40 hover:border-emerald-400',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      logoPath: 'assets/img_logos/gemini.webp',
      badge: '📋 Copia + Abre',
      description: 'Ideal para infografías en español con Nano Banana / Imagen 3 (pega con Ctrl+V).',
      baseUrl: 'https://gemini.google.com/app',
      supportsQueryPrefill: false,
      accentClass: 'from-cyan-500/15 to-blue-600/15 border-cyan-500/40 hover:border-cyan-400',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    },
    {
      id: 'copilot',
      name: 'Microsoft Copilot',
      logoPath: 'assets/img_logos/copilot.webp',
      badge: '⚡ Auto-pega Prompt',
      description: 'Abre Copilot con tu Prompt cargado automáticamente listo para generar.',
      baseUrl: 'https://copilot.microsoft.com/',
      supportsQueryPrefill: true,
      queryParam: 'q',
      accentClass: 'from-sky-500/15 to-indigo-600/15 border-sky-500/40 hover:border-sky-400',
      badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    },
    {
      id: 'claude',
      name: 'Claude AI',
      logoPath: 'assets/img_logos/claude.webp',
      badge: '⚡ Auto-pega Prompt',
      description: 'Abre un chat nuevo en Claude con todo el Prompt pre-cargado al instante.',
      baseUrl: 'https://claude.ai/new',
      supportsQueryPrefill: true,
      queryParam: 'q',
      accentClass: 'from-amber-500/15 to-orange-600/15 border-amber-500/40 hover:border-amber-400',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    },
    {
      id: 'grok',
      name: 'Grok (xAI)',
      logoPath: 'assets/img_logos/grok.webp',
      badge: '⚡ Auto-pega Prompt',
      description: 'Carga tu Prompt directamente en Grok para estilos creativos, cómics y pósters.',
      baseUrl: 'https://grok.com/',
      supportsQueryPrefill: true,
      queryParam: 'q',
      accentClass: 'from-slate-600/25 to-slate-800/40 border-slate-500/40 hover:border-slate-300',
      badgeClass: 'bg-slate-700 text-slate-200 border-slate-600',
    },
    {
      id: 'ideogram',
      name: 'Ideogram AI',
      logoPath: 'assets/img_logos/ideogram.webp',
      badge: '📋 Copia + Abre',
      description: 'Especialista en tipografía editorial y carteles (pega el prompt con Ctrl+V).',
      baseUrl: 'https://ideogram.ai/',
      supportsQueryPrefill: false,
      accentClass: 'from-purple-500/15 to-fuchsia-600/15 border-purple-500/40 hover:border-purple-400',
      badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    },
  ]);

  App.Data.CORPORATE_BANNER_PATH = CORPORATE_BANNER_PATH;
  App.Data.AI_MODELS = AI_MODELS;
})(window.InfoStudio = window.InfoStudio || {});
