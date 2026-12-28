// Piezas puras que comparten el laboratorio, el asistente y las skills.
export const MODELOS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

export class ErrorIA extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

const REGLAS: [RegExp, string][] = [
  [/0\.0\.0\.0\/0|::\/0/, 'Abierto a todo internet'],
  [/\ballUsers\b|\ballAuthenticatedUsers\b/, 'Acceso público en IAM'],
  [/roles\/(owner|editor)\b/, 'Rol primitivo demasiado amplio'],
  [/force_destroy\s*=\s*true/, 'Permite borrar datos al destruir'],
  [/deletion_protection\s*=\s*false/, 'Sin protección de borrado'],
  [/google_service_account_key/, 'Llave de larga duración'],
];

export function reglas(texto: string): string[] {
  const lineas = texto.split('\n').filter(l => !l.trim().startsWith('#'));
  return REGLAS.flatMap(([patron, nombre]) =>
    lineas.some(l => patron.test(l)) ? [nombre] : [],
  );
}

export function diferencias(antes: string, despues: string): string {
  const a = antes.split('\n');
  const b = despues.split('\n');
  const t = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i][j] =
        a[i] === b[j]
          ? t[i + 1][j + 1] + 1
          : Math.max(t[i + 1][j], t[i][j + 1]);
  const out: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      out.push(`  ${a[i]}`);
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && t[i + 1][j] >= t[i][j + 1])) {
      out.push(`- ${a[i++]}`);
    } else out.push(`+ ${b[j++]}`);
  }
  return out.join('\n');
}
