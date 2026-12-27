import { Config, crearLaboratorio, diferencias, reglas } from './core';

const id = { clientId: 'a', clientSecret: 'b' };
const config: Config = {
  gatewayUrl: 'https://gw',
  projectId: 'p',
  repos: ['o/r'],
  githubApi: 'https://gh',
  identidades: { laboratorio: id, revisor: id, remediador: id },
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

function pasarela(archivo: string, corregido: string, estado = 200) {
  const llamadas: string[] = [];
  const http = (async (url: string, init: RequestInit = {}) => {
    llamadas.push(url);
    if (url.endsWith('/oauth/token'))
      return json({ access_token: 't', expires_in: '1799' });
    if (url.endsWith('/mcp/github')) {
      const { method } = JSON.parse(init.body as string);
      return json({
        result:
          method === 'tools/call'
            ? { content: [{ resource: { text: archivo } }] }
            : {},
      });
    }
    return json(
      { candidates: [{ content: { parts: [{ text: corregido }] } }] },
      estado,
    );
  }) as unknown as typeof fetch;
  return { http, llamadas };
}

describe('laboratorio', () => {
  it('rechaza un modelo no aprobado sin llamar a la pasarela', async () => {
    const g = pasarela('', '');
    await expect(
      crearLaboratorio(config, g.http).chat('otro', 'hola'),
    ).rejects.toThrow('Modelo no aprobado');
    expect(g.llamadas).toHaveLength(0);
  });

  it('propone una corrección sin escribir nada', async () => {
    const g = pasarela('member = "allUsers"\n', 'member = "group:x"\n');
    const r = await crearLaboratorio(config, g.http).proponer(
      'u',
      'o/r',
      'a.tf',
      'gemini-3.8-flash',
    );
    expect(r.id).toBeDefined();
    expect(r.pendientes).toEqual([]);
    expect(g.llamadas.some(u => u.startsWith('https://gh'))).toBe(false);
  });

  it('no deja confirmar la propuesta de otra persona', async () => {
    const lab = crearLaboratorio(config, pasarela('a\n', 'b\n').http);
    const r = await lab.proponer('u', 'o/r', 'a.tf', 'gemini-3.8-flash');
    await expect(lab.abrirPR('otra', r.id!)).rejects.toThrow('no existe');
  });

  it('limita repositorios y tipos de archivo', async () => {
    const lab = crearLaboratorio(config, pasarela('', '').http);
    await expect(
      lab.revisar('x/y', 'a.tf', 'gemini-3.8-flash'),
    ).rejects.toThrow('autorizado');
    await expect(
      lab.revisar('o/r', '.env', 'gemini-3.8-flash'),
    ).rejects.toThrow('Terraform');
  });

  it('explica la cuota agotada', async () => {
    const lab = crearLaboratorio(config, pasarela('', '', 429).http);
    await expect(lab.chat('gemini-3.8-flash', 'hola')).rejects.toThrow('cuota');
  });

  it('aplica las reglas fijas y muestra la diferencia', () => {
    expect(reglas('force_destroy = true')).toHaveLength(1);
    expect(diferencias('a\nb', 'a\nc')).toBe('  a\n- b\n+ c');
  });
});
