// Supported countries and their currencies
const currencyMap = {
    'Japan': { code: 'JPY', symbol: '\u00A5', rate: 75 },
    'Australia': { code: 'AUD', symbol: 'A$', rate: 1.5 },
    'USA': { code: 'USD', symbol: '$', rate: 1 },
    'India': { code: 'INR', symbol: '\u20B9', rate: 82 },
    'Dubai': { code: 'AED', symbol: '\u062F.\u0625', rate: 3.67 },
    'Spain': { code: 'EUR', symbol: '\u20AC', rate: 0.92 },
    'UK': { code: 'GBP', symbol: '\u00A3', rate: 0.79 },
    'Russia': { code: 'RUB', symbol: '\u20BD', rate: 75 },
    'France': { code: 'EUR', symbol: '\u20AC', rate: 0.92 },
};

// Format an amount already denominated in INR (whole rupees, Indian grouping)
export function formatINR(amountInInr) {
    const num = Number(amountInInr);
    if (!Number.isFinite(num)) return '\u20B90';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Math.round(num));
}

// Extract country from location string (e.g., "Santorini, Greece" -> "Greece")
export function getCountryFromLocation(location) {
    const safe = String(location || '');
    const parts = safe.split(',').map(part => part.trim()).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : '';
}

// Get currency info for a location
export function getCurrencyForLocation(location) {
    const safe = String(location || '');
    const country = getCountryFromLocation(safe);
    if (currencyMap[country]) {
        return currencyMap[country];
    }
    for (const [countryKey, currencyInfo] of Object.entries(currencyMap)) {
        if (safe.includes(countryKey)) {
            return currencyInfo;
        }
    }
    return currencyMap['USA'];
}

// Convert price from USD to target currency
export function convertPrice(priceInUSD, location) {
    const currency = getCurrencyForLocation(location);
    return Math.round(Number(priceInUSD || 0) * currency.rate * 100) / 100;
}

// Format price with currency symbol
export function formatPrice(priceInUSD, location) {
    const convertedPrice = convertPrice(priceInUSD, location);
    const currency = getCurrencyForLocation(location);
    if (currency.code === 'INR') {
        return formatINR(convertedPrice);
    }
    const formatted = currency.code === 'JPY'
        ? Math.round(convertedPrice).toString()
        : convertedPrice.toFixed(2);
    return `${currency.symbol}${formatted}`;
}

export function getCurrencyCode(location) {
    return getCurrencyForLocation(location).code;
}

export function getCurrencySymbol(location) {
    return getCurrencyForLocation(location).symbol;
}