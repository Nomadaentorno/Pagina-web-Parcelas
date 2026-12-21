const fs = require('node:fs');
const path = require('node:path');

// Keep the preview and the domain homepage in sync without duplicating assets.
const preview = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const metadata = `  <meta name="robots" content="index, follow">
  <meta name="description" content="Parcelas en venta en el sur de Chile. Revisa proyectos, precios, financiamiento y masterplans con Diego Arce, asesor comercial Soy Nativo.">
  <link rel="canonical" href="https://diegoarceparcelas.cl/">
  <meta name="theme-color" content="#23513c">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Diego Arce Parcelas | Parcelas en venta en Chile">
  <meta property="og:description" content="Conoce los proyectos de Soy Nativo y agenda una visita con Diego Arce.">
  <meta property="og:url" content="https://diegoarceparcelas.cl/">
  <meta property="og:site_name" content="Diego Arce Parcelas">
  <meta property="og:image" content="https://diegoarceparcelas.cl/propuesta/imagenes/cumbres-de-yumbel-2.webp">
  <meta name="twitter:card" content="summary_large_image">`;
const homepage = preview
  .replace('  <meta name="robots" content="noindex, nofollow">', metadata)
  .replace('<title>Diego Arce | Propiedades Soy Nativo</title>', '<title>Diego Arce Parcelas | Parcelas en venta en Chile</title>')
  .replace(/(href|src)="(estilos\.css|diseno\.css|proyectos\.js|planos-data\.js|catalogo\.js|imagenes\/[^"\s]+)"/g, '$1="propuesta/$2"')
  .replace(/src="\.\.\/imagenes\//g, 'src="imagenes/');
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), homepage);
