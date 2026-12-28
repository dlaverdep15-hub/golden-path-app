import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  makeStyles,
  Paper,
  TextField,
  Typography,
} from '@material-ui/core';
import Alert from '@material-ui/lab/Alert';
import { Diferencia } from './Diferencia';
import { useIA } from './useIA';

type Propuesta = {
  id: string;
  repo: string;
  ruta: string;
  titulo: string;
  diferencia: string;
};
type Turno = {
  rol: 'usuario' | 'asistente';
  texto: string;
  usadas?: { herramienta: string; argumentos: string }[];
  propuestas?: Propuesta[];
  tokens?: number;
};

const SUGERENCIAS = [
  '¿Qué repositorios tengo?',
  '¿Qué pull requests recientes hay en golden-path-app?',
  'Resume los últimos cambios de golden-path-infra',
  'Crea docs/bienvenida.md en golden-path-app explicando el portal',
];

const useEstilos = makeStyles(t => ({
  hilo: { minHeight: 280, maxHeight: '55vh', overflowY: 'auto', padding: 16 },
  fila: { display: 'flex', marginBottom: 12 },
  mia: { justifyContent: 'flex-end' },
  globo: {
    maxWidth: 760,
    padding: '10px 14px',
    borderRadius: 16,
    background: t.palette.action.hover,
    overflowWrap: 'anywhere',
  },
  globoMio: {
    background: t.palette.primary.main,
    color: t.palette.primary.contrastText,
  },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 8 },
}));

const Confirmar = ({ p }: { p: Propuesta }) => {
  const ia = useIA();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  return (
    <Box mt={1}>
      <Typography variant="subtitle2">
        {p.titulo}: {p.repo}/{p.ruta}
      </Typography>
      <Diferencia texto={p.diferencia} />
      {error && <Alert severity="error">{error}</Alert>}
      {url ? (
        <Alert severity="success">
          Pull request abierto:{' '}
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        </Alert>
      ) : (
        <Button
          variant="contained"
          color="secondary"
          disabled={ocupado}
          onClick={async () => {
            setOcupado(true);
            setError('');
            try {
              setUrl((await ia('/remediar/confirmar', { id: p.id })).url);
            } catch (e: any) {
              setError(e.message);
            }
            setOcupado(false);
          }}
        >
          Confirmar y abrir pull request
        </Button>
      )}
    </Box>
  );
};

export const Asistente = ({ modelo }: { modelo: string }) => {
  const c = useEstilos();
  const ia = useIA();
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const fin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fin.current?.scrollIntoView?.({ block: 'nearest' });
  }, [turnos, ocupado]);

  const enviar = async (mensaje: string) => {
    if (!mensaje.trim() || ocupado) return;
    const nuevos: Turno[] = [...turnos, { rol: 'usuario', texto: mensaje }];
    setTurnos(nuevos);
    setTexto('');
    setError('');
    setOcupado(true);
    try {
      const r = await ia('/asistente', {
        modelo,
        mensajes: nuevos.map(t => ({
          rol: t.rol,
          texto: t.texto.slice(0, 4000),
        })),
      });
      setTurnos([...nuevos, { ...r, rol: 'asistente', texto: r.respuesta }]);
    } catch (e: any) {
      setError(e.message);
      // El turno fallido no se reenvía.
      setTurnos(turnos);
      setTexto(mensaje);
    }
    setOcupado(false);
  };

  return (
    <Paper variant="outlined">
      <div className={c.hilo} aria-live="polite">
        {!turnos.length && (
          <Box textAlign="center" py={4}>
            <Typography variant="h5" gutterBottom>
              Pídele algo sobre tus repositorios
            </Typography>
            <Typography color="textSecondary" paragraph>
              Consulta con las herramientas de GitHub. Si hay que escribir, te
              muestra la propuesta y tú decides.
            </Typography>
            <Box className={c.chips} justifyContent="center">
              {SUGERENCIAS.map(s => (
                <Chip
                  key={s}
                  label={s}
                  color="primary"
                  variant="outlined"
                  onClick={() => enviar(s)}
                />
              ))}
            </Box>
          </Box>
        )}
        {turnos.map((t, i) => (
          <div
            key={i}
            className={`${c.fila} ${t.rol === 'usuario' ? c.mia : ''}`}
          >
            <div
              className={`${c.globo} ${t.rol === 'usuario' ? c.globoMio : ''}`}
            >
              {!!t.usadas?.length && (
                <Box className={c.chips} mb={1}>
                  {t.usadas.map((u, j) => (
                    <Chip
                      key={j}
                      size="small"
                      label={u.herramienta}
                      title={u.argumentos}
                    />
                  ))}
                </Box>
              )}
              <Typography style={{ whiteSpace: 'pre-wrap' }}>
                {t.texto}
              </Typography>
              {t.propuestas?.map(p => (
                <Confirmar key={p.id} p={p} />
              ))}
              {!!t.tokens && (
                <Typography variant="caption" color="textSecondary">
                  {t.tokens} tokens de la cuota
                </Typography>
              )}
            </div>
          </div>
        ))}
        <div ref={fin} />
      </div>
      {ocupado && <LinearProgress />}
      <Box p={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <Box
          component="form"
          display="flex"
          style={{ gap: 8 }}
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            enviar(texto);
          }}
        >
          <TextField
            fullWidth
            variant="outlined"
            label="Escribe tu pregunta o tarea"
            value={texto}
            onChange={e => setTexto(e.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={ocupado || !texto.trim()}
          >
            Enviar
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};
