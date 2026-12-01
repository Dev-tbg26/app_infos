# Generador de Infos — Prompt Studio Corporativo

Aplicación web modular para ensamblar **Prompts Maestros de infografías** basados en un catálogo curado de **29 estilos visuales**, con motor local **anti-saturación de texto**, crédito de **autoría**, integración camaleónica de la franja corporativa oficial (`assets/img_empresa/picks.jpg`) y enlaces directos a tus sesiones activas de IA.

---

## Estructura del Proyecto

```text
app_infos/
├── index.html                        # Punto de entrada HTML5 semántico con favicon dev.png
├── README.md                         # Documentación técnica del proyecto
├── assets/
│   ├── 01_... a 29_...               # 29 imágenes reales de referencia de estilos
│   ├── img_empresa/
│   │   └── picks.jpg                 # Franja corporativa fija (TribOil, CONEXPET, CONSHORAMA, Turcónagro)
│   ├── img_logos/                    # Iconos .webp de plataformas de IA (gpt, gemini, copilot, claude, grok, ideogram)
│   └── logoDev/
│       └── dev.png                   # Logotipo e icono oficial del proyecto (Software Development)
├── css/
│   └── styles.css                    # Variables CSS, scrollbars y utilidades visuales
└── js/
    ├── config/
    │   └── tailwind.config.js        # Tokens de diseño de Tailwind
    ├── data/
    │   ├── stylesCatalog.js          # Catálogo interno de los 29 estilos visuales
    │   └── aiModels.js               # Modelos de IA con iconos .webp y enlaces nativos limpios
    ├── state/
    │   └── store.js                  # Estado centralizado (estilo activo, filtro y posición superior/inferior de picks.jpg)
    ├── services/
    │   ├── contentSynthesizer.js     # Motor local de análisis de densidad y síntesis anti-saturación
    │   ├── promptBuilder.js          # Ensamblador del Prompt Maestro (adaptación camaleónica de picks.jpg, autoría y reglas negativas)
    │   └── fileUtils.js              # Copia síncrona al portapapeles y descarga Blob de recursos locales
    ├── ui/
    │   └── renderer.js               # Renderizado seguro del DOM y previsualización de ubicación del banner
    └── main.js                       # Controlador principal con delegación de eventos
```
