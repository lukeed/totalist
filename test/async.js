import { test } from 'uvu';
import * as assert from 'uvu/assert';
import { join, normalize } from 'path';
import { mkdtempSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { totalist } from '../src/async';

const fixtures = join(__dirname, 'fixtures');

test('(async) exports', () => {
	assert.type(totalist, 'function');
});


test('(async) usage :: relative', async () => {
	let count = 0;
	let styles = [];
	let scripts = [];

	// +3 x 6
	await totalist('test/fixtures', (name, abs, stats) => {
		count++;
		assert.not(stats.isDirectory(), 'file is not a directory');
		assert.ok(abs.startsWith(fixtures), '~> `abs` is absolute');
		assert.not(name.startsWith(fixtures), '~> `name` is NOT absolute');
		(/\.js$/.test(name) ? scripts : styles).push(name);
	});

	assert.is(count, 6, 'saw 6 files total');

	assert.equal(scripts.sort(), ['aaa/index.js', 'bbb/ccc/index.js', 'bbb/index.js'].map(normalize).sort(), 'script `name` values are expected');
	assert.equal(styles.sort(), ['aaa/index.css', 'bbb/ccc/index.css', 'bbb/index.css'].map(normalize).sort(), 'style `name` values are expected');
});


test('(async) usage :: absolute', async () => {
	let count = 0;
	let styles = [];
	let scripts = [];

	// +3 x 6
	await totalist(fixtures, (name, abs, stats) => {
		count++;
		assert.not(stats.isDirectory(), 'file is not a directory');
		assert.ok(abs.startsWith(fixtures), '~> `abs` is absolute');
		assert.not(name.startsWith(fixtures), '~> `name` is NOT absolute');
		(/\.js$/.test(name) ? scripts : styles).push(name);
	});

	assert.is(count, 6, 'saw 6 files total');

	assert.equal(scripts.sort(), ['aaa/index.js', 'bbb/ccc/index.js', 'bbb/index.js'].map(normalize).sort(), 'script `name` values are expected');
	assert.equal(styles.sort(), ['aaa/index.css', 'bbb/ccc/index.css', 'bbb/index.css'].map(normalize).sort(), 'style `name` values are expected');
});


// Symlink creation may require privileges on Windows (in the CI matrix),
// so only register this test where it can run.
if (process.platform !== 'win32') {
	test('(async) usage :: broken symlink', async () => {
		const dir = mkdtempSync(join(tmpdir(), 'totalist-'));
		writeFileSync(join(dir, 'real.txt'), 'hi');
		symlinkSync(join(dir, 'missing.txt'), join(dir, 'broken.txt'));

		let names = [];
		let broken;
		await totalist(dir, (name, abs, stats) => {
			names.push(name);
			if (name === 'broken.txt') broken = stats;
		});

		assert.equal(names.sort(), ['broken.txt', 'real.txt'], 'lists broken symlink instead of rejecting');
		assert.ok(broken.isSymbolicLink(), 'broken symlink stats come from lstat');
	});
}

test.run();
