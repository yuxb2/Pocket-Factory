/* ======================================================================
   SITE OBJECTS — drawings that only this demo needs (fictional e-bike factory).
   Same API as the engine catalogue: defType("name", { label, cat, w, d, h, p, draw }).
   ====================================================================== */
/* wheel drawn in the vertical x–y plane with small boxes (the engine has no tilted primitive) */
function bikeWheel(cx, cy, r, z, p) {
  const N = 20;
  for (let k = 0; k < N; k++) { const a = k / N * 2 * Math.PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); box(x - 0.045, x + 0.045, y - 0.045, y + 0.045, z - 0.025, z + 0.025, "#1d2733", 3, p); }
  box(cx - 0.04, cx + 0.04, cy - 0.04, cy + 0.04, z - 0.04, z + 0.04, "#9aa5b1", 3, p);
}
defType("bici", { label: L3("Bicicleta eléctrica", "Vélo électrique", "E-bike"), cat: "Productos", w: 1.8, d: 0.6, h: 1.1,
  p: { col: "#e8742a", soporte: true },
  solids(o) { return [[0.05, o.w - 0.05, 0, o.h, o.d / 2 - 0.12, o.d / 2 + 0.12]]; },
  draw(o, p) {
    const z = o.d / 2, c = o.p.col, r = 0.33, y0 = o.p.soporte ? 0.12 : 0, yw = y0 + r + 0.045, xa = 0.4, xb = o.w - 0.4;
    bikeWheel(xa, yw, r, z, p); bikeWheel(xb, yw, r, z, p);
    const T = (x0, x1, ya, yb) => box(x0, x1, ya, yb, z - 0.03, z + 0.03, c, 3, p);
    const yt = yw + 0.5, xs = xa + 0.28, xh = xb - 0.16, xc = (xa + xb) / 2 - 0.05;
    T(xs, xh, yt - 0.03, yt + 0.03);                                   // top tube
    T(xs - 0.03, xs + 0.03, yw, yt + 0.16);                            // seat tube
    T(xh - 0.03, xh + 0.03, yw + 0.3, yt + 0.2);                       // head tube
    for (let k = 0; k < 6; k++) { const f = k / 6, x = xh - 0.03 - f * (xh - xc), y = yt - 0.06 - f * (yt - yw - 0.06); box(x - 0.09, x + 0.03, y - 0.09, y + 0.03, z - 0.045, z + 0.045, k > 0 && k < 5 ? "#1d2733" : c, 3, p); }   // down tube + battery
    for (let k = 0; k < 4; k++) { const f = k / 4, x = xh + f * (xb - xh), y = yw + 0.3 - f * 0.3; box(x - 0.025, x + 0.06, y - 0.08, y + 0.02, z - 0.02, z + 0.02, "#5b6470", 3, p); }                  // fork
    T(xa, xc, yw - 0.02, yw + 0.02);                                   // chain stay
    box(xc - 0.07, xc + 0.07, yw - 0.07, yw + 0.07, z - 0.06, z + 0.06, "#3d4652", 3, p);                    // motor
    box(xs - 0.14, xs + 0.12, yt + 0.16, yt + 0.2, z - 0.07, z + 0.07, "#1d2733", 3, p);                    // saddle
    box(xh - 0.03, xh + 0.03, yt + 0.2, yt + 0.24, z - 0.3, z + 0.3, "#1d2733", 3, p);                      // handlebar
    if (o.p.soporte) { box(xc - 0.3, xc + 0.3, 0, 0.04, z - 0.25, z + 0.25, "#5b6470", 3, p); box(xc - 0.03, xc + 0.03, 0.04, yw - 0.07, z - 0.03, z + 0.03, "#5b6470", 3, p); }
  } });
