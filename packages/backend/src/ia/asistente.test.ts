import { Config, crearLaboratorio } from './core';
import { leerSkill } from './skills';

const id = { clientId: 'a', clientSecret: 'b' };
const config: Config = {
  gatewayUrl: 'https://gw',
  projectId: 'p',
  repos: ['o/r'],
  githubApi: 'https://gh',
  identidades: { laboratorio: id, revisor: id, remediador: id },
};
const json = (body: unknown) => new Response(JSON.stringify(body));

function pasarela(turnos: any[][], herramienta: (p: any) => any) {
  const enviados: any[] = [];
  const escrituras: string[] = [];
  const http = (async (url: string, init: RequestInit = {}) => {
    if (url.startsWith('https://gh')) {
      escrituras.push(url);
      return json({});
    }
    if (url.endsWith('/oauth/token')) return json({ access_token: 't' });
    const body = JSON.parse(init.body as string);
    if (url.endsWith('/mcp/github')) {
      if (body.method === 'tools/list')
        return json({
          result: {
            tools: [
              { name: 'search_repositories', inputSchema: { type: 'object' } },
              { name: 'delete_repository', inputSchema: { type: 'object' } },
            ],
          },
        });
      return json({
        result: body.method === 'tools/call' ? herramienta(body.params) : {},
      });
    }
    enviados.push(body);
    return json({ candidates: [{ content: { parts: turnos.shift() } }] });
  }) as unknown as typeof fetch;
  return { http, enviados, escrituras };
}

describe('asistente', () => {
  const pregunta = [{ rol: 'usuario', texto: '¿Qué repos tengo?' }];

  it('usa las herramientas permitidas y responde', async () => {
    const g = pasarela(
      [
        [{ functionCall: { name: 'search_repositories', args: {} } }],
        [{ text: 'Tienes r.' }],
      ],
      () => ({ content: [{ text: '[{"name":"r"}]' }] }),
    );
    const r = await crearLaboratorio(config, g.http).conversar(
      'user:default/o',
      'gemini-3.5-flash-lite',
      pregunta,
    );
    expect(r.respuesta).toBe('Tienes r.');
    expect(r.usadas[0].herramienta).toBe('search_repositories');
    const nombres = g.enviados[0].tools[0].functionDeclarations.map(
      (f: any) => f.name,
    );
    expect(nombres).toEqual(['search_repositories', 'proponer_cambio']);
    // Model Armor revisa el último texto del turno.
    const partes = g.enviados[1].contents.at(-1).parts;
    expect(partes.at(-1).text).toContain('search_repositories');
  });

  it('propone sin escribir y protege los pipelines', async () => {
    const pedir = (ruta: string) => [
      {
        functionCall: {
          name: 'proponer_cambio',
          args: { repo: 'o/r', ruta, contenido: 'x', titulo: 't' },
        },
      },
    ];
    const g = pasarela(
      [pedir('.github/workflows/a.yml'), pedir('docs/a.md'), [{ text: 'ok' }]],
      () => ({ isError: true, content: [] }),
    );
    const r = await crearLaboratorio(config, g.http).conversar(
      'u',
      'gemini-3.5-flash-lite',
      pregunta,
    );
    expect(r.propuestas.map(p => p.ruta)).toEqual(['docs/a.md']);
    expect(g.escrituras).toHaveLength(0);
  });
});

describe('skills', () => {
  it('lee la cabecera de una skill', () => {
    const s = leerSkill(
      'x',
      '---\ndescription: d\ntitulo: T\nvalidaciones: sdd\n---\n\n# Cuerpo\n',
    );
    expect(s).toMatchObject({ titulo: 'T', validaciones: 'sdd' });
  });

  it('ejecuta las validaciones y pide el informe', async () => {
    const g = pasarela([[{ text: 'Informe.' }]], ({ arguments: a }) => {
      if (a.path.startsWith('skills/'))
        return {
          content: [
            { resource: { text: '---\nvalidaciones: terraform\n---\nx' } },
          ],
        };
      if (a.path === '/')
        return {
          content: [{ text: '[{"type":"file","name":"m.tf","path":"m.tf"}]' }],
        };
      return { content: [{ resource: { text: 'member = "allUsers"' } }] };
    });
    const r = await crearLaboratorio(config, g.http).ejecutarSkill(
      'revisar-iac',
      'o/r',
      'gemini-3.5-flash-lite',
    );
    expect(r.chequeos).toEqual([
      { nombre: 'Acceso público en IAM', estado: 'falla', detalle: 'm.tf' },
    ]);
    expect(r.informe).toBe('Informe.');
  });
});
