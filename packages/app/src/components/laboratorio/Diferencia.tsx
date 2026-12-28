import { Box } from '@material-ui/core';

const fondo = (l: string) => {
  if (l.startsWith('+')) return 'rgba(46,160,67,.25)';
  if (l.startsWith('-')) return 'rgba(248,81,73,.25)';
  return 'transparent';
};

export const Diferencia = ({ texto }: { texto: string }) => (
  <Box
    component="pre"
    style={{ overflow: 'auto', fontSize: 13, maxHeight: 320 }}
  >
    {texto.split('\n').map((l, i) => (
      <div key={i} style={{ background: fondo(l) }}>
        {l}
      </div>
    ))}
  </Box>
);
