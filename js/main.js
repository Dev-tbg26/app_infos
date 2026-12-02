/**
 * Controlador Principal de la Aplicación (Entry Point).
 * Conecta eventos delegados del DOM con el Store, ContentSynthesizer, PromptBuilder y UI.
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
    const formValues = readFormValues();
    App.UI.updateDensityIndicator(formValues.title, formValues.content);
    App.UI.updatePromptViewer(App.Store.getState(), formValues);
  }

  function copyCurrentMasterPrompt(customMessage) {
    const prompt = App.PromptBuilder.buildMasterPrompt(readFormValues(), App.Store.getState());
    App.FileUtils.copyToClipboard(prompt);
    App.UI.showToast(customMessage || 'Prompt Maestro copiado al portapapeles');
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

    // Guardar respaldo para poder deshacer con un clic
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
    // 1. Pestañas de categoría del catálogo
    document.getElementById('category-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      App.Store.setCategory(btn.getAttribute('data-category'));
      const state = App.Store.getState();
      App.UI.renderCategoryTabs(state);
      App.UI.renderStylesGrid(state);
    });

    // 2. Selección de estilo o apertura de Lightbox de ejemplo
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

    // 3. Ubicación y descarga de la Franja Corporativa Fija (picks.jpg)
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

    // 4. Sintetizador de información anti-saturación
    document.getElementById('btn-synthesize-content').addEventListener('click', handleSynthesizeContent);
    document.getElementById('btn-undo-synthesize').addEventListener('click', handleUndoSynthesize);

    // 5. Campos de formulario en vivo (incluyendo Autoría persistente)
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

    // 6. Botones de Copiar Prompt Maestro
    document.getElementById('btn-copy-center').addEventListener('click', () => {
      copyCurrentMasterPrompt('Prompt Maestro copiado al portapapeles');
    });

    document.getElementById('btn-copy-prompt-left').addEventListener('click', () => {
      copyCurrentMasterPrompt('Prompt Maestro copiado al portapapeles');
    });

    // 7. Clic sobre enlaces nativos <a> de modelos de IA:
    // NO usamos preventDefault(), permitiendo que el navegador abra la pestaña con las cookies
    // y cuentas ya iniciadas del usuario, mientras copiamos el Prompt de forma síncrona.
    document.getElementById('ai-models-grid').addEventListener('click', (e) => {
      const link = e.target.closest('[data-ai-model-name]');
      if (!link) return;
      const modelName = link.getAttribute('data-ai-model-name');
      copyCurrentMasterPrompt(`Prompt copiado. Pégalo (Ctrl+V) en tu cuenta de ${modelName}`);
    });

    // 8. Limpiar campos y buscador de estilos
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

    // 9. Modal Lightbox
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
    // Recuperar autoría guardada previamente para comodidad del usuario
    try {
      const savedAuthor = localStorage.getItem(AUTHOR_STORAGE_KEY);
      const authorEl = document.getElementById('input-author');
      if (savedAuthor && authorEl) {
        authorEl.value = savedAuthor;
      }
    } catch (_err) {}

    const state = App.Store.getState();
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
