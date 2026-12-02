/**
 * Gestión centralizada del estado de la aplicación (Store).
 * Soporta modalidad Infografía Única vs Carrusel Secuencial y Kit de Publicación.
 * @namespace InfoStudio.Store
 */
(function (App) {
  'use strict';

  const initialStyle = App.Data.STYLES_DATA[0];

  const state = {
    selectedStyle: initialStyle,
    currentCategory: 'Todos',
    searchQuery: '',
    bannerPosition: 'inferior', // 'inferior' | 'superior'

    // Formato de salida: 'single' (1 infografía) | 'carousel' (secuencia multi-lámina)
    outputFormat: 'single',
    carouselSlideCount: 'auto', // 'auto' | 3 | 4 | 5 | 6 | 7
    carouselBannerMode: 'edges', // 'edges' (Portada y Cierre) | 'all' (Todas las láminas)
    activeSlideTab: 1, // 0 = Guion completo multi-lámina, 1..N = Lámina individual

    // Pestaña activa en el panel central: 'prompt' | 'kit'
    centerMainTab: 'prompt',
    activeKitChannel: 'linkedin', // 'linkedin' | 'email' | 'whatsapp'
  };

  App.Store = {
    getState() {
      return state;
    },

    setSelectedStyle(styleId) {
      const found = App.Data.STYLES_DATA.find((s) => s.style_id === styleId);
      if (!found) return null;
      state.selectedStyle = found;
      return found;
    },

    setCategory(category) {
      state.currentCategory = category;
    },

    setSearchQuery(query) {
      state.searchQuery = query;
    },

    setBannerPosition(position) {
      if (position === 'superior' || position === 'inferior') {
        state.bannerPosition = position;
      }
    },

    setOutputFormat(format) {
      if (format === 'single' || format === 'carousel') {
        state.outputFormat = format;
        state.activeSlideTab = 1;
      }
    },

    setCarouselSlideCount(countValue) {
      state.carouselSlideCount = countValue === 'auto' ? 'auto' : Number(countValue) || 'auto';
      state.activeSlideTab = 1;
    },

    setCarouselBannerMode(mode) {
      if (mode === 'edges' || mode === 'all') {
        state.carouselBannerMode = mode;
      }
    },

    setActiveSlideTab(index) {
      state.activeSlideTab = Number(index);
    },

    setCenterMainTab(tab) {
      if (tab === 'prompt' || tab === 'kit') {
        state.centerMainTab = tab;
      }
    },

    setActiveKitChannel(channel) {
      if (channel === 'linkedin' || channel === 'email' || channel === 'whatsapp') {
        state.activeKitChannel = channel;
      }
    },
  };
})(window.InfoStudio = window.InfoStudio || {});
