export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const falKey = process.env.FAL_KEY;
  if (!falKey) {
    return res.status(500).json({ error: 'FAL_KEY environment variable is missing in Vercel.' });
  }

  try {
    const { prompt, model, ratio, res: resolution, image_url } = req.body;

    // মডেলে ক্লিক অনুযায়ী fal.ai এর এন্ডপয়েন্ট সেট করা
    let endpoint = 'https://fal.run/fal-ai/ltx-video'; // ডিফল্ট LTX 2.5 Fast
    if (model && model.includes('MiniMax')) {
      endpoint = 'https://fal.run/fal-ai/minimax-video';
    } else if (model && model.includes('Wan')) {
      endpoint = 'https://fal.run/fal-ai/wan-t2v';
    }

    const payload = {
      prompt: prompt,
      aspect_ratio: ratio || '16:9',
      resolution: resolution || '480p',
    };

    if (image_url) {
      payload.image_url = image_url;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.detail || data.message || 'API error' });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
