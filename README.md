# Generador de Infos — Prompt Studio Corporativo

Aplicación web modular para ensamblar **Prompts Maestros de infografías** basados en un catálogo curado de **29 estilos visuales**, incorporando siempre la franja corporativa oficial (`assets/img_empresa/picks.jpg`) en la parte **superior** o **inferior**, y conectando con enlaces directos a los principales modelos generativos de IA.

---

## Estructura del Proyecto

```text
app_infos/
├── index.html                      # Punto de entrada HTML5 semántico con favicon dev.png
├── README.md                       # Documentación técnica del proyecto
├── assets/
│   ├── 01_... a 29_...             # 29 imágenes reales de referencia de estilos
│   ├── img_empresa/
│   │   └── picks.jpg               # Franja corporativa fija (TribOil, CONEXPET, CONSHORAMA, Turcónagro)
│   ├── img_logos/                  # Iconos .webp de cada plataforma de IA (gpt, gemini, copilot, claude, grok, ideogram)
│   └── logoDev/
│       └── dev.png                 # Logotipo e icono oficial del proyecto (Software Development)
├── css/
│   └── styles.css                  # Variables CSS, scrollbars y utilidades visuales
└── js/
    ├── config/
    │   └── tailwind.config.js      # Tokens de diseño de Tailwind
    ├── data/
    │   ├── stylesCatalog.js        # Catálogo interno de los 29 estilos visuales
    │   └── aiModels.js             # Modelos de IA con iconos .webp y auto-carga de prompt por URL (?q=)
    ├── state/
    │   └── store.js                # Estado centralizado (estilo activo, filtro y ubicación superior/inferior de picks.jpg)
    ├── services/
    │   ├── promptBuilder.js        # Ensamblador del Prompt Maestro con inyección obligatoria de la franja corporativa
    │   └── fileUtils.js            # Copia segura al portapapeles
    ├── ui/
    │   └── renderer.js             # Renderizado seguro del DOM y previsualización de ubicación del banner
    └── main.js                     # Controlador principal con delegación de eventos
```
