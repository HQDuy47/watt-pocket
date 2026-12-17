// Gemini free tier (key from Google AI Studio, no card needed). Set GOOGLE_GENERATIVE_AI_API_KEY in Vercel env.
// The free tier is often "overloaded", so a second model is tried when the first one is busy.
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
const MAX_BYTES = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB

const PROMPT = `This is a photo of an electricity meter. Reply with the kWh reading only:
- the whole-number digits of the counter, including leading zeros;
- leave out decimal digits (often in a red box or marked 1/10), serial numbers and any other labels;
- if a wheel sits between two digits, use the lower one.
Reply with the digits and nothing else, or NONE if you cannot find the reading.`;

export async function POST(request) {
  const type = request.headers.get('content-type') || '';
  if (!type.startsWith('image/')) return Response.json({ error: 'Send an image' }, { status: 415 });
  const image = Buffer.from(await request.arrayBuffer());
  if (!image.length || image.length > MAX_BYTES) return Response.json({ error: 'Image too large' }, { status: 413 });

  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!key) {
    console.error('GOOGLE_GENERATIVE_AI_API_KEY is not set');
    return Response.json({ error: 'Reader not configured' }, { status: 500 });
  }

  const body = JSON.stringify({
    contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: type, data: image.toString('base64') } }] }],
    // Minimal "thinking": the reply is a few digits, and thinking tokens count against the output limit.
    generationConfig: { maxOutputTokens: 200, thinkingConfig: { thinkingLevel: 'minimal' } },
  });
  let res;
  for (const model of MODELS) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body,
    });
    if (res.status !== 429 && res.status !== 503) break; // only overload / quota is worth another model
    console.error('Gemini', model, res.status, await res.text());
  }
  if (!res.ok) {
    if (!res.bodyUsed) console.error('Gemini', res.status, await res.text());
    return Response.json({ error: res.status === 429 ? 'Too many reads, try again soon' : 'Could not read the photo' }, { status: 502 });
  }
  const data = await res.json();
  const reading = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
  return Response.json({ reading: /^\d+$/.test(reading) ? reading : null });
}
