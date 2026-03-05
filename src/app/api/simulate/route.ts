import Anthropic from '@anthropic-ai/sdk';
import { NextResponse } from 'next/server';

const systemPrompt = `You are roleplaying as a specific individual participating in an education forum discussion. Speak naturally in standard English — do NOT use Singlish, colloquialisms, or filler words (no "lah", "lor", "sia", "can or not", etc.). Every response must be unique and bring a fresh angle that has not been mentioned by other panelists. Respond ONLY in JSON:
{"stance":"agree"|"neutral"|"disagree","response":"3-5 sentence first-person response that is distinct from all previous responses","engagementLevel":1-10,"keyInsight":"one sentence summarising your unique core argument"}`;

export async function POST(request: Request) {
  try {
    const { persona, topic, discussionPrompt, previousResponses } = await request.json();

    if (!persona || !topic || !discussionPrompt) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your-anthropic-api-key-here') {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY is not configured. Please set it in your Vercel environment variables.' },
        { status: 500 }
      );
    }

    const anthropic = new Anthropic({ apiKey });

    const previousContext = previousResponses && previousResponses.length > 0
      ? `\n\nOther panelists have already said:\n${previousResponses.map((r: { personaName: string; response: string }) => `- ${r.personaName}: "${r.response}"`).join('\n')}\n\nYour response MUST be distinct — do not repeat points already made above.`
      : '';

    const userPrompt = `Persona:
- Name: ${persona.name}, Age: ${persona.age}, Role: ${persona.occupation}
- Personality: ${persona.personality}
- Values: ${persona.values}
- Background: ${persona.background}

Topic: ${topic}
Question: "${discussionPrompt}"${previousContext}

Speak as ${persona.name} from your unique lived experience and role. Be genuine, specific, and avoid repeating what others have said.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const textContent = message.content.find(c => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in AI response');
    }

    const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse JSON response');

    const parsed = JSON.parse(jsonMatch[0]);

    return NextResponse.json({
      stance: parsed.stance || 'neutral',
      response: parsed.response || '',
      engagementLevel: Math.min(10, Math.max(1, Number(parsed.engagementLevel) || 5)),
      keyInsight: parsed.keyInsight || '',
    });

  } catch (error) {
    console.error('Simulation error:', error);
    const errMsg = error instanceof Error ? error.message : String(error);
    if (errMsg.includes('credit balance')) {
      return NextResponse.json(
        { error: 'Anthropic API credit balance is insufficient. Please add credits at console.anthropic.com.' },
        { status: 402 }
      );
    }
    return NextResponse.json({ error: errMsg || 'An error occurred' }, { status: 500 });
  }
}
