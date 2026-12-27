import { useEffect, useState } from 'react';
import {
  Content,
  Header,
  InfoCard,
  Page,
  Progress,
} from '@backstage/core-components';
import {
  discoveryApiRef,
  fetchApiRef,
  useApi,
} from '@backstage/core-plugin-api';
import {
  Box,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@material-ui/core';
import Alert from '@material-ui/lab/Alert';

const EJEMPLO = 'ejemplos/bucket-inseguro.tf.ejemplo';

type Resultado = {
  id?: string;
  pasos: { titulo: string; detalle: string }[];
  hallazgos: string[];
  analisis?: string;
  diferencia?: string;
};

function useIA() {
  const discovery = useApi(discoveryApiRef);
  const { fetch } = useApi(fetchApiRef);
  return async (ruta: string, body?: unknown) => {
    const base = await discovery.getBaseUrl('ia');
    const r = await fetch(`${base}${ruta}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const datos = await r.json();
    if (!r.ok) throw new Error(datos.error ?? 'No se pudo completar.');
    return datos;
  };
}

const color = (l: string) => {
  if (l.startsWith('+')) return 'rgba(46,160,67,.25)';
  if (l.startsWith('-')) return 'rgba(248,81,73,.25)';
  return 'transparent';
};

export const LaboratorioPage = () => {
  const ia = useIA();
  const [tab, setTab] = useState(0);
  const [modelos, setModelos] = useState<string[]>([]);
  const [repos, setRepos] = useState<string[]>([]);
  const [modelo, setModelo] = useState('');
  const [repo, setRepo] = useState('');
  const [ruta, setRuta] = useState(EJEMPLO);
  const [mensaje, setMensaje] = useState('');
  const [chat, setChat] = useState<{ respuesta: string; tokens: number }>();
  const [tools, setTools] = useState<
    { nombre: string; descripcion: string }[]
  >([]);
  const [resultado, setResultado] = useState<Resultado>();
  const [pr, setPr] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const hacer = async (accion: () => Promise<void>) => {
    setError('');
    setOcupado(true);
    try {
      await accion();
    } catch (e: any) {
      setError(e.message);
    }
    setOcupado(false);
  };

  useEffect(() => {
    hacer(async () => {
      const c = await ia('/catalogo');
      setModelos(c.modelos);
      setRepos(c.repos);
      setModelo(c.modelos[0] ?? '');
      setRepo(c.repos[0] ?? '');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegir = (
    etiqueta: string,
    valor: string,
    cambiar: (v: string) => void,
    opciones: string[],
  ) => (
    <TextField
      select
      fullWidth
      margin="normal"
      variant="outlined"
      label={etiqueta}
      value={valor}
      onChange={e => cambiar(e.target.value)}
    >
      {opciones.map(o => (
        <MenuItem key={o} value={o}>
          {o}
        </MenuItem>
      ))}
    </TextField>
  );

  const agente = (quien: 'revisar' | 'remediar') =>
    hacer(async () => {
      setResultado(undefined);
      setPr('');
      setResultado(await ia(`/${quien}`, { repo, ruta, modelo }));
    });

  return (
    <Page themeId="tool">
      <Header
        title="Laboratorio de IA"
        subtitle="Modelos, herramientas y agentes. Todo pasa por Apigee."
      />
      <Content>
        <Tabs
          value={tab}
          onChange={(_, v) => {
            setTab(v);
            setError('');
            if (v === 2 && !tools.length)
              hacer(async () => setTools((await ia('/mcp')).herramientas));
          }}
          aria-label="Secciones del laboratorio"
        >
          <Tab label="Modelos" />
          <Tab label="Agentes" />
          <Tab label="MCP de GitHub" />
        </Tabs>
        <Box mt={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {ocupado && <Progress />}
          {tab === 0 && (
            <InfoCard title="Conversar con un modelo">
              {elegir('Modelo Gemini', modelo, setModelo, modelos)}
              <TextField
                fullWidth
                multiline
                minRows={3}
                margin="normal"
                variant="outlined"
                label="Mensaje (sin datos reales)"
                value={mensaje}
                onChange={e => setMensaje(e.target.value)}
              />
              <Button
                variant="contained"
                color="primary"
                disabled={ocupado || !mensaje.trim()}
                onClick={() =>
                  hacer(async () => {
                    setChat(undefined);
                    setChat(await ia('/chat', { modelo, mensaje }));
                  })
                }
              >
                Enviar
              </Button>
              {chat && (
                <Box mt={2}>
                  <Typography style={{ whiteSpace: 'pre-wrap' }}>
                    {chat.respuesta}
                  </Typography>
                  <Typography variant="caption">
                    {chat.tokens} tokens descontados de la cuota
                  </Typography>
                </Box>
              )}
            </InfoCard>
          )}
          {tab === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={5}>
                <InfoCard title="Sobre qué archivo trabaja">
                  {elegir('Repositorio', repo, setRepo, repos)}
                  <TextField
                    fullWidth
                    margin="normal"
                    variant="outlined"
                    label="Archivo de Terraform"
                    value={ruta}
                    onChange={e => setRuta(e.target.value)}
                  />
                  {elegir('Modelo Gemini', modelo, setModelo, modelos)}
                  <Box display="flex" flexWrap="wrap" style={{ gap: 8 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      disabled={ocupado}
                      onClick={() => agente('remediar')}
                    >
                      Corregir con el remediador
                    </Button>
                    <Button
                      variant="outlined"
                      disabled={ocupado}
                      onClick={() => agente('revisar')}
                    >
                      Solo revisar
                    </Button>
                  </Box>
                </InfoCard>
              </Grid>
              <Grid item xs={12} md={7}>
                <InfoCard title="Qué hizo el agente">
                  {!resultado && (
                    <Typography>
                      Elige un archivo y un agente. El remediador propone la
                      corrección y abre el pull request cuando tú confirmas.
                    </Typography>
                  )}
                  {resultado && (
                    <>
                      <List dense>
                        {resultado.pasos.map((p, i) => (
                          <ListItem key={p.titulo}>
                            <ListItemText
                              primary={`${i + 1}. ${p.titulo}`}
                              secondary={p.detalle}
                            />
                          </ListItem>
                        ))}
                      </List>
                      {resultado.hallazgos.map(h => (
                        <Box mb={1} key={h}>
                          <Alert severity="warning">{h}</Alert>
                        </Box>
                      ))}
                      {resultado.analisis && (
                        <Typography style={{ whiteSpace: 'pre-wrap' }}>
                          {resultado.analisis}
                        </Typography>
                      )}
                      {resultado.diferencia && (
                        <Box
                          component="pre"
                          style={{ overflow: 'auto', fontSize: 13 }}
                        >
                          {resultado.diferencia.split('\n').map((l, i) => (
                            <div key={i} style={{ background: color(l) }}>
                              {l}
                            </div>
                          ))}
                        </Box>
                      )}
                      {resultado.id && !pr && (
                        <Button
                          variant="contained"
                          color="secondary"
                          disabled={ocupado}
                          onClick={() =>
                            hacer(async () =>
                              setPr(
                                (
                                  await ia('/remediar/confirmar', {
                                    id: resultado.id,
                                  })
                                ).url,
                              ),
                            )
                          }
                        >
                          Abrir pull request con esta corrección
                        </Button>
                      )}
                      {pr && (
                        <Alert severity="success">
                          Pull request abierto:{' '}
                          <a href={pr} target="_blank" rel="noreferrer">
                            {pr}
                          </a>
                        </Alert>
                      )}
                    </>
                  )}
                </InfoCard>
              </Grid>
            </Grid>
          )}
          {tab === 2 && (
            <InfoCard title="Herramientas disponibles, solo lectura">
              <List dense>
                {tools.map(t => (
                  <ListItem key={t.nombre}>
                    <ListItemText
                      primary={t.nombre}
                      secondary={t.descripcion}
                    />
                  </ListItem>
                ))}
              </List>
            </InfoCard>
          )}
        </Box>
      </Content>
    </Page>
  );
};
