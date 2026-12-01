/**
 * Utilidades de portapapeles y descarga real de archivos locales (compatible con file:// y HTTP).
 * @namespace InfoStudio.FileUtils
 */
(function (App) {
  'use strict';

  /**
   * Copia de forma síncrona primero (para poder ejecutarse dentro del click de un <a target="_blank">
   * sin perder el gesto del usuario ni bloquear cookies de sesión) y respalda con Clipboard API.
   */
  function copyToClipboardSync(text) {
    try {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.top = '-9999px';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(temp);
      if (ok) return true;
    } catch (_err) {
      // Continúa al respaldo asíncrono
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
      return true;
    }
    return false;
  }

  /**
   * Descarga cualquier imagen local (como assets/img_empresa/picks.jpg) forzando archivo descargable
   * tanto en servidores web como abriendo index.html directamente desde el explorador (file://).
   */
  async function downloadImageAsset(assetPath, downloadFilename) {
    if (!assetPath) return;
    const filename = downloadFilename || assetPath.split('/').pop() || 'imagen.jpg';

    try {
      const res = await fetch(assetPath);
      if (!res.ok) throw new Error('Fetch local no disponible');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      return;
    } catch (_err) {
      // Fallback mediante Canvas para protocolo file:// en navegadores Chromium
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(
            (blob) => {
              if (!blob) return;
              const blobUrl = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = blobUrl;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
            },
            'image/jpeg',
            0.95
          );
        } catch (_canvasErr) {
          // Último recurso: enlace directo
          const link = document.createElement('a');
          link.href = assetPath;
          link.download = filename;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      };
      img.src = assetPath;
    }
  }

  App.FileUtils = {
    copyToClipboard: copyToClipboardSync,
    downloadImageAsset,
  };
})(window.InfoStudio = window.InfoStudio || {});