/* pallet of bike cartons standing on their long edge; works in both orientations (the stacker swaps w and d) */
defType("paleBicis", { label: L3("Palé de bicicletas embaladas", "Palette de vélos emballés", "Pallet of boxed e-bikes"), cat: "Productos", w: 1.8, d: 1.0, h: 1.2, carga: true,
  p: { n: 4, film: false, t: "" },
  draw(o, p) {
    pallet(0, o.w, 0, o.d, p);
    const alongX = o.w >= o.d, S = alongX ? o.d : o.w, n = Math.max(0, Math.min(4, Math.round(+o.p.n))), th = (S - 0.08) / 4;
    for (let k = 0; k < n; k++) {
      const a = 0.04 + k * th + 0.006, b = 0.04 + (k + 1) * th - 0.006, col = k % 2 ? "#c79a62" : "#d2a770";
      if (alongX) box(0.03, o.w - 0.03, 0.15, o.h, a, b, col, 3, p); else box(a, b, 0.15, o.h, 0.03, o.d - 0.03, col, 3, p);
    }
    if (o.p.film && n) glass(0.005, o.w - 0.005, 0.1, o.h + 0.01, 0.005, o.d - 0.005, (SCENE.meta && SCENE.meta.colFilm) || "#dfeef7");
    if (n) sideLabels(o.p.t || ("E-BIKE × " + n), 0.03, o.w - 0.03, 0.04, 0.04 + n * th, o.h * 0.6, 0.11, ST_OBJ);
  } });
/* upright rolls (bubble wrap, kraft paper, film) standing on a pallet */
defType("paleRollos", { label: L3("Palé de rollos", "Palette de rouleaux", "Pallet of rolls"), cat: "Almacenaje", w: 1.2, d: 0.8, h: 1.35, carga: true,
  p: { col: "#dfeaf2", n: 6, t: "" },
  draw(o, p) {
    pallet(0, o.w, 0, o.d, p);
    const L = Math.max(o.w, o.d), S = Math.min(o.w, o.d), cols = 3, rows = 2, r = Math.min(L / cols, S / rows) / 2 - 0.02, n = Math.max(0, Math.min(6, Math.round(+o.p.n)));
    for (let k = 0; k < n; k++) {
      const a = (k % cols + 0.5) * L / cols, b = (((k / cols) | 0) + 0.5) * S / rows, x = o.w >= o.d ? a : b, z = o.w >= o.d ? b : a;
      cyl(x, z, r, 0.15, o.h, o.p.col, 3, p); cyl(x, z, 0.04, o.h, o.h + 0.01, "#8a6b45", 3, p);
    }
    if (o.p.t) sideLabels(o.p.t, 0, o.w, 0, o.d, 0.75, 0.09, ST_OBJ);
  } });
/* one roll on a floor stand, next to a packing station */
defType("rollo", { label: L3("Rollo en soporte", "Rouleau sur support", "Roll on a stand"), cat: "Puestos", w: 0.5, d: 0.5, h: 1.3,
  p: { col: "#dfeaf2", etiqueta: "" },
  draw(o, p) {
    const cx = o.w / 2, cz = o.d / 2, r = Math.min(o.w, o.d) / 2 - 0.03;
    box(cx - r, cx + r, 0, 0.04, cz - r, cz + r, "#5b6470", 3, p); cyl(cx, cz, 0.03, 0.04, o.h, "#5b6470", 3, p);
    cyl(cx, cz, r, 0.12, o.h - 0.08, o.p.col, 3, p);
    if (o.p.etiqueta) sideLabels(o.p.etiqueta, cx - r, cx + r, cz - r, cz + r, o.h * 0.5, 0.06, ST_OBJ);
  } });
/* stack of empty pallets */
defType("pilaPalets", { label: L3("Pila de palés vacíos", "Pile de palettes vides", "Stack of empty pallets"), cat: "Almacenaje", w: 1.2, d: 0.8, h: 1.2, carga: true,
  p: { etiqueta: "" },
  draw(o, p) {
    const n = Math.max(1, Math.round(o.h / 0.15)), rnd = hrand(o.name);
    for (let k = 0; k < n; k++) {
      const y = k * 0.15, e = (rnd() - 0.5) * 0.04, col = WOODS[(rnd() * 4) | 0];
      box(e, o.w + e, y + 0.11, y + 0.145, 0, o.d, col, 3, p);
      [0, o.w / 2 - 0.05, o.w - 0.1].forEach(x => box(x + e, x + 0.1 + e, y, y + 0.11, 0, o.d, "#a87d50", 3, p));
    }
    if (o.p.etiqueta) sideLabels(o.p.etiqueta, 0, o.w, 0, o.d, o.h * 0.5, 0.07, ST_OBJ);
  } });
