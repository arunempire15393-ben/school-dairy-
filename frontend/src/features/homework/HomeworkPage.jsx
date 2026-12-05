 import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Card, Chip, CircularProgress,
  TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { useAuth } from '../auth/AuthContext';
import { useAlert } from '../../shared/components/AlertProvider';
import { getHomework, createHomework, setHomeworkStatus } from './homework.service';
import ChildrenHomework from './ChildrenHomework';
import ProgressList from './ProgressList';

const emptyForm = { title: '', subject: '', grade: '8', dueDate: '' };

export default function HomeworkPage() {
  const { user } = useAuth();
  const { show } = useAlert();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [openId, setOpenId] = useState('');

  async function load() {
    try {
      setItems(await getHomework());
    } catch (err) {
      setError('Could not load homework.');
    }
    setLoading(false);
  }

  useEffect(() => {
    if (user.role === 'parent') {
      setLoading(false);
    } else {
      load();
    }
  }, [user.role]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await createHomework(form);
      show('Homework added.');
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save homework.');
    }
    setSaving(false);
  }

  async function handleToggle(h) {
    if (busyId) return;
    setBusyId(h._id);
    setError('');
    try {
      const next = h.status === 'completed' ? 'pending' : 'completed';
      const updated = await setHomeworkStatus(h._id, next);
      setItems(items.map((x) => (x._id === h._id ? updated : x)));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status.');
    }
    setBusyId('');
  }

  if (user.role === 'parent') {
    return (
      <Box>
        <Typography variant="h5" sx={{ mb: 2 }}>My child's homework</Typography>
        <ChildrenHomework />
      </Box>
    );
  }

  const isStudent = user.role === 'student';
  const isTeacher = user.role === 'teacher';
  const visible = items.filter((h) => filter === 'all' || h.status === filter);

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>Homework</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {isTeacher && (
        <Card sx={{ p: 3, mb: 3 }}>
          <Typography fontWeight={600}>Add homework</Typography>
          <form onSubmit={handleSubmit}>
            <TextField label="Title" name="title" value={form.title} onChange={handleChange} fullWidth required margin="dense" />
            <TextField label="Subject" name="subject" value={form.subject} onChange={handleChange} fullWidth required margin="dense" />
            <TextField label="Grade" name="grade" value={form.grade} onChange={handleChange} fullWidth required margin="dense" />
            <TextField
              label="Due date" name="dueDate" type="date"
              value={form.dueDate} onChange={handleChange}
              fullWidth required margin="dense"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button type="submit" variant="contained" disabled={saving} sx={{ mt: 2 }}>
              {saving ? 'Saving...' : 'Add homework'}
            </Button>
          </form>
        </Card>
      )}

      {isStudent && (
        <ToggleButtonGroup
          value={filter}
          exclusive
          size="small"
          onChange={(e, value) => value && setFilter(value)}
          sx={{ mb: 2 }}
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="pending">Pending</ToggleButton>
          <ToggleButton value="completed">Completed</ToggleButton>
        </ToggleButtonGroup>
      )}

      {loading && <CircularProgress />}

      {!loading && visible.length === 0 && (
        <Typography color="text.secondary">No homework here.</Typography>
      )}

      {visible.map((h) => (
        <Card key={h._id} sx={{ p: 2, mb: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Box>
              <Typography fontWeight={600}>{h.subject} - {h.title}</Typography>
              <Typography color="text.secondary" variant="body2">
                Due {new Date(h.dueDate).toLocaleDateString()} | Grade {h.grade}
              </Typography>
            </Box>

            {isTeacher && (
              <Box sx={{ textAlign: 'right' }}>
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`Completed: ${h.completedCount} / ${h.totalStudents}`}
                />
                <br />
                <Button size="small" onClick={() => setOpenId(openId === h._id ? '' : h._id)}>
                  {openId === h._id ? 'Hide students' : 'View students'}
                </Button>
              </Box>
            )}

            {isStudent && (
              <Box sx={{ textAlign: 'right' }}>
                <Chip
                  size="small"
                  label={h.status === 'completed' ? 'Done' : 'Pending'}
                  color={h.status === 'completed' ? 'success' : 'warning'}
                  sx={{ mb: 1 }}
                />
                <br />
                <Button size="small" disabled={busyId === h._id} onClick={() => handleToggle(h)}>
                  {h.status === 'completed' ? 'Undo' : 'Mark done'}
                </Button>
              </Box>
            )}
          </Box>

          {isTeacher && openId === h._id && <ProgressList homeworkId={h._id} />}
        </Card>
      ))}
    </Box>
  );
}