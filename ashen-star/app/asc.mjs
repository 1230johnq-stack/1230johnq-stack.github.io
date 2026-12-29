// App Store Connect 에 필요한 것을 채운다. 저장소가 공개라 기록도 공개된다: 키, 팀 ID, 개인정보는 찍지 않는다.
import { createHash, createPrivateKey, sign } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
const { ASC_KEY_ID: kid = '', ASC_ISSUER_ID: iss = '', ASC_KEY_P8: p8 = '', GITHUB_OUTPUT } = process.env, ID = 'com.wongiok.ashenstar';
const say = (lv, s) => console.log(`::${lv}::${s}`), stop = s => { say('error', s); process.exit(1); };
const none = [['ASC_KEY_ID', kid], ['ASC_ISSUER_ID', iss], ['ASC_KEY_P8', p8]].filter(a => !a[1].trim()).map(a => a[0]); if (none.length) stop('비밀값 없음: ' + none.join(', '));
if (!/^[A-Z0-9]{10}$/.test(kid.trim())) stop('ASC_KEY_ID 모양이 다름 (영문 대문자와 숫자 10자)'); if (!/^[0-9a-f-]{36}$/i.test(iss.trim())) stop('ASC_ISSUER_ID 모양이 다름 (줄표가 든 36자)');
let key; try { key = createPrivateKey(p8.trim() + '\n'); } catch { stop('ASC_KEY_P8 을 읽을 수 없음 (BEGIN 줄부터 END 줄까지 모두 넣어야 함)'); }
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = () => { const t = Math.floor(Date.now() / 1000), h = b({ alg: 'ES256', kid: kid.trim(), typ: 'JWT' }) + '.' + b({ iss: iss.trim(), iat: t, exp: t + 900, aud: 'appstoreconnect-v1' }); return h + '.' + sign('sha256', Buffer.from(h), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url'); };
async function api(path, method = 'GET', data, included) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data !== undefined ? JSON.stringify({ data, included }) : undefined }), j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]} ${r.status} ` + (j.errors || []).flatMap(e => [e, ...Object.values(e.meta?.associatedErrors || {}).flat()]).map(e => `${e.code}: ${e.detail || e.title}`).join(' / ')); return j.data;
}
process.on('uncaughtException', e => stop(e.message));
let bid = (await api(`/v1/bundleIds?filter[identifier]=${ID}&limit=200`)).find(x => x.attributes.identifier === ID);
say('notice', '키 확인됨');
if (bid) say('notice', '번들 ID 이미 있음'); else { bid = await api('/v1/bundleIds', 'POST', { type: 'bundleIds', attributes: { identifier: ID, name: 'Ashen Star', platform: 'IOS' } }); say('notice', '번들 ID 등록함'); }
const team = bid.attributes.seedId; if (team) { console.log('::add-mask::' + team); if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `team=${team}\n`); }
const app = (await api(`/v1/apps?filter[bundleId]=${ID}`)).find(x => x.attributes.bundleId === ID);
say('notice', app ? '앱 등록되어 있음' : '앱 등록 필요: App Store Connect 에서 직접 만들어야 함');
if (!app || process.argv[2] === 'team') process.exit(0);

const rel = (type, id) => ({ data: { type, id } }), patch = (type, id, attributes, relationships) => api(`/v1/${type}/${id}`, 'PATCH', { type, id, ...(attributes && { attributes }), ...(relationships && { relationships }) });
// ── 심사 제출 ── 점검이 하나라도 어긋나면 내지 않는다
if (process.argv[2] === 'submit') {
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0], at = v.attributes, b = await api(`/v1/appStoreVersions/${v.id}/build`).catch(() => null), d = (await api(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`).catch(() => null))?.attributes || {}, now = readFileSync(new URL('build-number.txt', import.meta.url), 'utf8').trim();
  const av = await api(`/v1/apps/${app.id}/appAvailabilityV2`), T = (await api(`/v2/appAvailabilities/${av.id}/territoryAvailabilities?limit=200&include=territory`)).filter(x => x.attributes.available), where = x => x.relationships?.territory?.data?.id || JSON.parse(Buffer.from(x.id, 'base64')).t;
  const price = await api(`/v1/apps/${app.id}/appPriceSchedule`).catch(() => null);
  let ng = 0; const see = (n, ok, s) => { if (!ok) ng++; say(ok ? 'notice' : 'error', `${ok ? '맞음' : '막힘'} ${n}: ${s}`); };
  see('버전', at.versionString === '1.0.0' && ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'READY_FOR_REVIEW'].includes(at.appVersionState), `${at.versionString} ${at.appVersionState}, 출시 방식 ${at.releaseType}`);
  see('빌드', b?.attributes.version === now && b.attributes.processingState === 'VALID', b ? `${b.attributes.version} ${b.attributes.processingState}, 암호화 신고 ${b.attributes.usesNonExemptEncryption}` : '없음');
  see('심사 연락처', d.contactFirstName && d.contactLastName && d.contactPhone && d.contactEmail && d.notes, d.contactPhone ? '있음' : '없음');
  see('출시 국가', T.length === 1 && where(T[0]) === 'KOR', T.map(where).join(', ') + ' ' + T.map(x => (x.attributes.contentStatuses || []).join('+')).slice(0, 3).join(' '));
  see('가격', !!price, price ? '정해져 있음' : '없음');
  if (ng) stop('막힌 항목이 있어 제출하지 않음');
  const L = await api(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&limit=50`), busyS = L.find(x => /WAITING_FOR_REVIEW|IN_REVIEW|UNRESOLVED_ISSUES|CANCELING|COMPLETING/.test(x.attributes.state)); if (busyS) stop('이미 진행 중인 제출이 있음: ' + busyS.attributes.state);
  const sub = L.find(x => x.attributes.state === 'READY_FOR_REVIEW') || await api('/v1/reviewSubmissions', 'POST', { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', app.id) } });
  const items = await api(`/v1/reviewSubmissions/${sub.id}/items?limit=50`);
  if (!items.length) await api('/v1/reviewSubmissionItems', 'POST', { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', sub.id), appStoreVersion: rel('appStoreVersions', v.id) } }); else if (items.length > 1) stop('제출 묶음에 다른 항목이 섞여 있음');
  say('notice', '심사 항목 점검 통과'); await patch('reviewSubmissions', sub.id, { submitted: true });
  say('notice', '제출함: ' + (await api(`/v1/reviewSubmissions/${sub.id}`)).attributes.state + ', 버전 ' + (await api(`/v1/appStoreVersions/${v.id}`)).attributes.appVersionState); process.exit(0);
}

// ── TestFlight 점검 ── 누가 받을 수 있는지 보고, 아직 안 받은 테스터에게 초대를 다시 보낸다. 이메일과 이름은 찍지 않는다
if (process.argv[2] === 'beta') {
  for (const b of await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=5`)) { const d = await api(`/v1/builds/${b.id}/buildBetaDetail`).catch(e => ({ attributes: { internalBuildState: e.message } })); say('notice', `빌드 ${b.attributes.version} ${b.attributes.processingState}, 만료 ${b.attributes.expired}, 내부 ${d.attributes.internalBuildState}`); }
  const me = (await api('/v1/users?limit=200')).find(x => x.attributes.roles.includes('ACCOUNT_HOLDER')).attributes.username.toLowerCase();
  for (const g of await api(`/v1/apps/${app.id}/betaGroups?limit=50`)) {
    say('notice', `모둠 내부 ${g.attributes.isInternalGroup}, 모든 빌드 ${g.attributes.hasAccessToAllBuilds}, 빌드 ${(await api(`/v1/betaGroups/${g.id}/builds?limit=20`)).map(x => x.attributes.version)}`);
    for (const t of await api(`/v1/betaGroups/${g.id}/betaTesters?limit=20`)) { say('notice', `테스터 상태 ${t.attributes.state}, 초대 ${t.attributes.inviteType}, 계정 주인 메일과 같음 ${(t.attributes.email || '').toLowerCase() === me}`);
      if (!/INSTALLED/.test(t.attributes.state || '')) await api('/v1/betaTesterInvitations', 'POST', { type: 'betaTesterInvitations', relationships: { app: rel('apps', app.id), betaTester: rel('betaTesters', t.id) } }).then(() => say('notice', '초대 다시 보냄'), e => say('warning', '초대 못 보냄 ' + e.message.replace(/\S+@\S+/g, '…'))); }
  }
  process.exit(0);
}

