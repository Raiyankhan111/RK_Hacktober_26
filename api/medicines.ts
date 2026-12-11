// Vercel Serverless Function: Proxy for Verified Agriculture Medicine & Seeds API
// Keeps MEDICINE_API_KEY strictly on the server side.

export default async function handler(req: any, res: any) {
  const apiUrl = process.env.MEDICINE_API_URL;
  const apiKey = process.env.MEDICINE_API_KEY;

  if (!apiUrl) {
    return res.status(200).json({
      isLive: false,
      products: [],
      reason: 'MEDICINE_API_URL not configured on server. Using verified local catalogue.',
    });
  }

  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

    const upstream = await fetch(apiUrl, {
      headers,
      signal: AbortSignal.timeout(6000),
    });

    if (!upstream.ok) {
      throw new Error(`Medicine API returned ${upstream.status}`);
    }

    const data = await upstream.json();
    const products = Array.isArray(data?.products) ? data.products : Array.isArray(data) ? data : [];

    return res.status(200).json({
      isLive: true,
      products,
    });
  } catch (err: any) {
    return res.status(200).json({
      isLive: false,
      products: [],
      reason: err?.message || 'Failed to reach Medicine API',
    });
  }
}
