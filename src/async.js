import { join, resolve } from 'path';
import { readdir, stat, lstat } from 'fs';
import { promisify } from 'util';

const toStats = promisify(stat);
const toLstat = promisify(lstat);
const toRead = promisify(readdir);

export async function totalist(dir, callback, pre='') {
	dir = resolve('.', dir);
	await toRead(dir).then(arr => {
		return Promise.all(
			arr.map(str => {
				let abs = join(dir, str);
				// `stat` follows symlinks; a broken link would reject and abort
				// the whole walk, so fall back to the link's own `lstat`.
				return toStats(abs).catch(() => toLstat(abs)).then(stats => {
					return stats.isDirectory()
						? totalist(abs, callback, join(pre, str))
						: callback(join(pre, str), abs, stats)
				});
			})
		);
	});
}
