# Dips de Doña Conchy

Menú estático para elegir sabores y presentaciones, revisar cantidades y preparar
un mensaje de WhatsApp. El sitio no envía el mensaje: el cliente lo revisa y envía
desde WhatsApp. No hay cuentas, pagos ni almacenamiento remoto. Solo se conserva
el carrito en el navegador; el comentario opcional no se guarda.

- Catálogo, precios y número de pedidos: `dist/menu.js`.
- Fotos reales optimizadas para web: `dist/fotos/`.
- Vista local: `python3 -m http.server 8080 --directory dist`.
- Pruebas: `node --test test/*.test.cjs`.

Los importes son subtotales de producto. La disponibilidad y cómo recibir el
pedido se confirman por chat. No se muestran sabores en desarrollo.
