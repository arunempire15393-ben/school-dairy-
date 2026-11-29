import { Box, Card, Typography } from '@mui/material';

export default function StatCard({ label, value, icon, color = 'primary.main' }) {
  return (
    <Card sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box
        sx={{
          width: 48, height: 48, borderRadius: 3, display: 'grid',
          placeItems: 'center', bgcolor: color, color: '#fff', flexShrink: 0,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="h5">{value}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </Card>
  );
}