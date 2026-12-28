import type { Config } from './core';

export type Rpc = (method: string, params: unknown) => Promise<any>;
export type Quien = keyof Config['identidades'];
export type Contexto = {
  config: Config;
  mcp: (quien: Quien) => Promise<Rpc>;
  llamar: (
    quien: Quien,
    modelo: string,
    cuerpo: unknown,
  ) => Promise<{ contenido: any; partes: any[]; tokens: number }>;
  generar: (
    quien: Quien,
    modelo: string,
    texto: string,
    instruccion?: string,
  ) => Promise<{ respuesta: string; tokens: number }>;
  guardarPropuesta: (p: {
    usuario: string;
    repo: string;
    ruta: string;
    antes: string | null;
    despues: string;
    titulo?: string;
  }) => string;
};
