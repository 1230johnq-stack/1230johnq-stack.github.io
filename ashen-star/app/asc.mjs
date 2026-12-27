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
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data && JSON.stringify({ data, included }) }), j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]} ${r.status} ` + (j.errors || []).map(e => `${e.code}: ${e.detail || e.title}`).join(' / ')); return j.data;
}
process.on('uncaughtException', e => stop(e.message));
let bid = (await api(`/v1/bundleIds?filter[identifier]=${ID}&limit=200`)).find(x => x.attributes.identifier === ID);
say('notice', '키 확인됨');
if (bid) say('notice', '번들 ID 이미 있음'); else { bid = await api('/v1/bundleIds', 'POST', { type: 'bundleIds', attributes: { identifier: ID, name: 'Ashen Star', platform: 'IOS' } }); say('notice', '번들 ID 등록함'); }
const team = bid.attributes.seedId; if (team) { console.log('::add-mask::' + team); if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `team=${team}\n`); }
const app = (await api(`/v1/apps?filter[bundleId]=${ID}`)).find(x => x.attributes.bundleId === ID);
say('notice', app ? '앱 등록되어 있음' : '앱 등록 필요: App Store Connect 에서 직접 만들어야 함');
if (!app || process.argv[2] === 'team') process.exit(0);

// ── 등록 내용 ── store/listing.md 의 굵은 제목 아래 글을 그대로 쓴다
const md = readFileSync(new URL('../store/listing.md', import.meta.url), 'utf8'), part = h => md.split(`**${h}**`)[1].split(/\n\*\*/)[0].trim(), HOME = 'https://1230johnq-stack.github.io/ashen-star/';
let bad = 0; const step = async (n, f) => { try { const r = await f(); say('notice', n + ': ' + (r || '완료')); } catch (e) { bad++; say('error', n + ': ' + e.message); } };
const rel = (type, id) => ({ data: { type, id } }), patch = (type, id, attributes, relationships) => api(`/v1/${type}/${id}`, 'PATCH', { type, id, ...(attributes && { attributes }), ...(relationships && { relationships }) });
await step('이름과 분류', async () => {
  const info = (await api(`/v1/apps/${app.id}/appInfos`)).find(x => !/READY_FOR_(SALE|DISTRIBUTION)|REPLACED/.test(x.attributes.state || x.attributes.appStoreState)), l = (await api(`/v1/appInfos/${info.id}/appInfoLocalizations`)).find(x => x.attributes.locale === 'ko');
  await patch('appInfoLocalizations', l.id, { subtitle: '추억의 도트 턴제 RPG', privacyPolicyUrl: HOME + 'privacy/' }); await patch('appInfos', info.id, null, { primaryCategory: rel('appCategories', 'GAMES'), primarySubcategoryOne: rel('appCategories', 'GAMES_ROLE_PLAYING'), primarySubcategoryTwo: rel('appCategories', 'GAMES_ADVENTURE') });
  const a = await api(`/v1/appInfos/${info.id}/ageRatingDeclaration`); console.log('연령 등급 항목', JSON.stringify(a.attributes)); return '「' + l.attributes.name + '」';
});
let loc; await step('소개 글과 키워드', async () => {
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0]; console.log('버전', JSON.stringify(v.attributes)); await patch('appStoreVersions', v.id, { versionString: '1.0.0' });
  loc = (await api(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).find(x => x.attributes.locale === 'ko'); await patch('appStoreVersionLocalizations', loc.id, { description: part('설명'), keywords: part('키워드'), promotionalText: part('프로모션 텍스트'), supportUrl: HOME + 'support/' });
});
for (const [kind, type] of [['iphone', 'APP_IPHONE_67'], ['ipad', 'APP_IPAD_PRO_3GEN_129']]) await step('스크린샷 ' + kind, async () => {
  let set = (await api(`/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets`)).find(x => x.attributes.screenshotDisplayType === type); set ||= await api('/v1/appScreenshotSets', 'POST', { type: 'appScreenshotSets', attributes: { screenshotDisplayType: type }, relationships: { appStoreVersionLocalization: rel('appStoreVersionLocalizations', loc.id) } });
  const have = (await api(`/v1/appScreenshotSets/${set.id}/appScreenshots`)).map(x => x.attributes.fileName); let n = 0;
  for (let i = 1; i <= 5; i++) { const fileName = `${kind}-${i}.png`; if (have.includes(fileName)) continue; const f = readFileSync(new URL('../store/' + fileName, import.meta.url)), s = await api('/v1/appScreenshots', 'POST', { type: 'appScreenshots', attributes: { fileName, fileSize: f.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', set.id) } });
    for (const o of s.attributes.uploadOperations) { const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: f.subarray(o.offset, o.offset + o.length) }); if (!r.ok) throw new Error(fileName + ' 올리기 ' + r.status); }
    await patch('appScreenshots', s.id, { uploaded: true, sourceFileChecksum: createHash('md5').update(f).digest('hex') }); n++; } return `${n}장 올림, 이미 있던 것 ${have.length}장`;
});
await step('앱 내 구입', async () => {
  const productId = ID + '.full'; let p = (await api(`/v1/apps/${app.id}/inAppPurchasesV2?limit=200`)).find(x => x.attributes.productId === productId), made = !p;
  p ||= await api('/v2/inAppPurchases', 'POST', { type: 'inAppPurchases', attributes: { name: 'Full Version', productId, inAppPurchaseType: 'NON_CONSUMABLE', reviewNote: part('심사 메모') }, relationships: { app: rel('apps', app.id) } });
  if (!(await api(`/v2/inAppPurchases/${p.id}/inAppPurchaseLocalizations`)).some(x => x.attributes.locale === 'ko')) await api('/v1/inAppPurchaseLocalizations', 'POST', { type: 'inAppPurchaseLocalizations', attributes: { locale: 'ko', name: '유료 버전', description: '챕터 2부터 6까지와 별의 탑을 모두 엽니다' }, relationships: { inAppPurchaseV2: rel('inAppPurchases', p.id) } }); return made ? '만듦' : '이미 있음';
});
// ── 가격, 국가, 등급, 심사 자료 ──
const link = (type, ids) => ({ data: ids.map(id => ({ type, id })) }), KOR = rel('territories', 'KOR'), won = p => +p.attributes.customerPrice;
const iap = (await api(`/v1/apps/${app.id}/inAppPurchasesV2?limit=200`)).find(x => x.attributes.productId === ID + '.full');
await step('유료 버전 가격', async () => {
  const pts = (await api(`/v2/inAppPurchases/${iap.id}/pricePoints?filter[territory]=KOR&limit=8000`)).sort((x, y) => won(x) - won(y)), p = pts.find(x => won(x) >= 1000); console.log('고를 수 있는 가격', pts.slice(0, 14).map(won).join(' '));
  await api('/v1/inAppPurchasePriceSchedules', 'POST', { type: 'inAppPurchasePriceSchedules', relationships: { inAppPurchase: rel('inAppPurchases', iap.id), baseTerritory: KOR, manualPrices: link('inAppPurchasePrices', ['${p}']) } }, [{ type: 'inAppPurchasePrices', id: '${p}', attributes: { startDate: null }, relationships: { inAppPurchaseV2: rel('inAppPurchases', iap.id), inAppPurchasePricePoint: rel('inAppPurchasePricePoints', p.id) } }]); return won(p) + '원';
});
await step('유료 버전 판매 국가', async () => { await api('/v1/inAppPurchaseAvailabilities', 'POST', { type: 'inAppPurchaseAvailabilities', attributes: { availableInNewTerritories: false }, relationships: { inAppPurchase: rel('inAppPurchases', iap.id), availableTerritories: link('territories', ['KOR']) } }); return '한국'; });
await step('구매 화면 사진', async () => {
  const old = await api(`/v2/inAppPurchases/${iap.id}/appStoreReviewScreenshot`).catch(() => null); if (old) return '이미 있음';
  const f = readFileSync(new URL('../store/iap-review.png', import.meta.url)), t = 'inAppPurchaseAppStoreReviewScreenshots', s = await api('/v1/' + t, 'POST', { type: t, attributes: { fileName: 'iap-review.png', fileSize: f.length }, relationships: { inAppPurchaseV2: rel('inAppPurchases', iap.id) } });
  for (const o of s.attributes.uploadOperations) { const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map(h => [h.name, h.value])), body: f.subarray(o.offset, o.offset + o.length) }); if (!r.ok) throw new Error('올리기 ' + r.status); }
  await patch(t, s.id, { uploaded: true, sourceFileChecksum: createHash('md5').update(f).digest('hex') });
});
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
  for (const k of ['advertising', 'gambling', 'healthOrWellnessTopics', 'lootBox', 'messagingAndChat', 'parentalControls', 'ageAssurance', 'socialMedia', 'socialMediaAgeRestricted', 'sharedLocation', 'datingAndRelationships', 'unrestrictedWebAccess', 'userGeneratedContent']) v[k] = false;
  for (const k of ['alcoholTobaccoOrDrugUseOrReferences', 'contests', 'gamblingSimulated', 'gunsOrOtherWeapons', 'medicalOrTreatmentInformation', 'profanityOrCrudeHumor', 'sexualContentGraphicAndNudity', 'sexualContentOrNudity', 'horrorOrFearThemes', 'matureOrSuggestiveThemes', 'violenceRealisticProlongedGraphicOrSadistic', 'violenceRealistic']) v[k] = 'NONE';
  v.violenceCartoonOrFantasy = 'FREQUENT'; await patch('ageRatingDeclarations', a.id, v); const n = (await api(`/v1/apps/${app.id}/appInfos`)).find(x => x.id === info.id).attributes; return `Apple ${n.appStoreAgeRating}, 한국 ${n.koreaAgeRating}`;
});
await step('제3자 콘텐츠', () => patch('apps', app.id, { contentRightsDeclaration: 'DOES_NOT_USE_THIRD_PARTY_CONTENT' }).then(() => '없음'));
let me; await step('저작권', async () => { me = (await api('/v1/users?limit=200')).find(x => x.attributes.roles.includes('ACCOUNT_HOLDER')).attributes; const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0]; await patch('appStoreVersions', v.id, { copyright: `2026 ${me.lastName}${/[가-힣]/.test(me.lastName) ? '' : ' '}${me.firstName}` }); });
await step('빌드 연결', async () => {
  const b = (await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=5`)).find(x => x.attributes.processingState === 'VALID'); if (!b) return '처리 끝난 빌드 없음';
  const v = (await api(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS`))[0]; await patch('appStoreVersions', v.id, null, { build: rel('builds', b.id) }); return '빌드 ' + b.attributes.version;
});
await step('TestFlight', async () => {
  let g = (await api(`/v1/apps/${app.id}/betaGroups?limit=50`)).find(x => x.attributes.isInternalGroup); g ||= await api('/v1/betaGroups', 'POST', { type: 'betaGroups', attributes: { name: '내부 테스트', isInternalGroup: true, hasAccessToAllBuilds: true }, relationships: { app: rel('apps', app.id) } });
  if ((await api(`/v1/betaGroups/${g.id}/betaTesters?limit=10`)).length) return '테스터 이미 있음';
  await api('/v1/betaTesters', 'POST', { type: 'betaTesters', attributes: { email: me.username, firstName: me.firstName, lastName: me.lastName }, relationships: { betaGroups: link('betaGroups', [g.id]) } }); return '계정 주인 초대함';
});
await step('유료 버전 상태', async () => (await api(`/v2/inAppPurchases/${iap.id}`)).attributes.state);
await step('올라온 빌드', async () => (await api(`/v1/builds?filter[app]=${app.id}&limit=5`)).map(x => x.attributes.version + ' ' + x.attributes.processingState).join(', ') || '아직 없음');
process.exit(bad ? 1 : 0);
