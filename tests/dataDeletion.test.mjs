import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DiskStorage } from './helpers/diskStorage.mjs';
import { createDataDeletion, DELETION_JOURNAL_KEY } from '../src/services/dataDeletion.mjs';
function setup(t, deleteCloud = () => { throw new Error('Unexpected cloud request'); }) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'muslimplus-deletion-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    for (const name of ['journal', 'data', 'reminders']) fs.mkdirSync(path.join(root, name));
    const journal = new DiskStorage(path.join(root, 'journal'));
    const data = new DiskStorage(path.join(root, 'data'));
    const reminders = new DiskStorage(path.join(root, 'reminders'));
    data.setItem('private-record', 'existing personal data'); reminders.setItem('alarm', 'scheduled');
    const deps = { journal, deleteCloud, cleanupReminders: async () => reminders.clear(), clearLocal: async () => data.clear() };
    return { root, journal, data, reminders, deps, service: createDataDeletion(deps) };
}
test('local deletion clears data and reminders; repeated resume does nothing', async t => {
    const { service, data, journal, reminders } = setup(t);
    await service.start(); await service.resume();
    assert.equal(data.length, 0); assert.equal(journal.length, 0); assert.equal(reminders.length, 0);
});
test('journal write failure prevents deletion of personal data', async t => {
    const { root, journal, data, service } = setup(t);
    fs.renameSync(journal.directory, path.join(root, 'offline'));
    await assert.rejects(service.start(), { code: 'ENOENT' });
    assert.equal(data.getItem('private-record'), 'existing personal data');
});
test('corrupted progress prevents unconfirmed cleanup', async t => {
    const { journal, service, data } = setup(t);
    journal.setItem(DELETION_JOURNAL_KEY, '{broken');
    await assert.rejects(service.resume());
    assert.equal(data.length, 1);
});
test('switching accounts cannot authorize another cloud deletion on retry', async t => {
    const seenTokens = [];
    const { service, data } = setup(t, async token => { seenTokens.push(token); throw new Error('No receipt'); });
    await assert.rejects(service.start('original-session', 'a@example.test'), /No receipt/);
    await assert.rejects(service.resume('different-session', 'b@example.test'), /No receipt/);
    assert.deepEqual(seenTokens, ['original-session', undefined]);
    assert.equal(data.length, 1);
});
test('interrupted reminder cleanup resumes after reopening', async t => {
    const { root, reminders, journal, data, service, deps } = setup(t);
    fs.renameSync(reminders.directory, path.join(root, 'offline'));
    await assert.rejects(service.start());
    assert.equal(data.length, 1);
    assert.equal(JSON.parse(journal.getItem(DELETION_JOURNAL_KEY)).stage, 'local');
    fs.renameSync(path.join(root, 'offline'), reminders.directory);
    await createDataDeletion(deps).resume();
    assert.equal(data.length, 0); assert.equal(journal.length, 0);
});
