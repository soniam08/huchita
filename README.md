# Huchita

Una demo de presupuesto mensual con varias huchas: apunta ingresos y gastos, reparte una compra en cuotas y comprueba cuánto te queda antes de aportar a tus metas.

Los importes, movimientos y huchas de ejemplo son ficticios. La demo conserva los cambios en memoria mientras está abierta y los reinicia al recargar. No se conecta a un banco ni guarda datos en el navegador.

## Ejecutarla en local

Necesitas Node.js 20.19 o posterior de la serie 20, o Node.js 22.12 o posterior.

```sh
npm ci
npm run dev
```

Para generar y probar el sitio estático:

```sh
npm run build
npm test
npm run preview
```

React y TypeScript estricto. `src/` separa las reglas del presupuesto y los datos de ejemplo de los componentes de formularios, gráficos y huchas. Las pruebas verifican el cálculo al céntimo, las cuotas mensuales y que la demo no lea ni escriba en el almacenamiento local.
