import { join, resolve } from 'path';
import { readdir, stat } from 'fs';
import { promisify } from 'util';

const toStats = promisify(stat);
const toRead = promisify(readdir);

export async function totalist(dir, callback, pre='', seen) {
	dir = resolve('.', dir);

	if (!seen) {
		seen = new Set();
		let root = await toStats(dir);
		seen.add(root.dev + ':' + root.ino);
	}

	await toRead(dir).then(arr => {
		return Promise.all(
			arr.map(str => {
				let abs = join(dir, str);
				return toStats(abs).then(stats => {
					if (!stats.isDirectory()) {
						return callback(join(pre, str), abs, stats);
					}
					let key = stats.dev + ':' + stats.ino;
					if (seen.has(key)) return; // symlink cycle, already visited
					seen.add(key);
					return totalist(abs, callback, join(pre, str), seen);
				});
			})
		);
	});
}
