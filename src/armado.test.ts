import { describe, expect, it } from "vitest";
import { SERVICIO } from "@/cubo/articulos";
import { sugerir, type Uso } from "@/cubo/datos/compat";
import { producto } from "@/cubo/datos/productos";
import { choca, equipoDe, frente, repasar } from "./armado";
import { MONTOS } from "./textos";

const L = (...ids: string[]): { id: string; n: number }[] => ids.map((id) => ({ id, n: 1 }));
describe("repasar lo que se lleva", () => {
  it("no opina de piezas sueltas ni del armado", () => {
    expect(repasar([])).toBeNull();
    expect(repasar(L("ryzen-5", SERVICIO))).toBeNull();
    expect(repasar(L("ram-d4-16", "ram-d4-32"))).toBeNull();
  });
  it("dice qué no encaja y qué falta", () => {
    const r = repasar(L("ryzen-5", "placa-b760m"))!;
    expect(r.malos.map((c) => c.regla)).toEqual(["zocalo"]);
    expect(r.completa).toBe(false);
    expect(repasar(L("ryzen-5", "placa-b650m"))!.faltan).toEqual(["ram", "frio", "disco", "fuente", "gabinete"]);
  });
  it("frente a lo que se lleva, cada pieza encaja o dice por qué no", () => {
    const E = equipoDe(L("placa-b760m"));
    expect(choca(producto("ryzen-5"), E)).toBe("zócalo distinto");
    expect(choca(producto("intel-3"), E)).toBeNull();
    expect(choca(producto("intel-3"), [])).toBeNull();
    expect(frente(producto("ryzen-5"), E)?.nivel).toBe("error");
    expect(frente(producto("ram-d4-16"), E)?.nivel).toBe("bien");
    expect(frente(producto("placa-x670"), E)).toBeNull(); // sería otra placa: la reemplaza
  });
});
describe("ayudar a elegir", () => {
  it("cada monto que se ofrece alcanza para una computadora completa, en cualquier uso", () => {
    for (const uso of ["estudio", "juegos", "crear"] as Uso[])
      for (const m of MONTOS) {
        const S = sugerir(uso, m);
        expect(S, `${uso} con ${m}`).not.toBeNull();
        const r = repasar(S!.map((p) => ({ id: p.id, n: 1 })))!;
        expect([r.completa, r.avisos.length]).toEqual([true, 0]);
      }
  });
});
