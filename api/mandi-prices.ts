// Vercel Serverless Function: Proxy for Agmarknet (data.gov.in) Mandi Prices
// Keeps DATA_GOV_API_KEY strictly on the server side.

export default async function handler(req: any, res: any) {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey) {
    return res.status(200).json({
      isLive: false,
      records: [],
      reason: 'DATA_GOV_API_KEY not configured on server. Using last verified cache.',
    });
  }

  const { commodity, state, district, market } = req.query || {};
  const resourceId = '9ef84268-d588-465a-a308-a864a43d0070'; // Official Agmarknet Daily Market Prices
  const params = new URLSearchParams({
    'api-key': apiKey,
    format: 'json',
    limit: '25',
  });

  if (commodity && commodity !== 'All') params.append('filters[commodity]', String(commodity));
  if (state && state !== 'All') params.append('filters[state]', String(state));
  if (district && district !== 'All') params.append('filters[district]', String(district));
  if (market && market !== 'All') params.append('filters[market]', String(market));

  try {
    const upstream = await fetch(
      `https://api.data.gov.in/resource/${resourceId}?${params.toString()}`,
      { signal: AbortSignal.timeout(8000) }
    );

    if (!upstream.ok) {
      throw new Error(`Agmarknet upstream returned ${upstream.status}`);
    }

    const data = await upstream.json();
    const rawRecords = Array.isArray(data?.records) ? data.records : [];

    const records = rawRecords.map((r: any, idx: number) => ({
      id: `agm-${idx}-${r.market || 'mkt'}`,
      grain: r.commodity || commodity || 'Unknown',
      variety: r.variety || 'FAQ',
      state: r.state || '',
      district: r.district || '',
      market: r.market || '',
      minPricePerQuintal: Number(r.min_price) || 0,
      maxPricePerQuintal: Number(r.max_price) || 0,
      modalPricePerQuintal: Number(r.modal_price) || 0,
      arrivalDate: r.arrival_date || new Date().toISOString().slice(0, 10),
      lastUpdated: new Date().toISOString(),
      source: 'Agmarknet (data.gov.in)',
      isLive: true,
    }));

    return res.status(200).json({
      isLive: true,
      records,
    });
  } catch (err: any) {
    return res.status(200).json({
      isLive: false,
      records: [],
      reason: err?.message || 'Failed to reach Agmarknet API',
    });
  }
}
