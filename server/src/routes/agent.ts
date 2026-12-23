import { Router } from 'express';
import { z } from 'zod';

export const agentRouter = Router();

export interface FixedAgentPhrase {
  id: string;
  triggers: string[];
  replyText: string;
  islSigns: string[];
  isPlaceholderVideo: boolean;
}

/**
 * Agent replies ONLY from this fixed list of supported phrases.
 */
export const FIXED_AGENT_PHRASES: FixedAgentPhrase[] = [
  {
    id: 'greet',
    triggers: ['hello', 'hi', 'namaste'],
    replyText: 'Hello! I am your Sign Galaxy guide. How can I help you today?',
    islSigns: ['HELLO', 'YOU', 'GOOD'],
    isPlaceholderVideo: true,
  },
  {
    id: 'thanks',
    triggers: ['thank', 'thanks', 'thank you'],
    replyText: 'You are very welcome! Keep practising one star at a time.',
    islSigns: ['THANK YOU', 'GOOD'],
    isPlaceholderVideo: true,
  },
  {
    id: 'water',
    triggers: ['water', 'thirsty', 'drink'],
    replyText: 'Here is the sign for WATER. Tap "Slow" if you want to practise it.',
    islSigns: ['WATER', 'PLEASE'],
    isPlaceholderVideo: true,
  },
  {
    id: 'food',
    triggers: ['food', 'eat', 'hungry'],
    replyText: 'Got it — you asked about FOOD. Would you like to practise daily signs?',
    islSigns: ['FOOD', 'GOOD'],
    isPlaceholderVideo: true,
  },
  {
    id: 'help',
    triggers: ['help', 'doctor', 'hospital', 'emergency'],
    replyText: 'For urgent help, use the Emergency Phrases page or contact local emergency services directly. This agent is for practice only.',
    islSigns: ['HELP', 'PLEASE'],
    isPlaceholderVideo: true,
  },
  {
    id: 'family',
    triggers: ['family', 'friend', 'home'],
    replyText: 'Family and friends are unit 3! You can also send them a signed video link.',
    islSigns: ['FAMILY', 'HOME'],
    isPlaceholderVideo: true,
  },
];

agentRouter.get('/phrases', (_req, res) => {
  res.json({
    phrases: FIXED_AGENT_PHRASES.map((p) => ({
      id: p.id,
      keywords: p.triggers,
      replyText: p.replyText,
      islSigns: p.islSigns,
      isPlaceholderVideo: p.isPlaceholderVideo,
    })),
  });
});

const replySchema = z.object({
  confirmedInput: z.string().trim().min(1).max(300),
});

agentRouter.post('/reply', (req, res) => {
  const parsed = replySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please confirm a sign or type a message first.' });
    return;
  }

  const lower = parsed.data.confirmedInput.toLowerCase();
  const matched = FIXED_AGENT_PHRASES.find((p) =>
    p.triggers.some((t) => lower.includes(t))
  );

  if (!matched) {
    res.json({
      confident: false,
      replyText:
        "I'm not sure about that phrase yet. I only reply from my fixed list of supported topics: hello, thank you, water, food, help, or family.",
      islSigns: [],
      isPlaceholderVideo: true,
    });
    return;
  }

  res.json({
    confident: true,
    phraseId: matched.id,
    replyText: matched.replyText,
    islSigns: matched.islSigns,
    isPlaceholderVideo: matched.isPlaceholderVideo,
  });
});
