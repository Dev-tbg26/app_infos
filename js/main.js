/**
 * Controlador Principal de la Aplicación (Entry Point).
 * Conecta eventos delegados del DOM con el Store, PromptBuilder y UI.
 * @namespace InfoStudio.Main
 */
(function (App) {
  'use strict';

  function readFormValues() {
    return {
      title: document.getElementById('input-title')?.value || '',
      subtitle: document.getElementById('input-subtitle')?.value || '',
      content: document.getElementById('input-content')?.value || '',
      ratio: document.getElementById('input-ratio')?.value || '1:1',
      lang: document.getElementById('input-lang')?.value || 'Español',
    };
  }

  function refreshPrompt() {
    App.UI.updatePromptViewer(App.Store.getState(), readFormValues());
  }

  async function copyCurrentMasterPrompt(customMessage) {
    const prompt = App.PromptBuilder.buildMasterPrompt(readFormValues(), App.Store.getState());
    await App.FileUtils.copyToClipboard(prompt);
    App.UI.showToast(customMessage || 'Prompt Maestro copiado al portapapeles');
    return prompt;
  }

  async function handleOpenAiModel(modelId) {
    const model = App.Data.AI_MODELS.find((m) => m.id === modelId);
    if (!model) return;

    const prompt = App.PromptBuilder.buildMasterPrompt(readFormValues(), App.Store.getState());

    // Siempre copiamos también al portapapeles como respaldo inmediato
    await App.FileUtils.copyToClipboard(prompt);

    let targetUrl = model.baseUrl;
    if (model.supportsQueryPrefill && model.queryParam) {
      const encoded = encodeURIComponent(prompt);
      // Respetar límites seguros de longitud de URL en navegadores (~6500 caracteres)
      if (encoded.length <= 6500) {
        const separator = model.baseUrl.includes('?') ? '&' : '?';
        targetUrl = `${model.baseUrl}${separator}${model.queryParam}=${encoded}`;
      }
    }

    window.open(targetUrl, '_blank', 'noopener,noreferrer');

    if (model.supportsQueryPrefill) {
      App.UI.showToast(`Abriendo ${model.name} con el Prompt ya cargado`);
    } else {
      App.UI.showToast(`Prompt copiado. Pégalo con Ctrl+V en ${model.name}`);
    }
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
      refreshPrompt();
    });

    // 3. Ubicación de la Franja Corporativa (picks.jpg): Superior vs Inferior
    document.getElementById('btn-banner-top').addEventListener('click', () => {
      App.Store.setBannerPosition('superior');
      App.UI.updateBannerPositionUI(App.Store.getState());
      refreshPrompt();
      App.UI.showToast('Franja corporativa ubicada en la Parte Superior');
    });

    document.getElementById('btn-banner-bottom').addEventListener('click', () => {
      App.Store.setBannerPosition('inferior');
      App.UI.updateBannerPositionUI(App.Store.getState());
      refreshPrompt();
      App.UI.showToast('Franja corporativa ubicada en la Parte Inferior');
    });

    // Vista ampliada de picks.jpg desde la barra superior
    document.getElementById('btn-preview-corporate-banner').addEventListener('click', () => {
      App.UI.openLightbox(
        'Franja Corporativa Oficial (picks.jpg)',
        'TribOil • CONEXPET • CONSHORAMA • Turcónagro',
        App.Data.CORPORATE_BANNER_PATH
      );
    });

    // 4. Campos de formulario en vivo
    ['input-title', 'input-subtitle', 'input-content', 'input-ratio', 'input-lang'].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', refreshPrompt);
        el.addEventListener('change', refreshPrompt);
      }
    );

    // 5. Botones de Copiar Prompt Maestro
    document.getElementById('btn-copy-center').addEventListener('click', () => {
      copyCurrentMasterPrompt('Prompt Maestro copiado al portapapeles');
    });

    document.getElementById('btn-copy-prompt-left').addEventListener('click', () => {
      copyCurrentMasterPrompt('Prompt Maestro copiado al portapapeles');
    });

    // 6. Apertura de Modelos de IA con auto-llenado por URL (?q=) + copia al portapapeles
    document.getElementById('ai-models-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-ai-model-id]');
      if (!card) return;
      handleOpenAiModel(card.getAttribute('data-ai-model-id'));
    });

    // 7. Limpiar campos y buscador de estilos
    document.getElementById('btn-clear').addEventListener('click', () => {
      document.getElementById('input-title').value = '';
      document.getElementById('input-subtitle').value = '';
      document.getElementById('input-content').value = '';
      refreshPrompt();
      App.UI.showToast('Campos de texto limpiados');
    });

    document.getElementById('search-styles').addEventListener('input', (e) => {
      App.Store.setSearchQuery(e.target.value);
      App.UI.renderStylesGrid(App.Store.getState());
    });

    // 8. Modal Lightbox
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
    const state = App.Store.getState();
    App.UI.updateActiveStyleCard(state.selectedStyle);
    App.UI.updateBannerPositionUI(state);
    App.UI.renderCategoryTabs(state);
    App.UI.renderStylesGrid(state);
    App.UI.renderAiModelsGrid();
    refreshPrompt();
    bindEventListeners();
    App.UI.refreshIcons();
  }

  window.addEventListener('DOMContentLoaded', init);
})(window.InfoStudio = window.InfoStudio || {});
