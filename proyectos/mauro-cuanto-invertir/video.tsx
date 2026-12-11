// «Cuánto invertir en anuncios sin tener sueldo fijo» · Mauro · guion 2.
// De momento solo el gancho, en dos opciones de estilo para elegir.
import React from "react";
import { Gancho1 } from "./gancho1";
import { Gancho2 } from "./gancho2";

const OPCION: number = 2;
const CLARO = true;

export default function Video() {
  return OPCION === 1 ? <Gancho1 /> : <Gancho2 claro={CLARO} />;
}
