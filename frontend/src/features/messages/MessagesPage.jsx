import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Card, CircularProgress, TextField, Typography } from '@mui/material';
import { useAuth } from '../auth/AuthContext';
import { getMessages, sendMessage } from './messages.service';

export default function MessagesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [grade, setGrade] = useState('8');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  async function load() {
    try {
      setItems(await getMessages());
    } catch (err) {
      setError('Could not load messages.');
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSend(e) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    setSuccess('');
    try {
      const result = await sendMessage({ grade, body });
      setSuccess(`Sent to ${result.recipientCount} parent(s).`);
      setBody('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send message.');
    }
    setSending(false);
  }

  const isTeacher = user.role === 'teacher';

  return (
    <Box sx={{ minHeight: '100vh', p: 0 }}>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Button component={Link} to="/dashboard" sx={{ mb: 2 }}>
          Back
        </Button>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
          Messages
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {isTeacher && (
          <Card sx={{ p: 3, mb: 3 }}>
            <Typography fontWeight={600}>Send a parent update</Typography>
            <form onSubmit={handleSend}>
              <TextField
                label="Grade (parents of this grade)"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                fullWidth required margin="dense"
              />
              <TextField
                label="Message"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                fullWidth required multiline minRows={3} margin="dense"
                slotProps={{ htmlInput: { maxLength: 1000 } }}
              />
              <Button type="submit" variant="contained" disabled={sending} sx={{ mt: 2 }}>
                {sending ? 'Sending...' : 'Send message'}
              </Button>
            </form>
          </Card>
        )}

        <Typography fontWeight={600} sx={{ mb: 1 }}>
          {isTeacher ? 'Sent messages' : 'Messages from teachers'}
        </Typography>

        {loading && <CircularProgress />}
        {!loading && items.length === 0 && (
          <Typography color="text.secondary">No messages yet.</Typography>
        )}

        {items.map((m) => (
          <Card key={m._id} sx={{ p: 2, mb: 1.5 }}>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>{m.body}</Typography>
            <Typography color="text.secondary" variant="body2" sx={{ mt: 1 }}>
              {isTeacher
                ? `Grade ${m.grade} | Sent to ${m.recipientCount} parent(s)`
                : `From ${m.from} | Grade ${m.grade}`}
              {' | '}
              {new Date(m.createdAt).toLocaleDateString()}
            </Typography>
          </Card>
        ))}
      </Box>
    </Box>
  );
}