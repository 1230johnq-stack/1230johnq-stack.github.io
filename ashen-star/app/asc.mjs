// App Store Connect 에 필요한 것을 채운다. 저장소가 공개라 기록도 공개된다: 키, 팀 ID, 개인정보는 찍지 않는다.
import { createPrivateKey, sign } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const { ASC_KEY_ID: kid = '', ASC_ISSUER_ID: iss = '', ASC_KEY_P8: p8 = '', GITHUB_OUTPUT } = process.env, ID = 'com.wongiok.ashenstar';
const say = (lv, s) => console.log(`::${lv}::${s}`), stop = s => { say('error', s); process.exit(1); };
const none = [['ASC_KEY_ID', kid], ['ASC_ISSUER_ID', iss], ['ASC_KEY_P8', p8]].filter(a => !a[1].trim()).map(a => a[0]); if (none.length) stop('비밀값 없음: ' + none.join(', '));
if (!/^[A-Z0-9]{10}$/.test(kid.trim())) stop('ASC_KEY_ID 모양이 다름 (영문 대문자와 숫자 10자)'); if (!/^[0-9a-f-]{36}$/i.test(iss.trim())) stop('ASC_ISSUER_ID 모양이 다름 (줄표가 든 36자)');
let key; try { key = createPrivateKey(p8.trim() + '\n'); } catch { stop('ASC_KEY_P8 을 읽을 수 없음 (BEGIN 줄부터 END 줄까지 모두 넣어야 함)'); }
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = () => { const t = Math.floor(Date.now() / 1000), h = b({ alg: 'ES256', kid: kid.trim(), typ: 'JWT' }) + '.' + b({ iss: iss.trim(), iat: t, exp: t + 900, aud: 'appstoreconnect-v1' }); return h + '.' + sign('sha256', Buffer.from(h), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
async function api(path, method = 'GET', data) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data && JSON.stringify({ data }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) stop(`${method} ${path.split('?')[0]} ${r.status} ` + (j.errors || []).map(e => `${e.code}: ${e.title}`).join(' / ')); return j.data;
}
let bid = (await api(`/v1/bundleIds?filter[identifier]=${ID}&limit=200`)).find(x => x.attributes.identifier === ID);
say('notice', '키 확인됨');
if (bid) say('notice', '번들 ID 이미 있음'); else { bid = await api('/v1/bundleIds', 'POST', { type: 'bundleIds', attributes: { identifier: ID, name: 'Ashen Star', platform: 'IOS' } }); say('notice', '번들 ID 등록함'); }
const team = bid.attributes.seedId; if (team) { console.log('::add-mask::' + team); if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `team=${team}\n`); }
const app = (await api(`/v1/apps?filter[bundleId]=${ID}`)).find(x => x.attributes.bundleId === ID);
say('notice', app ? '앱 등록되어 있음' : '앱 등록 필요: App Store Connect 에서 직접 만들어야 함');
