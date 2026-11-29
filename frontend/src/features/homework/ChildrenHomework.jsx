import { useEffect, useState } from 'react';
import { Alert, Box, Card, Chip, CircularProgress, Typography } from '@mui/material';
import { getChildrenHomework } from './homework.service';

export default function ChildrenHomework() {
  const [children, setChildren] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getChildrenHomework()
      .then(setChildren)
      .catch(() => setError('Could not load homework.'));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!children) return <CircularProgress />;
  if (children.length === 0) {
    return <Typography color="text.secondary">No children are linked to your account.</Typography>;
  }

  return (
    <>
      {children.map((child) => (
        <Box key={child.studentId} sx={{ mb: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 1 }}>
            {child.name} (Grade {child.grade})
          </Typography>

          {child.homework.length === 0 && (
            <Typography color="text.secondary">No homework yet.</Typography>
          )}

          {child.homework.map((h) => (
            <Card key={h._id} sx={{ p: 2, mb: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                <Box>
                  <Typography fontWeight={600}>{h.subject} - {h.title}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    Due {new Date(h.dueDate).toLocaleDateString()}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={h.status === 'completed' ? 'Done' : 'Pending'}
                  color={h.status === 'completed' ? 'success' : 'warning'}
                />
              </Box>
            </Card>
          ))}
        </Box>
      ))}
    </>
  );
}