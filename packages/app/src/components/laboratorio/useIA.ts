import {
  discoveryApiRef,
  fetchApiRef,
  useApi,
} from '@backstage/core-plugin-api';
import { useCallback } from 'react';

export function useIA() {
  const discovery = useApi(discoveryApiRef);
  const { fetch } = useApi(fetchApiRef);
  return useCallback(
    async (ruta: string, body?: unknown) => {
      const base = await discovery.getBaseUrl('ia');
      const r = await fetch(`${base}${ruta}`, {
        method: body ? 'POST' : 'GET',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const datos = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(datos.error ?? 'No se pudo completar.');
      return datos;
    },
    [discovery, fetch],
  );
}
