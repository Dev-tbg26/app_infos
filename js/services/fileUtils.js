/**
 * Utilidad segura de copia al portapapeles.
 * @namespace InfoStudio.FileUtils
 */
(function (App) {
  'use strict';

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_err) {
        // Fallback clásico si el navegador restringe Clipboard API en local
      }
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    return true;
  }

  App.FileUtils = {
    copyToClipboard,
  };
})(window.InfoStudio = window.InfoStudio || {});
