 import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Card, Chip, CircularProgress, LinearProgress, Typography } from '@mui/material';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import TodayRoundedIcon from '@mui/icons-material/TodayRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import FamilyRestroomRoundedIcon from '@mui/icons-material/FamilyRestroomRounded';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import { useAuth } from '../auth/AuthContext';
import StatCard from '../../shared/components/StatCard';
import { getHomework, getChildrenHomework } from '../homework/homework.service';
import { getMessages } from '../messages/messages.service';

const statsGrid = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
  gap: 2,
  mb: 3,
};

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function isToday(date) {
  return new Date(date).toDateString() === new Date().toDateString();
}

function Banner({ name, text }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <Card
      sx={{
        p: 3, mb: 3, color: '#fff', border: 'none',
        background: 'linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)',
      }}
    >
      <Typography variant="h5">{greeting}, {name}</Typography>
      <Typography sx={{ opacity: 0.9 }}>{text}</Typography>
    </Card>
  );
}

function HomeworkRow({ h, right }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1.2, gap: 1 }}>
      <Box>
        <Typography fontWeight={600}>{h.subject} - {h.title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {isToday(h.dueDate) ? 'Due today' : `Due ${new Date(h.dueDate).toLocaleDateString()}`}
        </Typography>
      </Box>
      {right}
    </Box>
  );
}

function Section({ title, link, children }) {
  return (
    <Card sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">{title}</Typography>
        {link && <Button component={Link} to={link} size="small">View all</Button>}
      </Box>
      {children}
    </Card>
  );
}

function LatestMessage({ messages, isTeacher }) {
  const m = messages[0];
  return (
    <Section title="Latest message" link="/messages">
      {!m && <Typography color="text.secondary">No messages yet.</Typography>}
      {m && (
        <>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{m.body}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {isTeacher ? `Sent to ${m.recipientCount} parent(s)` : `From ${m.from}`}
            {' | '}
            {new Date(m.createdAt).toLocaleDateString()}
          </Typography>
        </>
      )}
    </Section>
  );
}

function StudentView({ user, homework }) {
  const pending = homework.filter((h) => h.status === 'pending');
  const done = homework.filter((h) => h.status === 'completed');
  const dueToday = pending.filter((h) => isToday(h.dueDate));

  return (
    <>
      <Banner name={user.name} text="Here is your school day." />
      <Box sx={statsGrid}>
        <StatCard label="Open tasks" value={pending.length} icon={<AssignmentRoundedIcon />} />
        <StatCard label="Due today" value={dueToday.length} icon={<TodayRoundedIcon />} color="warning.main" />
        <StatCard label="Completed" value={done.length} icon={<CheckCircleRoundedIcon />} color="success.main" />
      </Box>
      <Section title="Upcoming homework" link="/homework">
        {pending.length === 0 && <Typography color="text.secondary">All done. Great job!</Typography>}
        {pending.slice(0, 4).map((h) => (
          <HomeworkRow
            key={h._id}
            h={h}
            right={<Chip size="small" color="warning" label="Pending" />}
          />
        ))}
      </Section>
    </>
  );
}

function TeacherView({ user, homework, messages }) {
  const upcoming = homework.filter((h) => new Date(h.dueDate) >= startOfToday());

  return (
    <>
      <Banner name={user.name} text="Here is your class overview." />
      <Box sx={statsGrid}>
        <StatCard label="Homework assigned" value={homework.length} icon={<AssignmentRoundedIcon />} />
        <StatCard label="Upcoming deadlines" value={upcoming.length} icon={<EventRoundedIcon />} color="warning.main" />
        <StatCard label="Messages sent" value={messages.length} icon={<ChatRoundedIcon />} color="secondary.main" />
      </Box>
      <Section title="Upcoming deadlines" link="/homework">
        {upcoming.length === 0 && <Typography color="text.secondary">No upcoming homework.</Typography>}
        {upcoming.slice(0, 4).map((h) => (
          <HomeworkRow key={h._id} h={h} right={<Chip size="small" variant="outlined" label={`Grade ${h.grade}`} />} />
        ))}
      </Section>
      <LatestMessage messages={messages} isTeacher />
    </>
  );
}

function ParentView({ user, children, messages }) {
  const pendingTotal = children.reduce(
    (sum, c) => sum + c.homework.filter((h) => h.status === 'pending').length,
    0
  );

  return (
    <>
      <Banner name={user.name} text="Here is how your child is doing." />
      <Box sx={statsGrid}>
        <StatCard label="Children" value={children.length} icon={<FamilyRestroomRoundedIcon />} />
        <StatCard label="Pending tasks" value={pendingTotal} icon={<PendingActionsRoundedIcon />} color="warning.main" />
        <StatCard label="Messages" value={messages.length} icon={<ChatRoundedIcon />} color="secondary.main" />
      </Box>

      {children.length === 0 && (
        <Typography color="text.secondary" sx={{ mb: 3 }}>No children are linked to your account.</Typography>
      )}

      {children.map((c) => {
        const total = c.homework.length;
        const doneCount = c.homework.filter((h) => h.status === 'completed').length;
        const percent = total ? Math.round((doneCount / total) * 100) : 0;
        const pending = c.homework.filter((h) => h.status === 'pending');
        return (
          <Section key={c.studentId} title={`${c.name} (Grade ${c.grade})`} link="/homework">
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {doneCount} of {total} completed
            </Typography>
            <LinearProgress variant="determinate" value={percent} sx={{ height: 8, borderRadius: 4, mb: 1 }} />
            {pending.slice(0, 3).map((h) => (
              <HomeworkRow key={h._id} h={h} right={<Chip size="small" color="warning" label="Pending" />} />
            ))}
          </Section>
        );
      })}

      <LatestMessage messages={messages} isTeacher={false} />
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        if (user.role === 'student') {
          setData({ homework: await getHomework() });
        } else if (user.role === 'teacher') {
          const [homework, messages] = await Promise.all([getHomework(), getMessages()]);
          setData({ homework, messages });
        } else {
          const [children, messages] = await Promise.all([getChildrenHomework(), getMessages()]);
          setData({ children, messages });
        }
      } catch (err) {
        setError('Could not load your dashboard.');
      }
    }
    load();
  }, [user.role]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <CircularProgress />;

  if (user.role === 'student') return <StudentView user={user} homework={data.homework} />;
  if (user.role === 'teacher') return <TeacherView user={user} homework={data.homework} messages={data.messages} />;
  return <ParentView user={user} children={data.children} messages={data.messages} />;
}