// Supported countries and their currencies
// Add more countries by adding to this object (see comment below)
const currencyMap = {
    'Japan': { code: 'JPY', symbol: '¥', rate: 75 },
    'Australia': { code: 'AUD', symbol: 'A$', rate: 1.5 },
    'USA': { code: 'USD', symbol: '$', rate: 1 },
    'India': { code: 'INR', symbol: '₹', rate: 82 },
    'Dubai': { code: 'AED', symbol: 'د.إ', rate: 3.67 },
    'Spain': { code: 'EUR', symbol: '€', rate: 0.92 },
    'UK': { code: 'GBP', symbol: '£', rate: 0.79 },
    'Russia': { code: 'RUB', symbol: '₽', rate: 75 },
    'France': { code: 'EUR', symbol: '€', rate: 0.92 },
    // ===== ADD MORE COUNTRIES BELOW =====
    // 'Country Name': { code: 'CURRENCY_CODE', symbol: 'symbol', rate: conversion_rate_to_usd },
    // Example: 'Canada': { code: 'CAD', symbol: 'C$', rate: 1.35 },
    // Example: 'Germany': { code: 'EUR', symbol: '€', rate: 0.92 },
    // Example: 'Italy': { code: 'EUR', symbol: '€', rate: 0.92 },
    // Example: 'Thailand': { code: 'THB', symbol: '฿', rate: 35 },
    // Example: 'Singapore': { code: 'SGD', symbol: 'S$', rate: 1.34 },
    // ===== END OF ADDITIONAL COUNTRIES =====
};
// Extract country from location string (e.g., "Santorini, Greece" -> "Greece")
export function getCountryFromLocation(location) {
    const parts = location.split(',').map(part => part.trim());
    return parts[parts.length - 1];
}
// Get currency info for a location
export function getCurrencyForLocation(location) {
    const country = getCountryFromLocation(location);
    // Check exact match first
    if (currencyMap[country]) {
        return currencyMap[country];
    }
    // Check partial matches (e.g., "Switzerland" contains "Swiss Alps")
    for (const [countryKey, currencyInfo] of Object.entries(currencyMap)) {
        if (location.includes(countryKey)) {
            return currencyInfo;
        }
    }
    // Default to USD if country not found
    return currencyMap['USA'];
}
// Convert price from USD to target currency
export function convertPrice(priceInUSD, location) {
    const currency = getCurrencyForLocation(location);
    return Math.round(priceInUSD * currency.rate * 100) / 100;
}
// Format price with currency symbol
export function formatPrice(priceInUSD, location) {
    const convertedPrice = convertPrice(priceInUSD, location);
    const currency = getCurrencyForLocation(location);
    // Format with appropriate decimal places
    const formatted = currency.code === 'JPY'
        ? Math.round(convertedPrice).toString()
        : convertedPrice.toFixed(2);
    return `${currency.symbol}${formatted}`;
}
// Get currency code for a location
export function getCurrencyCode(location) {
    return getCurrencyForLocation(location).code;
}
// Get currency symbol for a location
export function getCurrencySymbol(location) {
    return getCurrencyForLocation(location).symbol;
}
