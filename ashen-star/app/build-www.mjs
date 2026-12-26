// 게임 파일을 앱에 넣을 www/ 폴더로 모은다.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const f of ['index.html', 'js', 'assets']) cpSync(`../${f}`, `www/${f}`, { recursive: true });
