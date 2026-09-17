import { test } from 'uvu';
import * as assert from 'uvu/assert';
import { join, normalize } from 'path';
import { tmpdir } from 'os';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, unlinkSync, rmdirSync } from 'fs';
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


test('(async) usage :: symlink cycle', async () => {
	let dir = mkdtempSync(join(tmpdir(), 'totalist-async-'));
	let sub = join(dir, 'sub');
	mkdirSync(sub);
	writeFileSync(join(dir, 'file.txt'), 'hello');

	let hasSymlink = true;
	try {
		let type = process.platform === 'win32' ? 'junction' : 'dir';
		symlinkSync(dir, join(sub, 'loop'), type);
	} catch (err) {
		hasSymlink = false;
	}

	if (!hasSymlink) {
		unlinkSync(join(dir, 'file.txt'));
		rmdirSync(sub);
		rmdirSync(dir);
		return console.log('~> skipping, cannot create symlinks here');
	}

	// a directory that links back to an ancestor used to reject with ELOOP
	let names = [];
	await totalist(dir, (name) => {
		names.push(name);
	});

	assert.equal(names, ['file.txt']);

	unlinkSync(join(sub, 'loop'));
	unlinkSync(join(dir, 'file.txt'));
	rmdirSync(sub);
	rmdirSync(dir);
});

test.run();
