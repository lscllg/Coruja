// Edge Function (Supabase) que conecta a tutora do app a um modelo de linguagem.
// A chave da API fica guardada como segredo no servidor — nunca dentro do app.
//
// Publicar:
//   supabase secrets set ANTHROPIC_API_KEY=...
//   supabase functions deploy coruja-tutor --no-verify-jwt
// Depois, no app, crie um arquivo .env com:
//   EXPO_PUBLIC_TUTOR_URL=https://<seu-projeto>.supabase.co/functions/v1/coruja-tutor
//
// Antes de publicar para outras pessoas, adicione autenticação (remova --no-verify-jwt)
// e um limite de uso por usuário.

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { system, messages } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: 'messages vazio' }, { status: 400, headers: cors });
    }
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5-5',
        max_tokens: 1200,
        system: String(system ?? '').slice(0, 6000),
        messages: messages.slice(-12),
      }),
    });
    const data = await res.json();
    if (!res.ok) return Response.json({ error: data }, { status: 502, headers: cors });
    const reply = (data.content ?? []).filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('\n');
    return Response.json({ reply }, { headers: cors });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500, headers: cors });
  }
});
