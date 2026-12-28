import {
  coreServices,
  createBackendPlugin,
} from '@backstage/backend-plugin-api';
import express, { Request, Response } from 'express';
import { Config, crearLaboratorio, ErrorIA, MODELOS } from './core';

export default createBackendPlugin({
  pluginId: 'ia',
  register(env) {
    env.registerInit({
      deps: {
        http: coreServices.httpRouter,
        httpAuth: coreServices.httpAuth,
        config: coreServices.rootConfig,
        logger: coreServices.logger,
      },
      async init({ http, httpAuth, config, logger }) {
        const texto = (k: string) => config.getOptionalString(`ia.${k}`);
        const identidad = (n: string) => ({
          clientId: texto(`identidades.${n}.clientId`) ?? '',
          clientSecret: texto(`identidades.${n}.clientSecret`) ?? '',
        });
        const ajustes: Config = {
          gatewayUrl: texto('gatewayUrl') ?? '',
          projectId: texto('projectId') ?? '',
          repos: config.getOptionalStringArray('ia.repos') ?? [],
          githubToken: texto('githubToken'),
          githubApi: texto('githubApi') ?? 'https://api.github.com',
          identidades: {
            laboratorio: identidad('laboratorio'),
            revisor: identidad('revisor'),
            remediador: identidad('remediador'),
          },
        };
        const listo = Boolean(
          ajustes.gatewayUrl &&
            ajustes.projectId &&
            Object.values(ajustes.identidades).every(
              i => i.clientId && i.clientSecret,
            ),
        );
        const lab = crearLaboratorio(ajustes);

        const router = express.Router();
        router.use(express.json({ limit: '64kb' }));
        const ruta =
          (hacer: (req: Request, usuario: string) => Promise<unknown>) =>
          async (req: Request, res: Response) => {
            try {
              const credenciales = await httpAuth.credentials(req, {
                allow: ['user'],
              });
              if (!listo)
                throw new ErrorIA(
                  'La pasarela no está configurada en este ambiente.',
                  503,
                );
              res.json(await hacer(req, credenciales.principal.userEntityRef));
            } catch (e: any) {
              const status = e instanceof ErrorIA ? e.status : 500;
              if (status === 500) logger.error(`Laboratorio: ${e.message}`);
              res.status(e.name === 'NotAllowedError' ? 403 : status).json({
                error:
                  e instanceof ErrorIA ? e.message : 'No se pudo completar.',
              });
            }
          };
        const s = (v: unknown) => (typeof v === 'string' ? v : '');

        router.get(
          '/catalogo',
          ruta(async () => ({ modelos: MODELOS, repos: lab.repos })),
        );
        router.get(
          '/mcp',
          ruta(async () => ({ herramientas: await lab.herramientas() })),
        );
        router.post(
          '/chat',
          ruta(async ({ body }) => lab.chat(s(body.modelo), s(body.mensaje))),
        );
        router.post(
          '/asistente',
          ruta(async ({ body }, usuario) =>
            lab.conversar(usuario, s(body.modelo), body.mensajes),
          ),
        );
        router.get(
          '/skills',
          ruta(async () => ({ skills: await lab.listarSkills() })),
        );
        router.post(
          '/skills/ejecutar',
          ruta(async ({ body }) =>
            lab.ejecutarSkill(s(body.skill), s(body.repo), s(body.modelo)),
          ),
        );
        router.post(
          '/revisar',
          ruta(async ({ body }) =>
            lab.revisar(s(body.repo), s(body.ruta), s(body.modelo)),
          ),
        );
        router.post(
          '/remediar',
          ruta(async ({ body }, usuario) =>
            lab.proponer(usuario, s(body.repo), s(body.ruta), s(body.modelo)),
          ),
        );
        router.post(
          '/remediar/confirmar',
          ruta(async ({ body }, usuario) => lab.abrirPR(usuario, s(body.id))),
        );
        http.use(router);
      },
    });
  },
});
