import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { conditions } = body;

    if (!conditions || !Array.isArray(conditions)) {
      return NextResponse.json(
        { error: 'Missing required field: conditions' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenRouter API key not configured' },
        { status: 500 }
      );
    }

    const conditionLabels = {
      'home': 'дома',
      'street': 'на улице',
      'fast': 'быстро',
      'slow': 'неспешно',
      'free': 'бесплатно'
    };

    const conditionsText = conditions.map(id => conditionLabels[id] || id).join(', ');

    const systemPrompt = `Ты придумываешь весёлые челленджи для влюблённых пар. Отвечай только самим заданием — без вступлений, без объяснений. Одно конкретное действие, которое пара может сделать прямо сейчас.`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: `Придумай один челлендж для пары. Условия: ${conditionsText || 'любые'}. Начни сразу с глагола действия, например: Сыграйте, Приготовьте, Угадайте, Напишите.`
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenRouter API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to generate challenge' },
        { status: 500 }
      );
    }

    const data = await response.json();
    console.log('full data:', JSON.stringify(data, null, 2));
    console.log('OpenRouter response:', JSON.stringify(data, null, 2));
    const message = data.choices?.[0]?.message;
    const rawText = message?.reasoning_details?.[0]?.text ?? '';
    const match = rawText.match(/"([^"]{10,})"/);
    const challenge = message?.content || (match ? match[1] : null);
    console.log('rawText:', rawText);
    console.log('match:', match);
    console.log('challenge:', challenge);

    if (!challenge) {
      return NextResponse.json(
        { error: 'No challenge generated' },
        { status: 500 }
      );
    }

    return NextResponse.json({ challenge });

  } catch (error) {
    console.error('Challenge generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
