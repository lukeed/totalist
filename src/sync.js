import { join, resolve } from 'path';
import { readdirSync, statSync } from 'fs';

export function totalist(dir, callback, pre='', _visited=new Set) {
	dir = resolve('.', dir);
	if (_visited.has(dir)) return;
	_visited.add(dir);
	let arr = readdirSync(dir);
	let i=0, abs, stats;
	for (; i < arr.length; i++) {
		abs = join(dir, arr[i]);
		stats = statSync(abs);
		stats.isDirectory()
			? totalist(abs, callback, join(pre, arr[i]), _visited)
			: callback(join(pre, arr[i]), abs, stats);
	}
}
