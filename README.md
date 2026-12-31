# Al Cubo, la app

Una tienda de computadoras por piezas en el celular, desde los dos lados del mostrador. Quien compra arma su PC y la app le dice si las piezas encajan; quien atiende cobra con la cámara. Es la compañera de la [tienda 3D Al Cubo](https://jeremysanchezdev.github.io/tiendas-3d/al-cubo/) y usa su misma base de datos.

**[Descargar el APK para Android](https://github.com/JeremySanchezDev/al-cubo-app/releases/latest/download/al-cubo.apk)**

<p>
  <img src="docs/31-roles.png" width="16%" alt="Al abrirla: vengo a comprar o atiendo la tienda" />
  <img src="docs/40-no-encaja.png" width="16%" alt="Cliente: el catálogo avisa qué procesadores no van con la placa elegida" />
  <img src="docs/47-armar.png" width="16%" alt="Cliente: una PC completa según el uso y el presupuesto" />
  <img src="docs/48-completa.png" width="16%" alt="Cliente: computadora completa, todo encaja, y quién la arma" />
  <img src="docs/02-escanear.png" width="16%" alt="Vendedor: la cámara lee el código de un procesador" />
  <img src="docs/10-ventas.png" width="16%" alt="Vendedor: lo cobrado cada día" />
</p>

Es un proyecto de práctica: los pagos son simulados y las notas de venta no tienen valor comercial.

## Como cliente

- **Elegir sin equivocarse.** Con lo que ya se lleva, cada pieza dice si encaja o por qué no: zócalo, tipo de memoria, largo de la tarjeta, vatios de la fuente. También se puede ver solo lo que encaja.
- **Que la arme la app.** Se dice para qué es y cuánto gastar, y sale una computadora completa.
- **Pedir.** Para recoger o con envío. Si la computadora está completa, la tienda puede entregarla armada y probada.
- **Recoger.** Cada pedido tiene su código QR y dice en qué va: recibido, listo o entregado.

## Como vendedor

- **Cobrar.** Con la cámara o buscando por nombre. Si las piezas de la cuenta no encajan entre sí, avisa antes de cobrar. Efectivo con el vuelto calculado, Yape, Plin, tarjeta o transferencia.
- **Pedidos.** Lo que piden desde la app o la tienda 3D llega aquí: se prepara y se entrega leyendo el código del cliente.
- **Piezas.** Ficha técnica, existencias y lo que hay que reponer.
- **Ventas.** Lo cobrado por día, lo que más sale y cómo pagan.

## Cómo se une a la tienda 3D

Sola, la app es una tienda de práctica completa: se puede pedir como cliente y cambiar de lado para entregarlo. Para unirla, en el [sistema de ventas](https://jeremysanchezdev.github.io/tiendas-3d/al-cubo/ventas/) de la PC se abre «Usar en otro equipo», que muestra dos códigos:

| Código            | Quién lo escanea | Qué permite                                                    |
| ----------------- | ---------------- | -------------------------------------------------------------- |
| Para quien vende  | el vendedor      | la misma caja en los dos equipos: ventas, existencias, pedidos |
| Para tus clientes | el cliente       | ver lo que queda y pedir; ni ve las ventas ni abre la caja     |

Al entregar, quien vende lee el código del cliente y marca cada pieza antes de dársela.

Con la tienda 3D abierta, el pedido del cliente llega ahí: quien atiende lo prepara, se camina hasta el mostrador y se recoge.

Como vendedor funciona sin internet: lo vendido se guarda y se envía al volver la conexión. Para pedir en la tienda de otra persona sí hace falta. El nombre, la dirección y las notas no salen del celular.

## Con qué está hecha

Expo SDK 58, React Native, TypeScript y Expo Router. La cámara es `expo-camera`, el guardado `expo-sqlite` y el servicio, un Worker de Cloudflare con una base D1.

Las reglas de venta (precios, existencias, vuelto, qué pasa si dos cajas venden la última unidad) y las de compatibilidad no se reescribieron: son las mismas de la web. `npm run traer` las copia desde [tiendas-3d](https://github.com/JeremySanchezDev/tiendas-3d) a `src/motor` y `src/cubo`, y cada cambio comprueba que sigan iguales. Esos archivos no se editan aquí.

```text
src/app         las rutas
src/screens     lo que muestra cada una
src/components  las piezas comunes
src/theme       colores, letra y medidas
src/motor       reglas de venta, traídas de la web
src/cubo        catálogo, compatibilidad y fotos, traídos de la web
guiones         traer lo de la web, dibujar los iconos y probar en Android
```

## Probarla

```bash
npm install
npx expo start
```

| Orden             | Qué hace                                               |
| ----------------- | ------------------------------------------------------ |
| `npm run pruebas` | las pruebas                                            |
| `npm run tipos`   | revisa los tipos                                       |
| `npm run web`     | la abre en el navegador; ahí guarda solo en ese equipo |
| `npm run traer`   | actualiza las reglas y el catálogo desde la web        |

Con cada cambio, GitHub Actions compila la app, enciende un celular Android virtual, le cuelga una etiqueta QR frente a la cámara y hace una venta completa ([`venta.yaml`](.maestro/venta.yaml)) y arma, pide y entrega una PC ([`cliente.yaml`](.maestro/cliente.yaml)). Una etiqueta `v*` publica el APK.

El APK va firmado con la clave de desarrollo de Expo: sirve para instalarlo a mano, no para Google Play. Para iPhone, el mismo código se compila con una cuenta de desarrollo de Apple; ahí todavía no se ha probado.

## Licencias

Letra [Archivo](https://fonts.google.com/specimen/Archivo), de Omnibus-Type, con licencia [OFL](assets/fonts/LICENCIA-OFL.txt).
