/**
 * Capa de Presentación (UI Renderer).
 * Gestiona el renderizado del catálogo dinámico, el selector de modalidad
 * (Infografía Única vs Carrusel Multi-Lámina), el navegador de láminas
 * y el Kit de Publicación Multicanal (LinkedIn, Correo y WhatsApp).
 * @namespace InfoStudio.UI
 */
(function (App) {
  'use strict';

  let toastTimeout = null;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.remove('translate-y-20', 'opacity-0');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('translate-y-20', 'opacity-0');
    }, 2800);
  }

  function updateDynamicStyleCounters() {
    const count = App.Data.STYLES_DATA.length;
    const headerBadge = document.getElementById('header-styles-count');
    const catalogTitle = document.getElementById('catalog-styles-title');
    if (headerBadge) headerBadge.textContent = `${count} Estilos Visuales`;
    if (catalogTitle) catalogTitle.textContent = `Catálogo de Estilos Visuales (${count})`;
  }

  function renderStyleThumbnail(style) {
    const imgFile = App.Data.STYLE_REFERENCE_IMAGES[style.style_id];
    if (imgFile) {
      return `<img src="${escapeHtml(imgFile)}" alt="${escapeHtml(style.display_name)}" loading="lazy" class="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105" />`;
    }
    const bg = escapeHtml(style.color_palette.background);
    return `<div class="w-full h-full flex items-center justify-center text-xs" style="background:${bg}">${escapeHtml(style.display_name)}</div>`;
  }

  function renderCategoryTabs(state) {
    const container = document.getElementById('category-tabs');
    if (!container) return;

    container.innerHTML = App.Data.CATEGORIES.map((cat) => {
      const count =
        cat === 'Todos'
          ? App.Data.STYLES_DATA.length
          : App.Data.STYLES_DATA.filter((s) => s.group === cat).length;
      const isActive = state.currentCategory === cat;
      const shortLabel = cat === 'Todos' ? 'Todos' : cat.split(',')[0];

      return `
        <button type="button" data-category="${escapeHtml(cat)}"
          class="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition flex items-center gap-1 border ${
            isActive
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-sm'
              : 'bg-studio-bg text-slate-400 hover:text-slate-200 border-studio-border'
          }">
          <span>${escapeHtml(shortLabel)}</span>
          <span class="text-[9px] font-mono opacity-80">(${count})</span>
        </button>
      `;
    }).join('');
  }

  function renderStylesGrid(state) {
    const grid = document.getElementById('styles-grid');
    if (!grid) return;

    const q = state.searchQuery.toLowerCase().trim();
    const filtered = App.Data.STYLES_DATA.filter((style) => {
      const matchesCat =
        state.currentCategory === 'Todos' || style.group === state.currentCategory;
      const matchesSearch =
        !q ||
        style.display_name.toLowerCase().includes(q) ||
        style.style_id.toLowerCase().includes(q) ||
        style.category.toLowerCase().includes(q) ||
        style.visual_concept.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-12 text-center border border-dashed border-studio-border rounded-xl">
          <p class="text-xs font-semibold text-slate-300">Sin resultados para "${escapeHtml(state.searchQuery)}"</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((style) => {
        const isSelected = state.selectedStyle.style_id === style.style_id;
        const hasRealImg = Boolean(App.Data.STYLE_REFERENCE_IMAGES[style.style_id]);

        return `
          <article data-style-id="${escapeHtml(style.style_id)}"
            class="group cursor-pointer rounded-xl border transition-all duration-150 flex flex-col overflow-hidden ${
              isSelected
                ? 'bg-studio-card border-cyan-400 ring-2 ring-cyan-400/30 shadow-lg shadow-cyan-950/40'
                : 'bg-studio-bg border-studio-border hover:border-slate-600'
            }">
            <div class="relative h-40 w-full overflow-hidden border-b border-studio-border bg-slate-950">
              ${renderStyleThumbnail(style)}
              <div class="absolute top-1.5 left-1.5 flex items-center gap-1">
                ${
                  isSelected
                    ? '<span class="px-1.5 py-0.5 rounded bg-cyan-400 text-slate-950 text-[9px] font-extrabold shadow">ACTIVO</span>'
                    : ''
                }
              </div>
              <div class="absolute top-1.5 right-1.5 flex items-center gap-1">
                ${
                  hasRealImg
                    ? `<button type="button" data-lightbox-id="${escapeHtml(style.style_id)}"
                        title="Ver ejemplo completo"
                        class="p-1.5 rounded-lg bg-black/75 hover:bg-purple-500 text-slate-200 hover:text-white border border-white/15 opacity-90 group-hover:opacity-100 transition">
                        <i data-lucide="maximize-2" class="w-3.5 h-3.5"></i>
                      </button>`
                    : ''
                }
              </div>
            </div>

            <div class="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
              <div>
                <h3 class="text-xs font-bold text-white group-hover:text-cyan-300 transition line-clamp-1">${escapeHtml(style.display_name)}</h3>
                <p class="text-[10px] text-slate-400 truncate">${escapeHtml(style.group)}</p>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    refreshIcons();
  }

  function renderAiModelsGrid() {
    const container = document.getElementById('ai-models-grid');
    if (!container) return;

    container.innerHTML = App.Data.AI_MODELS.map(
      (model) => `
      <a href="${escapeHtml(model.url)}" target="_blank" rel="noopener"
        data-ai-model-name="${escapeHtml(model.name)}"
        class="text-left group p-3 rounded-xl bg-gradient-to-br ${escapeHtml(model.accentClass)} border transition-all duration-150 flex flex-col justify-between gap-2 hover:-translate-y-0.5 shadow-sm cursor-pointer">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-xl bg-white/95 p-1 flex items-center justify-center shrink-0 shadow-md overflow-hidden">
              <img src="${escapeHtml(model.logoPath)}" alt="${escapeHtml(model.name)}" class="w-full h-full object-contain rounded-lg" />
            </div>
            <div>
              <h4 class="text-xs font-bold text-white group-hover:text-cyan-200 transition flex items-center gap-1">
                <span>${escapeHtml(model.name)}</span>
                <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"></i>
              </h4>
              <span class="inline-block mt-0.5 text-[9px] font-mono px-1.5 py-0.2 rounded border ${escapeHtml(model.badgeClass)}">
                ${escapeHtml(model.badge)}
              </span>
            </div>
          </div>
        </div>
        <p class="text-[11px] text-slate-300/90 leading-snug">
          ${escapeHtml(model.description)}
        </p>
      </a>
    `
    ).join('');

    refreshIcons();
  }

  function updateDensityIndicator(title, content, state) {
    const badge = document.getElementById('density-badge');
    if (!badge || !App.ContentSynthesizer) return;

    if (state && state.outputFormat === 'carousel') {
      const items = App.CarouselPlanner.extractCleanItems(content);
      const slidesCount =
        state.carouselSlideCount === 'auto'
          ? Math.max(3, Math.min(7, items.length + 2))
          : Number(state.carouselSlideCount) || 4;
      badge.textContent = `Carrusel (${slidesCount} láminas)`;
      badge.className =
        'text-[10px] font-mono px-2 py-0.5 rounded-full border transition bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      return;
    }

    const info = App.ContentSynthesizer.analyzeDensity(title, content);
    badge.textContent = info.label;
    badge.className = `text-[10px] font-mono px-2 py-0.5 rounded-full border transition ${info.badgeClass}`;
  }

  function updateOutputFormatUI(state) {
    const isCarousel = state.outputFormat === 'carousel';
    const btnSingle = document.getElementById('btn-format-single');
    const btnCarousel = document.getElementById('btn-format-carousel');
    const carouselOptionsBox = document.getElementById('carousel-options-box');
    const carouselSlidesNav = document.getElementById('carousel-slides-nav');

    if (btnSingle && btnCarousel) {
      btnSingle.className = !isCarousel
        ? 'py-2 px-2.5 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 flex items-center justify-center gap-1.5 transition shadow-sm'
        : 'py-2 px-2.5 rounded-xl text-xs font-medium bg-studio-bg text-slate-400 hover:text-white border border-studio-border flex items-center justify-center gap-1.5 transition';

      btnCarousel.className = isCarousel
        ? 'py-2 px-2.5 rounded-xl text-xs font-bold bg-purple-500/25 text-purple-200 border border-purple-400/60 flex items-center justify-center gap-1.5 transition shadow-sm'
        : 'py-2 px-2.5 rounded-xl text-xs font-medium bg-studio-bg text-slate-400 hover:text-white border border-studio-border flex items-center justify-center gap-1.5 transition';
    }

    if (carouselOptionsBox) {
      carouselOptionsBox.classList.toggle('hidden', !isCarousel);
    }
    if (carouselSlidesNav) {
      carouselSlidesNav.classList.toggle(
        'hidden',
        !isCarousel || state.centerMainTab !== 'prompt'
      );
    }
  }

  function renderCarouselSlideTabs(plan, state) {
    const navContainer = document.getElementById('carousel-slides-pills');
    const summaryEl = document.getElementById('carousel-slide-summary');
    if (!navContainer || !summaryEl) return;

    const activeIdx =
      state.activeSlideTab > plan.totalSlides ? 1 : state.activeSlideTab;

    const pillsHtml = [
      ...plan.slides.map((sl) => {
        const isSelected = activeIdx === sl.slideNumber;
        return `
          <button type="button" data-slide-tab="${sl.slideNumber}"
            class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
              isSelected
                ? 'bg-purple-500/25 text-purple-200 border-purple-400/60 shadow-sm'
                : 'bg-studio-bg text-slate-400 hover:text-slate-200 border-studio-border'
            }">
            ${escapeHtml(sl.shortTabLabel)}
          </button>`;
      }),
      `<button type="button" data-slide-tab="0"
        class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
          activeIdx === 0
            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60 shadow-sm'
            : 'bg-studio-bg text-slate-400 hover:text-slate-200 border-studio-border'
        }" title="Ver un solo guion unificado con todas las láminas">
        📋 Guion Completo (${plan.totalSlides})
      </button>`,
    ].join('');

    navContainer.innerHTML = pillsHtml;

    if (activeIdx === 0) {
      summaryEl.innerHTML = `
        <span class="text-cyan-300 font-semibold">Guion Completo (${plan.totalSlides} láminas):</span>
        <span>Ideal para pegar en chats conversacionales (ChatGPT / Gemini) y pedir lámina por lámina manteniendo continuidad.</span>`;
    } else {
      const currentSlide = plan.slides[activeIdx - 1] || plan.slides[0];
      summaryEl.innerHTML = `
        <span class="text-purple-300 font-semibold">${escapeHtml(currentSlide.roleBadge)}:</span>
        <span class="text-slate-300">"${escapeHtml(currentSlide.headline)}"</span>`;
    }
  }

  function updateBannerPositionUI(state) {
    const isTop = state.bannerPosition === 'superior';
    const btnTop = document.getElementById('btn-banner-top');
    const btnBottom = document.getElementById('btn-banner-bottom');
    const badgePos = document.getElementById('banner-pos-badge');
    const miniMockup = document.getElementById('banner-layout-preview');

    if (btnTop && btnBottom) {
      btnTop.className = isTop
        ? 'py-1.5 px-2.5 rounded-lg text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 flex items-center justify-center gap-1.5 transition shadow-sm'
        : 'py-1.5 px-2.5 rounded-lg text-[11px] font-medium bg-studio-panel text-slate-400 hover:text-white border border-studio-border flex items-center justify-center gap-1.5 transition';

      btnBottom.className = !isTop
        ? 'py-1.5 px-2.5 rounded-lg text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/60 flex items-center justify-center gap-1.5 transition shadow-sm'
        : 'py-1.5 px-2.5 rounded-lg text-[11px] font-medium bg-studio-panel text-slate-400 hover:text-white border border-studio-border flex items-center justify-center gap-1.5 transition';
    }

    if (badgePos) {
      badgePos.textContent = isTop ? 'Cabecera (Arriba)' : 'Footer (Abajo)';
    }

    if (miniMockup) {
      const p = state.selectedStyle.color_palette;
      const bannerStrip = `
        <div class="px-2 py-1.5 flex flex-col items-center justify-center gap-0.5 bg-white/95">
          <img src="${escapeHtml(App.Data.CORPORATE_BANNER_PATH)}" alt="Banner Corporativo" class="max-h-5 w-auto object-contain" />
          <span class="text-[9px] font-medium text-slate-600">Se adaptará al estilo: ${escapeHtml(state.selectedStyle.display_name)}</span>
        </div>`;
      const bodyPlaceholder = `
        <div class="px-2.5 py-2 bg-studio-panel/90 flex items-center justify-between text-[10px] text-slate-300">
          <span class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full border border-white/20" style="background:${escapeHtml(p.background)}"></span>
            <span class="truncate max-w-[160px]">${escapeHtml(state.selectedStyle.display_name)}</span>
          </span>
          <span class="font-mono text-cyan-400">${isTop ? '↓ Contenido' : '↑ Contenido'}</span>
        </div>`;

      miniMockup.innerHTML = isTop
        ? `${bannerStrip}<div class="border-t border-studio-border">${bodyPlaceholder}</div>`
        : `${bodyPlaceholder}<div class="border-t border-studio-border">${bannerStrip}</div>`;
    }
  }

  function updateActiveStyleCard(style) {
    document.getElementById('active-style-name').textContent = style.display_name;
    document.getElementById('active-category-badge').textContent = style.group.split(',')[0];

    const btnRef = document.getElementById('btn-toggle-ref-preview');
    if (btnRef) {
      const hasRef = Boolean(App.Data.STYLE_REFERENCE_IMAGES[style.style_id]);
      btnRef.classList.toggle('hidden', !hasRef);
      btnRef.classList.toggle('flex', hasRef);
    }
  }

  function updateCenterWorkspace(state, formValues) {
    const isPromptTab = state.centerMainTab === 'prompt';
    const tabPromptBtn = document.getElementById('btn-workspace-prompt');
    const tabKitBtn = document.getElementById('btn-workspace-kit');
    const kitChannelsBar = document.getElementById('kit-channels-bar');
    const carouselSlidesNav = document.getElementById('carousel-slides-nav');
    const viewer = document.getElementById('center-code-viewer');
    const ctaCopyLabel = document.getElementById('cta-copy-main-label');
    const charCounterEl = document.getElementById('viewer-meta-counter');

    if (tabPromptBtn && tabKitBtn) {
      tabPromptBtn.className = isPromptTab
        ? 'flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center gap-1.5 transition'
        : 'flex-1 py-1.5 px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition';

      tabKitBtn.className = !isPromptTab
        ? 'flex-1 py-1.5 px-3 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center gap-1.5 transition'
        : 'flex-1 py-1.5 px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition';
    }

    if (isPromptTab) {
      kitChannelsBar?.classList.add('hidden');
      const isCarousel = state.outputFormat === 'carousel';
      carouselSlidesNav?.classList.toggle('hidden', !isCarousel);

      if (isCarousel) {
        const plan = App.CarouselPlanner.buildCarouselPlan(formValues, state);
        if (state.activeSlideTab > plan.totalSlides) {
          App.Store.setActiveSlideTab(1);
        }
        renderCarouselSlideTabs(plan, state);

        if (state.activeSlideTab === 0) {
          ctaCopyLabel.textContent = `COPIAR GUION COMPLETO (${plan.totalSlides} LÁMINAS)`;
        } else {
          ctaCopyLabel.textContent = `COPIAR PROMPT DE LÁMINA ${state.activeSlideTab} DE ${plan.totalSlides}`;
        }
      } else {
        ctaCopyLabel.textContent = 'COPIAR PROMPT MAESTRO';
      }

      const promptText = App.PromptBuilder.buildMasterPrompt(formValues, state);
      viewer.textContent = promptText;
      if (charCounterEl) {
        charCounterEl.textContent = `${promptText.length} caracteres`;
      }
    } else {
      // MODO KIT DE PUBLICACIÓN MULTICANAL
      carouselSlidesNav?.classList.add('hidden');
      kitChannelsBar?.classList.remove('hidden');

      const kit = App.CopyGenerator.generatePublicationKit(formValues, state);
      const activeChannel = state.activeKitChannel || 'linkedin';

      ['linkedin', 'email', 'whatsapp'].forEach((ch) => {
        const btn = document.getElementById(`btn-kit-${ch}`);
        if (!btn) return;
        const active = ch === activeChannel;
        btn.className = active
          ? 'flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 flex items-center justify-center gap-1.5 transition shadow-sm'
          : 'flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-medium bg-studio-bg text-slate-400 hover:text-white border border-studio-border flex items-center justify-center gap-1.5 transition';
      });

      const channelLabels = {
        linkedin: 'COPIAR POST PARA LINKEDIN',
        email: 'COPIAR CORREO CORPORATIVO',
        whatsapp: 'COPIAR MENSAJE WHATSAPP / TEAMS',
      };

      const outputCopy = kit[activeChannel] || kit.linkedin;
      viewer.textContent = outputCopy;
      ctaCopyLabel.textContent = channelLabels[activeChannel];

      if (charCounterEl) {
        const words = outputCopy.trim().split(/\s+/).filter(Boolean).length;
        charCounterEl.textContent = `${words} palabras • ${outputCopy.length} caract.`;
      }
    }
  }

  function openLightbox(title, subtitle, imgUrl) {
    if (!imgUrl) return;
    document.getElementById('lightbox-title').textContent = title;
    document.getElementById('lightbox-subtitle').textContent = subtitle || '';
    document.getElementById('lightbox-img').src = imgUrl;
    document.getElementById('lightbox-modal').classList.remove('hidden');
  }

  function closeLightbox() {
    document.getElementById('lightbox-modal').classList.add('hidden');
  }

  App.UI = {
    escapeHtml,
    refreshIcons,
    showToast,
    updateDynamicStyleCounters,
    renderCategoryTabs,
    renderStylesGrid,
    renderAiModelsGrid,
    updateDensityIndicator,
    updateOutputFormatUI,
    updateBannerPositionUI,
    updateActiveStyleCard,
    updateCenterWorkspace,
    openLightbox,
    closeLightbox,
  };
})(window.InfoStudio = window.InfoStudio || {});
