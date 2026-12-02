# Generador de Infos — Prompt Studio Corporativo

Aplicación web modular para ensamblar **Prompts Maestros de Infografías Únicas y Carruseles Multi-Lámina**, equipada con catálogo dinámico de estilos visuales, motor local **anti-saturación de texto**, **Kit de Publicación Multicanal** (LinkedIn, Correo Corporativo y WhatsApp/Teams), integración camaleónica de la franja corporativa oficial (`assets/img_empresa/banner_corporativo.jpg`) y enlaces directos a tus sesiones iniciadas de IA.

---

## Estructura del Proyecto

```text
app_infos/
├── index.html                        # Punto de entrada HTML5 semántico con favicon dev.png
├── README.md                         # Documentación técnica y guía de escalabilidad
├── assets/
│   ├── 01_... a 29_...               # Miniaturas e imágenes reales de referencia de estilos
│   ├── img_empresa/
│   │   └── banner_corporativo.jpg    # Franja corporativa fija (TribOil, CONEXPET, CONSHORAMA, Turcónagro)
│   ├── img_logos/                    # Iconos .webp de plataformas de IA (gpt, gemini, copilot, claude, grok, ideogram)
│   └── logoDev/
│       └── dev.png                   # Logotipo e icono oficial del proyecto (Software Development)
├── css/
│   └── styles.css                    # Variables CSS, scrollbars y utilidades visuales
└── js/
    ├── config/
    │   └── tailwind.config.js        # Tokens de diseño de Tailwind
    ├── data/
    │   ├── stylesCatalog.js          # Catálogo dinámico de estilos visuales + mapa de imágenes
    │   └── aiModels.js               # Modelos de IA con iconos .webp y enlaces nativos limpios
    ├── state/
    │   └── store.js                  # Estado centralizado (formato única/carrusel, lámina activa, canal del kit, banner)
    ├── services/
    │   ├── contentSynthesizer.js     # Motor local de análisis de densidad y síntesis anti-saturación
    │   ├── carouselPlanner.js        # Arquitectura narrativa de carruseles (Portada + Desarrollo + Cierre)
    │   ├── copyGenerator.js          # Generador del Kit de Publicación Multicanal (LinkedIn, Correo, WhatsApp/Teams)
    │   ├── promptBuilder.js          # Ensamblador de Prompt Maestro (Infografía Única, Lámina X/N y Guion Completo)
    │   └── fileUtils.js              # Copia síncrona al portapapeles y descarga Blob/Canvas de recursos locales
    ├── ui/
    │   └── renderer.js               # Renderizado seguro del DOM, contadores automáticos y workspace dual
    └── main.js                       # Controlador principal con delegación de eventos
```

---

## Cómo Agregar Nuevos Diseños / Estilos Visuales a Futuro

El contador de estilos en la barra superior y en el catálogo se calcula automáticamente a partir de `STYLES_DATA.length`, por lo que **no necesitas tocar `index.html`**. Solo sigue estos 3 pasos:

1. **Copia la imagen de ejemplo** del nuevo estilo dentro de la carpeta `assets/` (por ejemplo: `assets/30_mi_nuevo_estilo.png` o `.jpg` / `.webp`).
2. **Registra la ruta de la imagen** en `STYLE_REFERENCE_IMAGES` dentro de `js/data/stylesCatalog.js`:
   ```js
   mi_nuevo_estilo_30: 'assets/30_mi_nuevo_estilo.png',
   ```
3. **Agrega el objeto JSON del estilo** al final del arreglo `STYLES_DATA` en `js/data/stylesCatalog.js` respetando la misma estructura (`style_id`, `display_name`, `group`, `category`, `visual_concept`, `color_palette`, `typography`, `layout_and_composition`, `graphic_elements` y `prompt_injection_rules`).
