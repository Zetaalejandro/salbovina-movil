# SALBOVINA: interfaz operativa

Modo Operate: conductor en celular personal y oficina en computador. Refinamiento del sistema existente; no una landing comercial. Identidad roja, negra y blanca; logos originales disponibles, navegación inferior, controles de al menos 44 px y formularios con persistencia offline.

## Aplicación de skills
- design-taste-frontend: jerarquía, bordes alineados, identidad existente y verificación renderizada. Se omiten secciones comerciales de una pantalla, fotografías de stock y efectos WebGL: contradicen la prioridad móvil operativa y la conservación de módulos solicitadas.
- emil-design-eng: respuesta táctil discreta, propiedades de transición explícitas, hover limitado a puntero preciso y respeto a movimiento reducido.
- impeccable: contexto cargado sobre App.tsx; refinamiento autorizado del sistema existente. Contraste secundario mejorado, controles y evidencia revisados; sin afirmar certificación WCAG.
- grill-me: disponible; no se activó entrevista porque no apareció una decisión funcional crítica sin resolver.

| Before | After | Why |
|---|---|---|
| Referencia a logo ausente | Símbolo corporativo existente | Evitar una imagen rota sin revertir la eliminación del archivo |
| Texto auxiliar muy claro | Color secundario #655b60 | Facilitar lectura en móviles |
| Respuesta de presión inconsistente | Escala .98, 140 ms y curva ease-out | Confirmar el toque sin demorar navegación |
| Hover móvil con desplazamiento | Movimiento de hover solo con puntero | Evitar estados pegados al tocar |
| Valores con anchos variables | Numerales tabulares | Comparar kilometrajes y costos |

## Límites
Capturas y recorridos Playwright comprueban Edge móvil emulado; no equivalen a Safari físico. El gate de Taste para páginas comerciales se documenta por separado y no constituye aprobación de accesibilidad. Validación empresarial y legal: SECURITY_LEGAL.md.

Verificación 10/11/2026: GATE: ERROR — Chrome del comprobador no inició; copia y geometría no evaluadas por ese script. No se reintentó ni se omitieron hallazgos para obtener aprobación. Detector estático Impeccable de advanced.css: se corrigió el borde lateral grueso señalado. Playwright sí ejecutó cuatro flujos demo y la prueba HTTPS/PWA pública en 320, 390, 768 y 1440 px. Auditoría completa WCAG y Safari físico pendientes.
