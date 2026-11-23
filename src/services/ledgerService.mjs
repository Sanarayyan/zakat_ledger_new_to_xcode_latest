export function calculationYearType(calcData, category) {
    return ['stocks', 'cattle'].includes(category) ? 'islamic' : calcData.yearType;
}

export function buildCalculationPayload(calcData, category, cashValue) {
    const fields = ['goldEntries', 'goldRate', 'goldRateSource', 'goldRateCheckedAt', 'currency', 'cattle', 'cattleType',
        'stocksShareType', 'stocksNumShares', 'stocksMarketPrice', 'stocksDividend', 'stocksNonHalalPct', 'hasHawl'];
    return { ...Object.fromEntries(fields.filter(key => calcData[key] !== undefined).map(key => [key, calcData[key]])),
        category, cash: cashValue, yearType: calculationYearType(calcData, category) };
}

// One row of the on-phone Zakat history, in the shape the history list shows.
export function historyEntry(id, result, now = new Date()) {
    return {
        id,
        category: result.category,
        year_type: result.yearType,
        created_at: now.toISOString(),
        total_zakat: Number(result.totalZakatPayable || 0).toFixed(2),
        is_below_nisab: !!result.isBelowNisab,
        result,
    };
}