// ── 심사 메모만 바꾸기 ── 심사 중이거나 반려된 뒤에도 다른 칸은 건드리지 않는다
if (process.argv[2] === 'notes') {
  const notes = readFileSync(new URL('../store/listing.md', import.meta.url), 'utf8').split('**심사 메모**')[1].split(/\n\*\*/)[0].trim(), v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0], d = await api(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`);
  say('notice', '버전 상태 ' + v.attributes.appVersionState); for (const x of await api(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&limit=20`)) say('notice', '제출 상태 ' + x.attributes.state + ', 항목 ' + (await api(`/v1/reviewSubmissions/${x.id}/items?limit=20`)).map(i => i.attributes.state));
  await patch('appStoreReviewDetails', d.id, { notes }); say('notice', '심사 메모 ' + ((await api(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`)).attributes.notes === notes ? '바뀜' : '안 바뀜')); process.exit(0);
}

// ── 등록 내용 ── store/listing.md 의 굵은 제목 아래 글을 그대로 쓴다
const md = readFileSync(new URL('../store/listing.md', import.meta.url), 'utf8'), part = h => md.split(`**${h}**`)[1].split(/\n\*\*/)[0].trim(), HOME = 'https://1230johnq-stack.github.io/ashen-star/';
let bad = 0; const step = async (n, f) => { try { const r = await f(); say('notice', n + ': ' + (r || '완료')); } catch (e) { bad++; say('error', n + ': ' + e.message); } };
await step('이름과 분류', async () => {
  const info = (await api(`/v1/apps/${app.id}/appInfos`)).find(x => !/READY_FOR_(SALE|DISTRIBUTION)|REPLACED/.test(x.attributes.state || x.attributes.appStoreState)), l = (await api(`/v1/appInfos/${info.id}/appInfoLocalizations`)).find(x => x.attributes.locale === 'ko');
  await patch('appInfoLocalizations', l.id, { subtitle: '추억의 도트 턴제 RPG', privacyPolicyUrl: HOME + 'privacy/' }); await patch('appInfos', info.id, null, { primaryCategory: rel('appCategories', 'GAMES'), primarySubcategoryOne: rel('appCategories', 'GAMES_ROLE_PLAYING'), primarySubcategoryTwo: rel('appCategories', 'GAMES_ADVENTURE') });
  const a = await api(`/v1/appInfos/${info.id}/ageRatingDeclaration`); console.log('연령 등급 항목', JSON.stringify(a.attributes)); return '「' + l.attributes.name + '」';
});
let loc; await step('소개 글과 키워드', async () => {
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0]; console.log('버전', v.attributes.versionString, v.attributes.appVersionState, v.attributes.releaseType); await patch('appStoreVersions', v.id, { versionString: '1.0.0' });
  loc = (await api(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).find(x => x.attributes.locale === 'ko'); await patch('appStoreVersionLocalizations', loc.id, { description: part('설명'), keywords: part('키워드'), promotionalText: part('프로모션 텍스트'), supportUrl: HOME + 'support/', marketingUrl: HOME + 'support/' });
});
for (const [kind, type] of [['iphone', 'APP_IPHONE_67'], ['ipad', 'APP_IPAD_PRO_3GEN_129']]) await step('스크린샷 ' + kind, async () => {
  let set = (await api(`/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets`)).find(x => x.attributes.screenshotDisplayType === type); set ||= await api('/v1/appScreenshotSets', 'POST', { type: 'appScreenshotSets', attributes: { screenshotDisplayType: type }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', loc.id) } });
  const have = (await api(`/v1/appScreenshotSets/${set.id}/appScreenshots`)).map(x => x.attributes.fileName); let n = 0;
  for (let i = 1; i <= 5; i++) { const fileName = `${kind}-${i}.png`; if (have.includes(fileName)) continue; const f = readFileSync(new URL('../store/' + fileName, import.meta.url)), s = await api('/v1/appScreenshots', 'POST', { type: 'appScreenshots', attributes: { fileName, fileSize: f.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', set.id) } });
    for (const o of s.attributes.uploadOperations) { const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: f.subarray(o.offset, o.offset + o.length) }); if (!r.ok) throw new Error(fileName + ' 올리기 ' + r.status); }
    await patch('appScreenshots', s.id, { uploaded: true, sourceFileChecksum: createHash('md5').update(f).digest('hex') }); n++; } return `${n}장 올림, 이미 있던 것 ${have.length}장`;
});
// ── 가격, 국가, 등급, 심사 자료 ──
const link = (type, ids) => ({ data: ids.map(id => ({ type, id })) }), KOR = rel('territories', 'KOR'), won = p => +p.attributes.customerPrice;
await step('앱 가격', async () => {
  const p = (await api(`/v1/apps/${app.id}/appPricePoints?filter[territory]=KOR&limit=200`)).find(x => won(x) === 0);
  await api('/v1/appPriceSchedules', 'POST', { type: 'appPriceSchedules', relationships: { app: rel('apps', app.id), baseTerritory: KOR, manualPrices: link('appPrices', ['${a}']) } }, [{ type: 'appPrices', id: '${a}', attributes: { startDate: null }, relationships: { appPricePoint: rel('appPricePoints', p.id) } }]); return '무료';
});
await step('앱 출시 국가', async () => {
  if (await api(`/v1/apps/${app.id}/appAvailabilityV2`).catch(() => null)) return '이미 정해져 있음';
  const all = (await api('/v1/territories?limit=200')).map(x => x.id);
  await api('/v2/appAvailabilities', 'POST', { type: 'appAvailabilities', attributes: { availableInNewTerritories: false }, relationships: { app: rel('apps', app.id), territoryAvailabilities: link('territoryAvailabilities', all.map(t => '${' + t + '}')) } }, all.map(t => ({ type: 'territoryAvailabilities', id: '${' + t + '}', attributes: { available: t === 'KOR' }, relationships: { territory: rel('territories', t) } }))); return '한국';
});
await step('연령 등급', async () => {
  const info = (await api(`/v1/apps/${app.id}/appInfos`)).find(x => !/READY_FOR_(SALE|DISTRIBUTION)|REPLACED/.test(x.attributes.state || x.attributes.appStoreState)), a = await api(`/v1/appInfos/${info.id}/ageRatingDeclaration`), v = {};
  v.advertising = true; for (const k of ['gambling', 'healthOrWellnessTopics', 'lootBox', 'messagingAndChat', 'parentalControls', 'ageAssurance', 'socialMedia', 'socialMediaAgeRestricted', 'sharedLocation', 'datingAndRelationships', 'unrestrictedWebAccess', 'userGeneratedContent']) v[k] = false;
  for (const k of ['alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'gunsOrOtherWeapons', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor', 'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'horrorOrFearThemes', 'matureOrSuggestiveThemes', 'violenceRealisticProlongedGraphicOrSadistic', 'violenceRealistic']) v[k] = 'NONE';
  v.violenceCartoonOrFantasy = 'FREQUENT'; await patch('ageRatingDeclarations', a.id, v); const n = (await api(`/v1/apps/${app.id}/appInfos`)).find(x => x.id === info.id).attributes; return `Apple ${n.appStoreAgeRating}, 한국 ${n.koreaAgeRating}`;
});
await step('제3자 콘텐츠', () => patch('apps', app.id, { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' }).then(() => '없음'));
let me; await step('저작권', async () => { me = (await api('/v1/users?limit=200')).find(x => x.attributes.roles.includes('ACCOUNT_HOLDER')).attributes; const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0]; await patch('appStoreVersions', v.id, { copyright: `2026 ${me.lastName}${/[가-힣]/.test(me.lastName) ? '' : ' '}${me.firstName}` }); });
const now = readFileSync(new URL('build-number.txt', import.meta.url), 'utf8').trim(), test = readFileSync(new URL('ads.json', import.meta.url), 'utf8').includes('3940256099942544');
await step('빌드 연결', async () => {
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0], put = data => api(`/v1/appStoreVersions/${v.id}/relationships/build`, 'PATCH', data);
  if (test) { await put(null); return '시험 광고 빌드라 심사용으로 붙이지 않음 (예전 빌드도 뗌)'; }
  const b = (await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=10`)).find(x => x.attributes.version === now && x.attributes.processingState === 'VALID'); if (!b) return `빌드 ${now} 처리 중. 끝나면 다시 돌려야 함`;
  await put({ type: 'builds', id: b.id }); return '빌드 ' + now;
});
await step('심사 메모', async () => {
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0], t = 'appStoreReviewDetails', at = { notes: part('심사 메모'), demoAccountRequired: false }, d = await api(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`).catch(() => null);
  if (d && !d.attributes.contactPhone) return (d.attributes.notes ? '메모는 있음' : '메모 없음') + ', 심사 연락처를 직접 넣은 뒤에야 고칠 수 있음';
  if (d) await patch(t, d.id, at); else await api('/v1/' + t, 'POST', { type: t, attributes: at, relationships: { appStoreVersion: rel('appStoreVersions', v.id) } }); const c = d?.attributes || {}; return c.contactPhone && c.contactEmail ? '완료, 연락처 있음' : '완료, 연락처는 아직 없음';
});
await step('TestFlight', async () => {
  let g = (await api(`/v1/apps/${app.id}/betaGroups?limit=50`)).find(x => x.attributes.isInternalGroup); g ||= await api('/v1/betaGroups', 'POST', { type: 'betaGroups', attributes: { name: '내부 테스트', isInternalGroup: true, hasAccessToAllBuilds: true }, relationships: { app: rel('apps', app.id) } });
  if ((await api(`/v1/betaGroups/${g.id}/betaTesters?limit=10`)).length) return '테스터 이미 있음';
  await api('/v1/betaTesters', 'POST', { type: 'betaTesters', attributes: { email: me.username, firstName: me.firstName, lastName: me.lastName }, relationships: { betaGroups: link('betaGroups', [g.id]) } }); return '계정 주인 초대함';
});
await step('올라온 빌드', async () => (await api(`/v1/builds?filter[app]=${app.id}&limit=5`)).map(x => x.attributes.version + ' ' + x.attributes.processingState).join(', ') || '아직 없음');
process.exit(bad ? 1 : 0);
