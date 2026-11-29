 import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Alert, Box, Button, Card, Chip, CircularProgress, FormControlLabel,
  Switch, TextField, Typography,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import DeleteSweepRoundedIcon from '@mui/icons-material/DeleteSweepRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import { getChat, sendChat, clearChat } from './ai.service';

const SUGGESTIONS = [
  'Summarize my homework for tomorrow.',
  'Explain fractions in simple words.',
  'Which homework is still pending?',
];

const markdownStyle = {
  '& p': { m: 0, mb: 1 },
  '& p:last-child': { mb: 0 },
  '& ul, & ol': { pl: 3, my: 0.5 },
  '& code': { bgcolor: 'rgba(0,0,0,0.06)', px: 0.5, borderRadius: 1 },
};

function Bubble({ m }) {
  const mine = m.role === 'user';
  return (
    <Box sx={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', mb: 1.5 }}>
      <Box
        sx={{
          maxWidth: '85%', px: 2, py: 1.2, borderRadius: 3,
          bgcolor: mine ? 'primary.main' : '#eef1f8',
          color: mine ? '#fff' : 'text.primary',
        }}
      >
        {mine ? (
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{m.text}</Typography>
        ) : (
          <Box sx={markdownStyle}>
            <ReactMarkdown
              components={{
                a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
              }}
            >
              {m.text}
            </ReactMarkdown>
          </Box>
        )}

        {!mine && m.sources && m.sources.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
            {m.sources.map((s) => (
              <Chip
                key={s.uri}
                size="small"
                icon={<LanguageRoundedIcon />}
                label={s.title}
                component="a"
                href={s.uri}
                target="_blank"
                rel="noopener noreferrer"
                clickable
                variant="outlined"
                sx={{ maxWidth: 220 }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [error, setError] = useState('');
  const [useWeb, setUseWeb] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    getChat()
      .then(setMessages)
      .catch(() => setError('Could not load your chat.'))
      .finally(() => setBooting(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text) {
    const question = text.trim();
    if (!question || loading) return;
    setError('');
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const reply = await sendChat(question, useWeb);
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      setMessages((prev) => prev.slice(0, -1));
      setInput(question);
      setError(err.response?.data?.message || 'AI is not available right now.');
    }
    setLoading(false);
  }

  async function handleClear() {
    if (!window.confirm('Delete this whole chat?')) return;
    try {
      await clearChat();
      setMessages([]);
    } catch (err) {
      setError('Could not clear the chat.');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    send(input);
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
        <Box>
          <Typography variant="h5" sx={{ mb: 0.5 }}>AI Assistant</Typography>
          <Typography color="text.secondary">
            Ask anything. For homework questions it uses only your own school data. AI can make mistakes.
          </Typography>
        </Box>
        <Button size="small" startIcon={<DeleteSweepRoundedIcon />} onClick={handleClear} disabled={messages.length === 0}>
          Clear chat
        </Button>
      </Box>

      <Box sx={{ mb: 2 }}>
        <FormControlLabel
          control={<Switch checked={useWeb} onChange={(e) => setUseWeb(e.target.checked)} />}
          label="Search the web"
        />
      </Box>

      <Card sx={{ p: 2, mb: 2, height: { xs: 400, md: 460 }, overflowY: 'auto' }}>
        {booting && <CircularProgress size={22} />}

        {!booting && messages.length === 0 && (
          <Typography color="text.secondary">
            Hi! Ask me about your homework, or ask me to explain a topic.
          </Typography>
        )}

        {messages.map((m, i) => (
          <Bubble key={i} m={m} />
        ))}

        {loading && <CircularProgress size={22} />}
        <div ref={endRef} />
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {messages.length === 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {SUGGESTIONS.map((s) => (
            <Chip key={s} label={s} onClick={() => send(s)} disabled={loading} variant="outlined" />
          ))}
        </Box>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <TextField
          fullWidth
          placeholder="Ask anything..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 1000 } }}
        />
        <Button type="submit" variant="contained" disabled={loading || !input.trim()} endIcon={<SendRoundedIcon />}>
          Send
        </Button>
      </form>
    </Box>
  );
}