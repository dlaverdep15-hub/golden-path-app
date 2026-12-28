import { useEffect, useState } from 'react';
import { Content, Header, Page } from '@backstage/core-components';
import {
  Box,
  Button,
  Chip,
  Grid,
  LinearProgress,
  makeStyles,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@material-ui/core';
import CheckCircle from '@material-ui/icons/CheckCircle';
import Cancel from '@material-ui/icons/Cancel';
import Warning from '@material-ui/icons/Warning';
import Alert from '@material-ui/lab/Alert';
import { useIA } from './useIA';

type Skill = {
  id: string;
  titulo: string;
  descripcion: string;
  validaciones: string;
};
type Resultado = {
  chequeos: { nombre: string; estado: string; detalle: string }[];
  informe: string;
  tokens: number;
};

const COLOR: Record<string, string> = {
  terraform: '#7c4dff',
  secretos: '#e53935',
  sdd: '#00897b',
  gobierno: '#fb8c00',
};

const ESTADOS = {
  ok: { icono: <CheckCircle />, color: '#2e7d32', texto: 'pasan' },
  aviso: { icono: <Warning />, color: '#ed6c02', texto: 'avisos' },
  falla: { icono: <Cancel />, color: '#d32f2f', texto: 'fallan' },
};

const useEstilos = makeStyles(t => ({
  carta: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    font: 'inherit',
    color: 'inherit',
    background: t.palette.background.paper,
    border: `1px solid ${t.palette.divider}`,
    borderLeft: '8px solid',
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 10,
    cursor: 'pointer',
    transition: 'transform .15s, box-shadow .15s',
    '&:hover, &:focus-visible': {
      transform: 'translateX(4px)',
      boxShadow: t.shadows[4],
    },
  },
  elegida: { transform: 'translateX(10px)', boxShadow: t.shadows[6] },
  chequeo: {
    display: 'flex',
    gap: 12,
    padding: '10px 0',
    borderBottom: `1px solid ${t.palette.divider}`,
    overflowWrap: 'anywhere',
  },
}));

export const SkillsPage = () => {
  const c = useEstilos();
  const ia = useIA();
  const [skills, setSkills] = useState<Skill[]>();
  const [repos, setRepos] = useState<string[]>([]);
  const [modelo, setModelo] = useState('');
  const [repo, setRepo] = useState('');
  const [elegida, setElegida] = useState<Skill>();
  const [resultado, setResultado] = useState<Resultado>();
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    Promise.all([ia('/catalogo'), ia('/skills')])
      .then(([cat, s]) => {
        setRepos(cat.repos);
        setRepo(cat.repos[0] ?? '');
        setModelo(cat.modelos[cat.modelos.length - 1] ?? '');
        setSkills(s.skills);
        setElegida(s.skills[0]);
      })
      .catch(e => {
        setSkills([]);
        setError(e.message);
      });
  }, [ia]);

  const ejecutar = async () => {
    if (!elegida) return;
    setError('');
    setResultado(undefined);
    setOcupado(true);
    try {
      setResultado(
        await ia('/skills/ejecutar', { skill: elegida.id, repo, modelo }),
      );
    } catch (e: any) {
      setError(e.message);
    }
    setOcupado(false);
  };

  return (
    <Page themeId="tool">
      <Header
        title="Skills"
        subtitle="Cada skill es un agente: sigue sus instrucciones, valida un repositorio y entrega un informe."
      />
      <Content>
        {error && <Alert severity="error">{error}</Alert>}
        {!skills && <LinearProgress />}
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            {skills?.map(s => (
              <button
                type="button"
                key={s.id}
                aria-pressed={elegida?.id === s.id}
                disabled={ocupado}
                className={`${c.carta} ${
                  elegida?.id === s.id ? c.elegida : ''
                }`}
                style={{ borderLeftColor: COLOR[s.validaciones] }}
                onClick={() => {
                  setElegida(s);
                  setResultado(undefined);
                  setError('');
                }}
              >
                <Typography variant="h6">{s.titulo}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {s.descripcion}
                </Typography>
              </button>
            ))}
          </Grid>
          <Grid item xs={12} md={8}>
            {elegida && (
              <Paper variant="outlined">
                <Box p={3}>
                  <Typography variant="h5">{elegida.titulo}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    skills/{elegida.id}/SKILL.md
                  </Typography>
                  <Box display="flex" alignItems="center" style={{ gap: 12 }}>
                    <TextField
                      select
                      fullWidth
                      margin="normal"
                      variant="outlined"
                      label="Repositorio a validar"
                      value={repo}
                      onChange={e => setRepo(e.target.value)}
                    >
                      {repos.map(r => (
                        <MenuItem key={r} value={r}>
                          {r}
                        </MenuItem>
                      ))}
                    </TextField>
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      disabled={ocupado}
                      onClick={ejecutar}
                    >
                      Ejecutar
                    </Button>
                  </Box>
                  {ocupado && (
                    <Box my={2}>
                      <LinearProgress />
                      <Typography variant="body2">
                        El agente está leyendo el repositorio y validando. Puede
                        tardar un minuto.
                      </Typography>
                    </Box>
                  )}
                  {resultado && (
                    <>
                      <Box display="flex" style={{ gap: 8 }} my={2}>
                        {Object.entries(ESTADOS).map(([k, v]) => (
                          <Chip
                            key={k}
                            style={{ background: v.color, color: '#fff' }}
                            label={`${
                              resultado.chequeos.filter(x => x.estado === k)
                                .length
                            } ${v.texto}`}
                          />
                        ))}
                      </Box>
                      {resultado.chequeos.map(x => {
                        const e =
                          ESTADOS[x.estado as keyof typeof ESTADOS] ??
                          ESTADOS.aviso;
                        return (
                          <div className={c.chequeo} key={x.nombre}>
                            <span style={{ color: e.color }}>{e.icono}</span>
                            <div>
                              <Typography variant="subtitle1">
                                {x.nombre}
                              </Typography>
                              <Typography variant="body2" color="textSecondary">
                                {x.detalle}
                              </Typography>
                            </div>
                          </div>
                        );
                      })}
                      <Box mt={3}>
                        <Typography variant="h6">Informe del agente</Typography>
                        <Typography style={{ whiteSpace: 'pre-wrap' }}>
                          {resultado.informe}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {resultado.tokens} tokens de la cuota, por Apigee
                        </Typography>
                      </Box>
                    </>
                  )}
                </Box>
              </Paper>
            )}
          </Grid>
        </Grid>
      </Content>
    </Page>
  );
};
