import { test } from 'uvu';
import * as assert from 'uvu/assert';
import { join, normalize } from 'path';
import { mkdtempSync, symlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { totalist } from '../src/sync';

const fixtures = join(__dirname, 'fixtures');

test('exports', () => {
	assert.type(totalist, 'function');
});

test('usage :: relative', () => {
	let count = 0;
	let styles = [];
	let scripts = [];

	// +3 x 6
	totalist('test/fixtures', (name, abs, stats) => {
		count++;
		assert.not(stats.isDirectory(), 'file is not a directory');
		assert.ok(abs.startsWith(fixtures), '~> `abs` is absolute');
		assert.not(name.startsWith(fixtures), '~> `name` is NOT absolute');
		(/\.js$/.test(name) ? scripts : styles).push(name);
	});

	assert.is(count, 6, 'saw 6 files total');

	assert.equal(scripts, ['aaa/index.js', 'bbb/ccc/index.js', 'bbb/index.js'].map(normalize), 'script `name` values are expected');
	assert.equal(styles, ['aaa/index.css', 'bbb/ccc/index.css', 'bbb/index.css'].map(normalize), 'style `name` values are expected');
});


test('usage :: absolute', () => {
	let count = 0;
	let styles = [];
	let scripts = [];

	// +3 x 6
	totalist(fixtures, (name, abs, stats) => {
		count++;
		assert.not(stats.isDirectory(), 'file is not a directory');
		assert.ok(abs.startsWith(fixtures), '~> `abs` is absolute');
		assert.not(name.startsWith(fixtures), '~> `name` is NOT absolute');
		(/\.js$/.test(name) ? scripts : styles).push(name);
	});

	assert.is(count, 6, 'saw 6 files total');

	assert.equal(scripts, ['aaa/index.js', 'bbb/ccc/index.js', 'bbb/index.js'].map(normalize), 'script `name` values are expected');
	assert.equal(styles, ['aaa/index.css', 'bbb/ccc/index.css', 'bbb/index.css'].map(normalize), 'style `name` values are expected');
});


// Symlink creation may require privileges on Windows (in the CI matrix),
// so only register this test where it can run.
if (process.platform !== 'win32') {
	test('(sync) usage :: broken symlink', () => {
		const dir = mkdtempSync(join(tmpdir(), 'totalist-'));
		writeFileSync(join(dir, 'real.txt'), 'hi');
		symlinkSync(join(dir, 'missing.txt'), join(dir, 'broken.txt'));

		let names = [];
		let broken;
		totalist(dir, (name, abs, stats) => {
			names.push(name);
			if (name === 'broken.txt') broken = stats;
		});

		assert.equal(names.sort(), ['broken.txt', 'real.txt'], 'lists broken symlink instead of throwing');
		assert.ok(broken.isSymbolicLink(), 'broken symlink stats come from lstat');
	});
}

test.run();
