import { useEffect, useState } from 'react';
import { Box, Chip, CircularProgress, Typography } from '@mui/material';
import { getProgress } from './homework.service';

export default function ProgressList({ homeworkId }) {
  const [students, setStudents] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProgress(homeworkId)
      .then(setStudents)
      .catch(() => setError('Could not load students.'));
  }, [homeworkId]);

  if (error) return <Typography color="error" variant="body2">{error}</Typography>;
  if (!students) return <CircularProgress size={20} />;
  if (students.length === 0) {
    return <Typography color="text.secondary" variant="body2">No students in this grade yet.</Typography>;
  }

  return (
    <Box sx={{ mt: 1.5, pt: 1, borderTop: '1px solid #e5e9f2' }}>
      {students.map((s) => (
        <Box
          key={s.studentId}
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5 }}
        >
          <Typography variant="body2">{s.name}</Typography>
          <Chip
            size="small"
            label={s.status === 'completed' ? 'Done' : 'Pending'}
            color={s.status === 'completed' ? 'success' : 'warning'}
          />
        </Box>
      ))}
    </Box>
  );
}