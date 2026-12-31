import { join, resolve } from 'path';
import { readdirSync, statSync, lstatSync } from 'fs';

export function totalist(dir, callback, pre='') {
	dir = resolve('.', dir);
	let arr = readdirSync(dir);
	let i=0, abs, stats;
	for (; i < arr.length; i++) {
		abs = join(dir, arr[i]);
		try {
			stats = statSync(abs);
		} catch (err) {
			// `statSync` follows symlinks; a broken link would throw and abort
			// the whole walk, so fall back to the link's own `lstatSync`.
			stats = lstatSync(abs);
		}
		stats.isDirectory()
			? totalist(abs, callback, join(pre, arr[i]))
			: callback(join(pre, arr[i]), abs, stats);
	}
}
