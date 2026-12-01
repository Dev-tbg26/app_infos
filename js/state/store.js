/**
 * Gestión centralizada del estado de la aplicación (Store).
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
  };
})(window.InfoStudio = window.InfoStudio || {});
