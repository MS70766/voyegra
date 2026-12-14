# Currency Localization Guide

This document explains how to add more countries to the currency localization system.

## Current Supported Countries

The following countries are currently supported with their respective currencies:

- **Japan** - JPY (¥) - Rate: 75
- **Australia** - AUD (A$) - Rate: 1.5
- **USA** - USD ($) - Rate: 1
- **India** - INR (₹) - Rate: 82
- **Dubai** - AED (د.إ) - Rate: 3.67
- **Spain** - EUR (€) - Rate: 0.92
- **UK** - GBP (£) - Rate: 0.79
- **Russia** - RUB (₽) - Rate: 75
- **France** - EUR (€) - Rate: 0.92

## How the System Works

The currency localization system is located in `client/lib/currency.ts` and uses the following approach:

1. **Location Extraction**: Prices are displayed based on the location associated with an item (hotel, flight, or guide).
2. **Country Detection**: The system extracts the country from the location string (e.g., "Santorini, Greece" → "Greece").
3. **Currency Conversion**: The price is automatically converted from USD to the local currency using the conversion rate.
4. **Price Formatting**: Prices are formatted with the appropriate currency symbol and decimal places (JPY uses no decimals, others use 2).

## Adding a New Country

### Step 1: Add to the Currency Map

Open `client/lib/currency.ts` and locate the `currencyMap` object. Add your country following this format:

```typescript
'Country Name': { code: 'CURRENCY_CODE', symbol: 'symbol', rate: conversion_rate_to_usd }
```

### Step 2: Example - Adding Canada

```typescript
'Canada': { code: 'CAD', symbol: 'C$', rate: 1.35 }
```

### Step 3: Example - Adding Thailand

```typescript
'Thailand': { code: 'THB', symbol: '฿', rate: 35 }
```

### Step 4: Update Your Data

Make sure your hotel, flight, or guide location strings include the country name properly. For example:
- Hotel location: "Toronto, Canada"
- Flight arrival: "Bangkok, Thailand"
- Guide location: "Bangkok, Thailand"

## Finding Conversion Rates

To find accurate USD conversion rates, visit:
- https://www.xe.com/ (XE Currency Converter)
- https://www.oanda.com/currency/converter/ (OANDA Currency Converter)
- https://www.google.com/search?q=usd+to+[currency] (Google Finance)

**Note**: Update conversion rates periodically to maintain accuracy as exchange rates fluctuate.

## Currency Code Reference

Here's a reference for common currency codes:

| Country | Code | Symbol |
|---------|------|--------|
| United States | USD | $ |
| Canada | CAD | C$ |
| United Kingdom | GBP | £ |
| Europe (Euro Zone) | EUR | € |
| Japan | JPY | ¥ |
| China | CNY | ¥ |
| Australia | AUD | A$ |
| India | INR | ₹ |
| Russia | RUB | ₽ |
| Thailand | THB | ฿ |
| Dubai/UAE | AED | د.إ |
| Switzerland | CHF | Fr |
| Norway | NOK | kr |
| Sweden | SEK | kr |
| Mexico | MXN | $ |
| Brazil | BRL | R$ |
| Singapore | SGD | S$ |
| Hong Kong | HKD | HK$ |
| South Korea | KRW | ₩ |
| Turkey | TRY | ₺ |

## Price Display Examples

Once you add a country, prices will automatically display in that currency:

- Hotel in India: ₹ 36,900 (instead of $450)
- Flight to Japan: ¥ 93,750 (instead of $1,250)
- Guide in Canada: C$60.75 (instead of $45)

## Testing

After adding a new country:

1. Update a hotel/flight/guide location to include your new country
2. Navigate to that booking page
3. Verify the prices display with the correct currency symbol and conversion rate

## Important Notes

- Location strings must include the country name exactly as it appears in the `currencyMap`
- The system is case-sensitive, so "India" and "india" are different
- The last part of a comma-separated location string is treated as the country
- The default currency is USD if a country is not found or matched

## API Functions

The following functions are exported from `client/lib/currency.ts`:

- `formatPrice(priceInUSD: number, location: string): string` - Returns formatted price with currency
- `convertPrice(priceInUSD: number, location: string): number` - Returns converted price as number
- `getCurrencyForLocation(location: string)` - Returns currency object
- `getCurrencyCode(location: string)` - Returns currency code
- `getCurrencySymbol(location: string)` - Returns currency symbol
- `getCountryFromLocation(location: string)` - Returns country name from location

## Contributing

When adding new countries, consider:
- Using accurate, up-to-date exchange rates
- Testing prices display correctly
- Updating this documentation with new countries
- Considering seasonal rate fluctuations for volatile currencies
