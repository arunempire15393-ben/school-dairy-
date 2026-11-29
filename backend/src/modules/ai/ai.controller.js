 const { z } = require('zod');
const service = require('./ai.service');
const { buildContext } = require('./ai.context');
const chat = require('./ai.chat');

const improveSchema = z.object({
  text: z.string().trim().min(1).max(1000),
});

const askSchema = z.object({
  question: z.string().trim().min(1).max(500),
});

const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  useWeb: z.boolean().optional(),
});

function failMessage(error) {
  return error.quota
    ? 'The free AI limit is used up for now. Try again later or tomorrow.'
    : 'The AI is busy or unavailable. Wait a minute and try again.';
}

async function improve(req, res) {
  const result = improveSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Write a message first (max 1000 characters).' });
  }
  try {
    const { text } = await service.improveMessage(result.data.text);
    res.json({ draft: text });
  } catch (error) {
    console.log('AI ERROR:', error.message);
    res.status(502).json({ message: failMessage(error) });
  }
}

async function ask(req, res) {
  const result = askSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Type a question (max 500 characters).' });
  }
  try {
    const context = await buildContext(req.user);
    const { text } = await service.answerQuestion(result.data.question, context);
    res.json({ answer: text });
  } catch (error) {
    console.log('ASSISTANT ERROR:', error.message);
    res.status(502).json({ message: failMessage(error) });
  }
}

async function getChat(req, res) {
  res.json(await chat.getChat(req.user));
}

async function sendChat(req, res) {
  const result = chatSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: 'Type a message (max 1000 characters).' });
  }
  try {
    const reply = await chat.sendMessage(req.user, {
      message: result.data.message,
      useWeb: result.data.useWeb === true,
    });
    res.json(reply);
  } catch (error) {
    console.log('CHAT ERROR:', error.message);
    res.status(502).json({ message: failMessage(error) });
  }
}

async function clearChat(req, res) {
  await chat.clearChat(req.user);
  res.json({ ok: true });
}

module.exports = { improve, ask, getChat, sendChat, clearChat };