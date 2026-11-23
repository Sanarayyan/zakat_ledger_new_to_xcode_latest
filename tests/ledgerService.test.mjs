import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateZakat } from '../src/services/zakatCalculator.mjs';
import { buildCalculationPayload, calculationYearType, historyEntry } from '../src/services/ledgerService.mjs';

test('payload keeps only calculation inputs and effective category cash', () => {
    const data = buildCalculationPayload({ yearType: 'calendar', stocksMarketPrice: '1000', accessToken: 'private', recipient: 'private' }, 'stocks', '100.20');
    assert.equal(data.yearType, 'islamic');
    assert.equal(data.cash, '100.20');
    assert.equal(data.stocksMarketPrice, '1000');
    assert.equal('accessToken' in data, false);
    assert.equal('recipient' in data, false);
    assert.equal(calculationYearType({ yearType: 'calendar' }, 'money'), 'calendar');
});

test('phone history entry records the calculated result in the history list shape', () => {
    const payload = { category: 'money', yearType: 'islamic', hasHawl: true, currency: 'INR', cash: '10000', goldRate: '100',
        goldRateSource: 'manual', goldRateCheckedAt: new Date().toISOString() };
    const result = calculateZakat(payload);
    const entry = historyEntry('calc-1', result, new Date('2026-01-02T03:04:05Z'));
    assert.deepEqual({ ...entry, result: undefined }, {
        id: 'calc-1', category: 'money', year_type: 'islamic', created_at: '2026-01-02T03:04:05.000Z',
        total_zakat: '250.00', is_below_nisab: false, result: undefined,
    });
    assert.equal(entry.result, result);
});

test('below-nisab calculation is saved as nil in phone history', () => {
    const result = calculateZakat({ category: 'money', yearType: 'islamic', hasHawl: true, currency: 'INR', cash: '10', goldRate: '100',
        goldRateSource: 'manual', goldRateCheckedAt: new Date().toISOString() });
    const entry = historyEntry('calc-2', result);
    assert.equal(entry.is_below_nisab, true);
    assert.equal(entry.total_zakat, '0.00');
});
