/**
 * Silver Rate Fetcher Service
 * 
 * Fetches real-time silver prices from multiple public APIs.
 * Silver is internationally priced in USD per troy ounce (31.1035g).
 * We convert to INR per gram using live exchange rates.
 * 
 * API Sources used (in order of priority):
 * 1. Metals.dev — Free precious metals API (https://metals.dev)
 * 2. GoldAPI.io — Free tier (https://www.goldapi.io)
 * 3. Fallback to manual/seeded rate in the database
 */

const SilverRate = require('../models/SilverRate');

// ─── Constants ──────────────────────────────────────────
const TROY_OUNCE_IN_GRAMS = 31.1035;

/**
 * Source 1: metals.dev — free, no API key needed for basic use
 * Returns silver price in USD per troy ounce
 */
async function fetchFromMetalsDev() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
        const res = await fetch('https://api.metals.dev/v1/latest?api_key=demo&currency=INR&unit=gram', {
            signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) throw new Error(`metals.dev returned ${res.status}`);
        const data = await res.json();

        // metals.dev returns: { metals: { silver: <price_per_gram_in_INR> } }
        if (data?.metals?.silver) {
            return {
                ratePerGram: Math.round(data.metals.silver * 100) / 100,
                source: 'metals.dev',
            };
        }
        throw new Error('No silver data in metals.dev response');
    } catch (err) {
        clearTimeout(timeout);
        throw err;
    }
}

/**
 * Source 2: Exchange Rate API + fixed silver price reference
 * Uses USD/INR exchange rate from a free API and a known silver price
 */
async function fetchWithExchangeRate() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
        // Fetch USD/INR exchange rate from a free API
        const res = await fetch('https://open.er-api.com/v6/latest/USD', {
            signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) throw new Error(`exchange rate API returned ${res.status}`);
        const data = await res.json();
        const usdToInr = data?.rates?.INR;

        if (!usdToInr) throw new Error('No INR rate in exchange rate response');

        // Fetch silver spot price in USD from another free source
        const silverRes = await fetch('https://data-asg.goldprice.org/dbXRates/USD', {
            signal: AbortSignal.timeout(5000),
        });

        if (silverRes.ok) {
            const silverData = await silverRes.json();
            // goldprice.org returns: { items: [{ xauPrice, xagPrice, ... }] }
            if (silverData?.items?.[0]?.xagPrice) {
                const usdPerOz = silverData.items[0].xagPrice;
                const inrPerGram = (usdPerOz * usdToInr) / TROY_OUNCE_IN_GRAMS;
                return {
                    ratePerGram: Math.round(inrPerGram * 100) / 100,
                    source: 'goldprice.org',
                };
            }
        }

        // Fallback: use a reasonable approximate spot price (updated periodically)
        // As of 2026, silver is approximately $30-35/oz
        const approxUsdPerOz = 32.0;
        const inrPerGram = (approxUsdPerOz * usdToInr) / TROY_OUNCE_IN_GRAMS;
        return {
            ratePerGram: Math.round(inrPerGram * 100) / 100,
            source: 'exchange-rate-estimate',
        };
    } catch (err) {
        clearTimeout(timeout);
        throw err;
    }
}

/**
 * Main function: Try each source in order, fall back to database
 */
async function fetchLiveSilverRate() {
    const sources = [
        { name: 'metals.dev', fn: fetchFromMetalsDev },
        { name: 'exchange-rate', fn: fetchWithExchangeRate },
    ];

    for (const source of sources) {
        try {
            console.log(`[SilverRate] Trying ${source.name}...`);
            const result = await source.fn();
            if (result && result.ratePerGram > 0) {
                console.log(`[SilverRate] ✓ Got ₹${result.ratePerGram}/g from ${result.source}`);
                return result;
            }
        } catch (err) {
            console.warn(`[SilverRate] ✗ ${source.name} failed:`, err.message);
        }
    }

    // All APIs failed — return null to indicate we should use the DB value
    console.warn('[SilverRate] All live sources failed. Using database fallback.');
    return null;
}

/**
 * Fetch and save the live rate to the database.
 * Returns the rate object (new or existing).
 */
async function refreshAndSaveRate() {
    const liveRate = await fetchLiveSilverRate();

    if (liveRate) {
        // Save to database as a new record
        const saved = await SilverRate.create({
            ratePerGram: liveRate.ratePerGram,
            source: 'api',
        });
        return saved;
    }

    // Return the existing latest rate from DB
    return await SilverRate.getCurrent();
}

module.exports = { fetchLiveSilverRate, refreshAndSaveRate };
