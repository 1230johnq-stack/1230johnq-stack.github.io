// 게임 파일을 앱에 넣을 www/ 폴더로 모으고, ads.json 의 애드몹 번호를 게임과 Info.plist 에 넣는다.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const f of ['index.html', 'js', 'assets']) cpSync(`../${f}`, `www/${f}`, { recursive: true });
const { appId, banner, size } = JSON.parse(readFileSync('ads.json', 'utf8')), TEST = '3940256099942544', pub = s => /^ca-app-pub-(\d{16})[~/]\d{10}$/.exec(s)?.[1];
if (!/~/.test(appId) || !/\//.test(banner) || !pub(appId) || pub(appId) !== pub(banner)) throw new Error('ads.json: 앱 ID(~)와 광고 단위 ID(/)의 모양이 다르거나 계정이 서로 다름');
if (pub(appId) !== TEST && !readFileSync('../../app-ads.txt', 'utf8').includes(`pub-${pub(appId)},`)) throw new Error('ads.json 의 게시자 번호가 app-ads.txt 와 다름');
const cut = (s, re, v) => { if (!re.test(s)) throw new Error('넣을 자리를 못 찾음: ' + re); return s.replace(re, v); };
writeFileSync('www/index.html', cut(readFileSync('www/index.html', 'utf8'), /<script src="js\/pad\.js">/, `<script>window.ADS=${JSON.stringify({ banner, size })}</script>\n$&`));
const pl = 'ios/App/App/Info.plist'; writeFileSync(pl, cut(readFileSync(pl, 'utf8'), /(<key>GADApplicationIdentifier<\/key>\s*<string>)[^<]*/, '$1' + appId));
console.log(pub(appId) === TEST ? '광고: 구글 시험용 번호' : '광고: 실제 번호');
