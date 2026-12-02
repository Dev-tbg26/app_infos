/**
 * Controlador Principal de la Aplicación (Entry Point).
 * Conecta eventos delegados del DOM con el Store, ContentSynthesizer,
 * CarouselPlanner, CopyGenerator, PromptBuilder y UI.
 * @namespace InfoStudio.Main
 */
(function (App) {
  'use strict';

  const AUTHOR_STORAGE_KEY = 'infostudio_saved_author';
  let previousDraftBackup = null;

  function readFormValues() {
    return {
      title: document.getElementById('input-title')?.value || '',
      subtitle: document.getElementById('input-subtitle')?.value || '',
      content: document.getElementById('input-content')?.value || '',
      author: document.getElementById('input-author')?.value || '',
      tone: document.getElementById('input-tone')?.value || 'Corporativo / Ejecutivo',
      focusSubject: document.getElementById('input-focus')?.value || '',
      ratio: document.getElementById('input-ratio')?.value || '1:1',
      lang: document.getElementById('input-lang')?.value || 'Español',
    };
  }

  function refreshAllOutputs() {
    const state = App.Store.getState();
    const formValues = readFormValues();
    App.UI.updateDensityIndicator(formValues.title, formValues.content, state);
    App.UI.updateOutputFormatUI(state);
    App.UI.updateCenterWorkspace(state, formValues);
  }

  function copyCurrentMasterPrompt(customMessage) {
    const state = App.Store.getState();
    const formValues = readFormValues();
    const prompt = App.PromptBuilder.buildMasterPrompt(formValues, state);
    App.FileUtils.copyToClipboard(prompt);

    if (customMessage) {
      App.UI.showToast(customMessage);
      return;
    }

    if (state.outputFormat === 'carousel') {
      const plan = App.CarouselPlanner.buildCarouselPlan(formValues, state);
      const label =
        state.activeSlideTab === 0
          ? `Guion Completo (${plan.totalSlides} láminas) copiado al portapapeles`
          : `Prompt de Lámina ${state.activeSlideTab}/${plan.totalSlides} copiado al portapapeles`;
      App.UI.showToast(label);
    } else {
      App.UI.showToast('Prompt Maestro copiado al portapapeles');
    }
  }

  function copyActiveCenterContent() {
    const state = App.Store.getState();
    if (state.centerMainTab === 'prompt') {
      copyCurrentMasterPrompt();
      return;
    }

    const formValues = readFormValues();
    const kit = App.CopyGenerator.generatePublicationKit(formValues, state);
    const channel = state.activeKitChannel || 'linkedin';
    const textToCopy = kit[channel] || kit.linkedin;
    App.FileUtils.copyToClipboard(textToCopy);

    const toastLabels = {
      linkedin: 'Post para LinkedIn copiado al portapapeles',
      email: 'Correo corporativo copiado al portapapeles',
      whatsapp: 'Mensaje para WhatsApp / Teams copiado al portapapeles',
    };
    App.UI.showToast(toastLabels[channel] || 'Texto copiado al portapapeles');
  }

  function handleSynthesizeContent() {
    const titleEl = document.getElementById('input-title');
    const subtitleEl = document.getElementById('input-subtitle');
    const contentEl = document.getElementById('input-content');
    const undoBtn = document.getElementById('btn-undo-synthesize');

    if (!contentEl.value.trim()) {
      App.UI.showToast('Escribe o pega primero la información para sintetizarla');
      return;
    }

    previousDraftBackup = {
      title: titleEl.value,
      subtitle: subtitleEl.value,
      content: contentEl.value,
    };

    const result = App.ContentSynthesizer.synthesizeInfographicContent(previousDraftBackup);
    titleEl.value = result.title;
    subtitleEl.value = result.subtitle;
    contentEl.value = result.content;

    if (undoBtn) {
      undoBtn.classList.remove('hidden');
    }

    refreshAllOutputs();
    App.UI.showToast('Información sintetizada y optimizada contra saturación');
  }

  function handleUndoSynthesize() {
    if (!previousDraftBackup) return;
    document.getElementById('input-title').value = previousDraftBackup.title;
    document.getElementById('input-subtitle').value = previousDraftBackup.subtitle;
    document.getElementById('input-content').value = previousDraftBackup.content;
    previousDraftBackup = null;
    document.getElementById('btn-undo-synthesize')?.classList.add('hidden');
    refreshAllOutputs();
    App.UI.showToast('Texto original restaurado');
  }

  function bindEventListeners() {
    // 1. Selector de Formato de Salida: Infografía Única vs Carrusel Multi-Lámina
    document.getElementById('btn-format-single')?.addEventListener('click', () => {
      App.Store.setOutputFormat('single');
      refreshAllOutputs();
      App.UI.showToast('Modo activado: Infografía Única');
    });

    document.getElementById('btn-format-carousel')?.addEventListener('click', () => {
      App.Store.setOutputFormat('carousel');
      App.Store.setCenterMainTab('prompt');
      refreshAllOutputs();
      App.UI.showToast('Modo activado: Carrusel Multi-Lámina con continuidad visual');
    });

    document.getElementById('select-carousel-count')?.addEventListener('change', (e) => {
      App.Store.setCarouselSlideCount(e.target.value);
      refreshAllOutputs();
    });

    document.getElementById('select-carousel-banner-mode')?.addEventListener('change', (e) => {
      App.Store.setCarouselBannerMode(e.target.value);
      refreshAllOutputs();
    });

    // 2. Pestañas del Área Central: Prompt de Diseño vs Kit de Publicación Multicanal
    document.getElementById('btn-workspace-prompt')?.addEventListener('click', () => {
      App.Store.setCenterMainTab('prompt');
      refreshAllOutputs();
    });

    document.getElementById('btn-workspace-kit')?.addEventListener('click', () => {
      App.Store.setCenterMainTab('kit');
      refreshAllOutputs();
    });

    // 3. Navegación entre Láminas del Carrusel (Píldoras + Anterior/Siguiente)
    document.getElementById('carousel-slides-pills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slide-tab]');
      if (!btn) return;
      App.Store.setActiveSlideTab(Number(btn.getAttribute('data-slide-tab')));
      refreshAllOutputs();
    });

    document.getElementById('btn-prev-slide')?.addEventListener('click', () => {
      const state = App.Store.getState();
      const plan = App.CarouselPlanner.buildCarouselPlan(readFormValues(), state);
      const current = state.activeSlideTab;
      const prev = current <= 0 ? plan.totalSlides : current === 1 ? 0 : current - 1;
      App.Store.setActiveSlideTab(prev);
      refreshAllOutputs();
    });

    document.getElementById('btn-next-slide')?.addEventListener('click', () => {
      const state = App.Store.getState();
      const plan = App.CarouselPlanner.buildCarouselPlan(readFormValues(), state);
      const current = state.activeSlideTab;
      const next = current === 0 ? 1 : current >= plan.totalSlides ? 0 : current + 1;
      App.Store.setActiveSlideTab(next);
      refreshAllOutputs();
    });

    // 4. Canales del Kit de Publicación (LinkedIn, Correo, WhatsApp/Teams)
    ['linkedin', 'email', 'whatsapp'].forEach((channel) => {
      document.getElementById(`btn-kit-${channel}`)?.addEventListener('click', () => {
        App.Store.setActiveKitChannel(channel);
        refreshAllOutputs();
      });
    });

    // 5. Pestañas de categoría del catálogo
    document.getElementById('category-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      App.Store.setCategory(btn.getAttribute('data-category'));
      const state = App.Store.getState();
      App.UI.renderCategoryTabs(state);
      App.UI.renderStylesGrid(state);
    });

    // 6. Selección de estilo o apertura de Lightbox de ejemplo
    document.getElementById('styles-grid').addEventListener('click', (e) => {
      const lightboxBtn = e.target.closest('[data-lightbox-id]');
      if (lightboxBtn) {
        e.stopPropagation();
        const styleId = lightboxBtn.getAttribute('data-lightbox-id');
        const style = App.Data.STYLES_DATA.find((s) => s.style_id === styleId);
        const imgUrl = App.Data.STYLE_REFERENCE_IMAGES[styleId];
        if (style && imgUrl) {
          App.UI.openLightbox(style.display_name, style.group, imgUrl);
        }
        return;
      }

      const card = e.target.closest('[data-style-id]');
      if (!card) return;
      const updatedStyle = App.Store.setSelectedStyle(card.getAttribute('data-style-id'));
      if (!updatedStyle) return;

      const state = App.Store.getState();
      App.UI.updateActiveStyleCard(updatedStyle);
      App.UI.updateBannerPositionUI(state);
      App.UI.renderStylesGrid(state);
      refreshAllOutputs();
    });

    // 7. Ubicación y descarga de la Franja Corporativa Fija (banner_corporativo.jpg)
    document.getElementById('btn-banner-top').addEventListener('click', () => {
      App.Store.setBannerPosition('superior');
      App.UI.updateBannerPositionUI(App.Store.getState());
      refreshAllOutputs();
      App.UI.showToast('Franja corporativa ubicada en la Parte Superior');
    });

    document.getElementById('btn-banner-bottom').addEventListener('click', () => {
      App.Store.setBannerPosition('inferior');
      App.UI.updateBannerPositionUI(App.Store.getState());
      refreshAllOutputs();
      App.UI.showToast('Franja corporativa ubicada en la Parte Inferior');
    });

    document.getElementById('btn-download-corporate-banner').addEventListener('click', () => {
      App.FileUtils.downloadImageAsset(App.Data.CORPORATE_BANNER_PATH, 'banner_corporativo.jpg');
      App.UI.showToast('Descargando banner corporativo (banner_corporativo.jpg)');
    });

    // 8. Sintetizador de información anti-saturación
    document.getElementById('btn-synthesize-content').addEventListener('click', handleSynthesizeContent);
    document.getElementById('btn-undo-synthesize').addEventListener('click', handleUndoSynthesize);

    // 9. Campos de formulario en vivo (incluyendo Autoría persistente)
    [
      'input-title',
      'input-subtitle',
      'input-content',
      'input-author',
      'input-tone',
      'input-focus',
      'input-ratio',
      'input-lang',
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        if (id === 'input-author') {
          try {
            localStorage.setItem(AUTHOR_STORAGE_KEY, el.value);
          } catch (_err) {}
        }
        refreshAllOutputs();
      });
      el.addEventListener('change', refreshAllOutputs);
    });

    // 10. Botones de Copiar (Centro adaptable al tab activo + Izquierda Prompt directo)
    document.getElementById('btn-copy-center').addEventListener('click', copyActiveCenterContent);

    document.getElementById('btn-copy-prompt-left').addEventListener('click', () => {
      copyCurrentMasterPrompt();
    });

    // 11. Clic sobre enlaces nativos <a> de modelos de IA:
    // NO usamos preventDefault(), permitiendo que el navegador abra la pestaña con las cookies
    // y cuentas ya iniciadas del usuario, mientras copiamos el Prompt activo de forma síncrona.
    document.getElementById('ai-models-grid').addEventListener('click', (e) => {
      const link = e.target.closest('[data-ai-model-name]');
      if (!link) return;
      const modelName = link.getAttribute('data-ai-model-name');
      const state = App.Store.getState();
      const slideHint =
        state.outputFormat === 'carousel'
          ? state.activeSlideTab === 0
            ? 'Guion Completo copiado'
            : `Prompt Lámina ${state.activeSlideTab} copiado`
          : 'Prompt copiado';
      copyCurrentMasterPrompt(`${slideHint}. Pégalo (Ctrl+V) en tu cuenta de ${modelName}`);
    });

    // 12. Limpiar campos y buscador de estilos
    document.getElementById('btn-clear').addEventListener('click', () => {
      document.getElementById('input-title').value = '';
      document.getElementById('input-subtitle').value = '';
      document.getElementById('input-content').value = '';
      document.getElementById('input-focus').value = '';
      previousDraftBackup = null;
      document.getElementById('btn-undo-synthesize')?.classList.add('hidden');
      refreshAllOutputs();
      App.UI.showToast('Campos de contenido limpiados');
    });

    document.getElementById('search-styles').addEventListener('input', (e) => {
      App.Store.setSearchQuery(e.target.value);
      App.UI.renderStylesGrid(App.Store.getState());
    });

    // 13. Modal Lightbox
    document.getElementById('btn-close-lightbox').addEventListener('click', App.UI.closeLightbox);
    document.getElementById('lightbox-modal').addEventListener('click', (e) => {
      if (e.target.id === 'lightbox-modal') App.UI.closeLightbox();
    });
    document.getElementById('btn-toggle-ref-preview').addEventListener('click', () => {
      const style = App.Store.getState().selectedStyle;
      App.UI.openLightbox(
        style.display_name,
        style.group,
        App.Data.STYLE_REFERENCE_IMAGES[style.style_id]
      );
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') App.UI.closeLightbox();
    });
  }

  function init() {
    try {
      const savedAuthor = localStorage.getItem(AUTHOR_STORAGE_KEY);
      const authorEl = document.getElementById('input-author');
      if (savedAuthor && authorEl) {
        authorEl.value = savedAuthor;
      }
    } catch (_err) {}

    const state = App.Store.getState();
    App.UI.updateDynamicStyleCounters();
    App.UI.updateActiveStyleCard(state.selectedStyle);
    App.UI.updateBannerPositionUI(state);
    App.UI.renderCategoryTabs(state);
    App.UI.renderStylesGrid(state);
    App.UI.renderAiModelsGrid();
    refreshAllOutputs();
    bindEventListeners();
    App.UI.refreshIcons();
  }

  window.addEventListener('DOMContentLoaded', init);
})(window.InfoStudio = window.InfoStudio || {});
