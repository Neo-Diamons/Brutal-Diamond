import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

import { ROOT } from './public-api.ts';

const OUTPUT = join(ROOT, 'src/primitives/video/testing/sample-clip.webm');

const result = spawnSync(
	'ffmpeg',
	[
		...['-v', 'error', '-y'],
		...['-f', 'lavfi', '-i', 'testsrc2=size=160x90:rate=10:duration=4'],
		...['-f', 'lavfi', '-i', 'sine=frequency=440:sample_rate=48000:duration=4'],
		...['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '56', '-pix_fmt', 'yuv420p'],
		...['-c:a', 'libopus', '-b:a', '16k', '-map_metadata', '-1', '-fflags', '+bitexact'],
		...['-flags:v', '+bitexact', '-flags:a', '+bitexact'],
		OUTPUT
	],
	{ stdio: 'inherit' }
);

process.exit(result.status ?? 1);
