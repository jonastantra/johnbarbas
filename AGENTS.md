# AGENTS.md — johnbarbas.com

Sitio link-in-bio oficial de John Barbas (enlace principal en TikTok, Instagram y YouTube) que conecta directo con la tienda oficial **Maximus Inc** (`maximus-inc.com.mx`) y con WhatsApp (`55 6938 0408`).

## Reglas que no se rompen
1. **WhatsApp único:** `55 6938 0408` (`https://wa.me/525569380408`). Nunca usar el 56 4198 9504 en enlaces de cliente.
2. **Precios siempre iguales a Shopify (`maximus-inc.com.mx`):** revisa las variantes antes de cambiar. Están en `index.html` (bloque PRECIOS), `productos.html`, `blog-preguntas-de-siempre.html` y `llms.txt`. Prohibido «2x1» y precios vencidos.
3. **Cero enlaces a `/collections/`:** todos los botones de compra a Shopify van directo a la ficha del producto `https://maximus-inc.com.mx/products/1-balsamo-de-minoxidil-al-20-4-oz-crecimiento-de-barba-y-bigote-extra-fuerte-cierra-huecos` (con `?variant=...` y parámetros UTM `utm_source=johnbarbas`).
4. **Hosting:** GitHub Pages desde la rama `main` del repo `jonastantra/johnbarbas`.
5. **Portada y `/guia`:** usan `embudo.css` y `embudo.js` (rediseño del 22-dic-2026). El agente diario solo cambia el bloque entre `JB-ULTIMOS-VIDEOS:INICIO` y `FIN`, y los precios.
6. **Formulario del libro:** manda a `https://libro.johnbarbas.com/registro` (VPS, servicio `maximus-libro`, código en `Proyectos/Apps/libro-gratis-johnbarbas`). Ya no se usan Vercel ni Supabase.
7. **Diseño:** todas las páginas usan `embudo.css` (encabezado `.barra`, título `.titulo`, franja `.invita`). Para una nueva entrada del blog copia `blog-mi-historia.html`. Dermaroller fuera mientras esté agotado.
   **Tablero de John:** `https://libro.johnbarbas.com/panel` (misma contraseña del Centro de Mando). Toda página nueva lleva `<script src="embudo.js?v=2" defer></script>`.
8. No inventar cifras (clientes, estrellas, tiempos de respuesta) ni prometer un grupo de WhatsApp: no existe.
