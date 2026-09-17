import { join, resolve } from 'path';
import { readdirSync, statSync } from 'fs';

export function totalist(dir, callback, pre='', seen) {
	dir = resolve('.', dir);

	if (!seen) {
		seen = new Set();
		let root = statSync(dir);
		seen.add(root.dev + ':' + root.ino);
	}

	let arr = readdirSync(dir);
	let i=0, abs, stats, key;
	for (; i < arr.length; i++) {
		abs = join(dir, arr[i]);
		stats = statSync(abs);
		if (!stats.isDirectory()) {
			callback(join(pre, arr[i]), abs, stats);
			continue;
		}
		key = stats.dev + ':' + stats.ino;
		if (seen.has(key)) continue; // symlink cycle, already visited
		seen.add(key);
		totalist(abs, callback, join(pre, arr[i]), seen);
	}
}
