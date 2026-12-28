# 잿빛별 이야기

전통 도트 롤플레잉 게임. 세계관, 그림, 음악은 모두 이 저장소의 코드로 만든 창작물이다.

- `index.html`, `js/`: 게임 본체 (외부 라이브러리 없음)
- `js/story.js` 지도와 대사 · `js/data.js` 능력치, 스킬, 장비 · `js/battle.js` 전투 · `js/gfx.js` 그림 · `js/audio.js` 음악 · `js/map.js` 지도 · `js/pad.js` 조작 단추 그림 · `js/fish.js` 낚시 · `js/intro.js` 여는 이야기(세계관) · `js/chapters.js` 챕터 선택(웹 시험용) · `js/shrine.js` 별그늘 사당(퍼즐 여섯 방) · `js/collect.js` 몬스터 도감, 별조각, 지워진 일기, 수집 메뉴 · `js/night.js` 별등 앞 밤 이야기 · `js/pal.js` 말랑이(펫), 별지기 일지, 바르도의 장사 · `story/novel.md` 이야기의 바탕이 되는 소설 · `js/icon.js` 물건 아이콘
- 2부(4~6장, 별의 탑)는 `js/story2.js` · `js/data2.js` · `js/gfx2.js`
- `js/side.js` 동료 이야기 네 편(던전, 보스, 전용 스킬) · `js/sets.js` 세트 장비 · `js/skillfx.js` 동료별 광역기 연출
- `js/people.js` 사람 도트와 초상화
- `test/defeat.js`: 전투에서 졌을 때의 화면과 스킬 성장
- `test/pet.js`: 말랑이(따라오기, 키우기, 물어 오기), 별지기 일지
- `test/battlefx.js`: 전투 곡, 스킬 외치기, 영향권 표시
- `app/`: iOS 앱 (Capacitor)
- `test/playthrough.js`: 봇이 처음부터 엔딩까지 완주 · `test/playthrough2.js`: 2부와 별의 탑 완주 · `test/gates.js`: 문을 돌아갈 수 없는지 · `test/intro.js`: 여는 이야기 · `test/fish.js`: 낚시 · `test/pad.js`: 조작 단추 · `test/shop.js`: 장비 판매 · `test/save.js`: 자동 저장과 이어하기 · `test/marks.js`: 느낌표 붙은 사람과 이야기하면 진행되는지 · `test/people.js`: 같은 인물이 겹치지 않는지 · `test/scenes.js`: 모든 장면을 화면에서 재생 · `test/collect.js`: 사당 퍼즐을 실제로 풀기, 수집품에 길이 닿는지, 도감과 상. 완주 시험에 `BAL=30`을 붙이면 보스마다 30번씩 싸워 승률을 잰다 · `test/side.js`: 동료 이야기 네 편을 끝까지, 세트 효과, 자동 MP 회복, 보스 예고 공격 · `test/icon.js`: 모든 물건에 아이콘이 있는지 · `test/overlap.js`: 화면 크기 네 가지로 모든 메뉴와 전투를 돌며 글자가 겹치거나 상자 밖으로 나가는 곳 찾기(`test/watch.js` 감시기, `scenes.js`도 함께 쓴다)

## App Store에 올리기 (맥 없이)

등록 내용과 스크린샷은 `store/`에 있다.

무료 앱에 하단 배너 광고 하나. 앱 내 구입이 없어서 유료 앱 계약과 세금 양식이 필요 없다.

1. 애드몹에서 iOS 앱과 배너 광고 단위를 만들고, 두 번호를 `app/ads.json`에 넣는다. 지금 값이 구글 시험용 번호(`3940256099942544`)면 시험 광고가 나오고, 그 빌드는 심사용으로 붙이지 않는다. 배너 크기도 여기 `size`에서 바꾼다(`ADAPTIVE_BANNER`, `BANNER`, `LARGE_BANNER`).
2. Apple Developer에서 번들 ID `com.wongiok.ashenstar`를 등록하고, App Store Connect에서 앱을 만든다.
3. App Store Connect의 사용자 및 액세스 → 통합에서 관리자 권한 API 키를 만들고, 이 저장소의 Settings → Secrets and variables → Actions에 `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`(파일 내용 전체)을 넣는다.
4. `app/build-number.txt`의 숫자를 올려 푸시하면 GitHub의 맥이 빌드하고 서명해서 App Store Connect에 올린다. 비밀값이 없으면 빌드만 한다.
5. TestFlight에서 추적 동의 창과 배너를 확인하고 심사를 낸다.

맥이 있으면 `cd app && npm ci && npm run open`으로 Xcode에서 직접 올려도 된다.

웹에는 광고가 없다.

글꼴: Galmuri (SIL Open Font License, `assets/OFL-Galmuri.txt`).
