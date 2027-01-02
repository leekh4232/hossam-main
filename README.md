# hossam.kr

강사이자 개발자 이광호를 소개하는 한 페이지 사이트와 앱·스킬의 카드 목록과 소개 페이지, Slidev 테마 매뉴얼임. 배포할 때 빌드하지 않는 정적 파일이며, `index.html`을 고치면 그대로 반영됨. `skills/`와 `apps/index.html`은 스크립트로 만든 HTML을 함께 커밋함

## 파일 구성

- `index.html`: 열 화면으로 된 본문. 스킬 화면의 목록은 스크립트가 채우므로 직접 고치지 않음
- `404.html`: 없는 주소로 들어왔을 때의 안내
- `apps.json`: 첫 페이지의 앱 화면과 앱 카드 페이지가 함께 읽는 앱 목록
- `skills.json`: 스킬 목록과 소개 글. 아래 「스킬 소개 페이지」 참고
- `.github/scripts/build_pages.py`: 앱 카드 페이지의 틀과, `skills.json`으로 `skills/`의 HTML, 첫 페이지의 스킬 화면, `sitemap.xml`의 스킬 주소를 만드는 스크립트
- `videos.json`: 유튜브 화면에 보이는 최신 영상 4개. 자동으로 갱신하므로 직접 고치지 않음
- `.github/workflows/videos.yml`, `.github/scripts/update_videos.py`: `videos.json`을 갱신하는 예약 작업
- `assets/style.css`, `assets/script.js`: 모양과 화면 넘기기
- `assets/apps.js`: `apps.json`을 읽어 앱 화면과 앱 개수를 채우는 코드
- `assets/videos.js`: `videos.json`을 읽어 유튜브 화면을 채우는 코드
- `assets/lists.js`: 목록을 그리는 코드들이 함께 쓰는 도구와 앱 카드, 앱 정렬 규칙. 그 코드들보다 먼저 불러야 함
- `assets/app-cards.js`, `assets/skills.js`: 앱 카드 페이지를 그리는 코드와, 첫 페이지와 스킬 페이지에서 스킬을 분류별로 가려 보여 주는 코드
- `assets/pages.css`: 앱 카드 페이지와 스킬 페이지의 배치. 색과 글자는 `assets/style.css`를 함께 씀
- `assets/photos/`: 화면을 채우는 그림 5장(캐릭터를 실사 배경에 합성함)과 연혁의 배경 사진 2장(`career-`로 시작)
- `assets/apps/`: 앱마다 한 장인 카드 그림(JPG)
- `assets/og.jpg`: 링크를 공유할 때 보이는 그림(1200x630). 첫 화면의 캐릭터 그림을 잘라 만듦
- `apps/`: 앱마다 한 폴더인 소개 페이지와 사용법. 아래 「앱 소개 페이지」 참고
- `slidev-themes/`: Slidev 테마의 소개 페이지, 테마별 매뉴얼, 컴포넌트 갤러리. 아래 「Slidev Themes」 참고
- `skills/`: 스킬 카드 페이지와 스킬마다 한 폴더인 소개 페이지. 스크립트가 만들므로 직접 고치지 않음
- `favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`: 사이트 아이콘
- `robots.txt`, `sitemap.xml`: 검색 엔진 안내

## 그림 교체

`assets/photos/`에 같은 이름의 파일로 덮어씀. 칸에 맞춰 가장자리가 잘리므로 얼굴 위치가 달라지면 함께 맞춰야 함

- 크기: `index.html`에서 해당 그림의 `width`, `height`, `alt` 수정
- 위치: `assets/style.css`에서 해당 그림의 `object-position` 수정
- 형식: WebP. 변환 예시는 `cwebp -q 88 -metadata none 원본.png -o hero.webp`
- 위치 정보: 위 예시의 `-metadata none`으로 촬영 위치 등 파일 속 정보 제거

## 앱 추가와 삭제

`apps.json` 한 곳만 고쳐 push하면 첫 페이지의 앱 화면과 [앱 카드 페이지](https://hossam.kr/apps/)에 함께 반영됨. 본문의 앱 개수도 목록에서 세어 채우므로 `index.html`은 고치지 않음

반영까지는 GitHub Pages 배포에 보통 1~2분, 앞서 저장된 사본이 남아 있으면 최대 10분쯤 더 걸림. 그 뒤 화면을 새로 열면 보임

### 항목의 필드

두 곳 모두 말랑말랑 AI 스튜디오(`studio`인 앱)와 말랑말랑 Apps(`mallang`인 앱)를 앞의 별도 구역에 `apps.json`에 적은 순서로 보이고, 나머지 앱은 그다음 Hossam Apps 구역에 보임. 나머지 앱은 최신 업데이트순이 기본이고, 화면의 단추로 출시일순과 이름순으로 바꿀 수 있음. 날짜가 없는 앱은 날짜순에서 맨 뒤에 오고, 날짜가 같으면 이름순임. 말랑말랑 Lecture 스튜디오가 항상 첫 번째임(2026-12-31 주인 지시). 첫 페이지와 앱 카드 페이지의 카드는 같고, 첫 페이지는 넓은 창에서 한 줄에 세 개씩 보임. 휴대폰 너비(640px 이하)의 첫 페이지는 Hossam Apps와 스킬을 네 개씩만 보이고 「더 보기」로 나머지를 펼침. 정렬 규칙은 `assets/lists.js`의 `orders`에 있음

주소는 모두 `https://`로 시작하는 전체 주소로 적음

| 필드 | 필수 | 뜻 |
| --- | --- | --- |
| `name` | 예 | 앱 이름 |
| `tagline` | 예 | 이름 아래의 짧은 부제 |
| `status` | 아니요 | 「준비 중」 같은 상태. 부제 뒤 괄호 안에 보임 |
| `summary` | 예 | 소개 글. 164자를 넘지 않는 것이 원칙 |
| `studio` | 아니요 | `true`면 말랑말랑 AI 스튜디오 구역에 적은 순서대로 보임 |
| `mallang` | 아니요 | `true`면 말랑말랑 Apps 구역에 적은 순서대로 보임 |
| `platforms` | 예 | 쓸 수 있는 환경의 배열 |
| `ai` | 아니요 | AI와 연결하는 방식 |
| `released`, `updated` | 아니요 | 공개일과 수정일(YYYY-MM-DD). 정렬에 씀 |
| `url` | 예 | 앱 소개 페이지 주소 |
| `image` | 예 | 카드 그림 주소 |
| `sites` | 아니요 | 첫 페이지의 앱 화면에서 뺄 앱에만 `["blog"]`로 적음. `"hossam.kr"`이 들어 있거나 필드가 없으면 첫 페이지에도 보임. 앱 카드 페이지에는 이 값과 관계없이 모든 앱이 보임 |

### 앱 그림

- 카드 그림(`image`): 1600x840
- 저장 위치: `assets/apps/`

## 앱 소개 페이지

`apps/<앱 저장소 이름>/`이 `https://hossam.kr/apps/<앱 저장소 이름>/`으로 공개됨. 2026-12-26에 앱 저장소의 `docs/`(Lecture Studio는 `gh-pages` 가지)에서 옮겨 왔으며, 이제 원본은 이 폴더임. 앱 저장소에는 README의 그림과 개발 문서만 남아 있음

- `apps/index.html`: 모든 앱의 카드 페이지(`https://hossam.kr/apps/`). 화면을 열 때 `apps.json`을 읽어 그리므로 앱을 더하거나 뺄 때 고치지 않음. 틀과 글은 `.github/scripts/build_pages.py`에서 고치고 실행함
- `apps/mallang/`: 말랑말랑 AI 스튜디오의 공통 모양(`mallang.css`)과 예시 페이지(`sample.html`). 여섯 프로그램의 소개 페이지가 함께 씀. 모던하고 차분하게 쓰고 유아틱한 장식은 넣지 않음. 앱 화면은 실제 앱을 찍은 것만 쓰고, 단추나 기능을 줄여 다시 그리지 않음
- `apps/mallang-<프로그램>-studio/`: 말랑말랑 AI 스튜디오의 소개 페이지. 폴더 이름이 앱 저장소 이름(`hossam-<프로그램>-studio`)과 다름. `apps/hossam-<프로그램>-studio/`는 이 폴더로 넘기기만 함
- `apps/hossam-nav.css`: 모든 페이지 맨 위의 「hossam.kr · 블로그」 메뉴 모양과 앱별 색
- `sitemap.xml`: 앱 페이지의 주소도 여기에 함께 적음. 앱 폴더에는 `robots.txt`와 `sitemap.xml`을 두지 않음

### 고치는 법

앱 폴더의 HTML, CSS, 그림을 고쳐 `main`에 push하면 1~2분 뒤 반영됨

- 폴더 안의 링크는 상대 경로로 적음. `/`로 시작하면 앱 폴더가 아니라 hossam.kr의 첫 페이지로 감
- 파일 이름은 바꾸지 않음. 앱의 도움말 메뉴, 스토어, 옛 주소의 넘김 페이지가 지금 이름을 가리킴
- 페이지를 더할 때는 다른 페이지의 `<nav class="hossam-nav">` 한 줄과 `hossam-nav.css` 링크를 그대로 넣고, `canonical` 주소를 적고, `sitemap.xml`에 주소를 더함
- 페이지 내용을 고치면 같은 폴더의 `llms.txt`(있는 앱만)도 함께 고침
- Lecture Studio의 글을 고치면 `apps/mallang-lecture-studio/tools/fonts.py`로 글꼴을 다시 만듦. 새 글자가 글꼴에 없으면 그 글자만 다른 글꼴로 보임

### 새 앱의 페이지 추가

`apps/<앱 저장소 이름>/`을 만들고 `apps/hossam-nav.css`에 그 앱의 메뉴 색을 더함. 페이지가 열리는 것을 본 뒤 `apps.json`의 `url`에 새 주소를 적음

### 옛 주소

`hpv.hossam.kr` 같은 앱별 주소와 `leekh4232.github.io/<저장소 이름>/`은 각 앱 저장소의 `gh-pages` 가지에 있는 넘김 페이지가 새 주소로 보냄. 이미 배포된 앱이 옛 주소를 열므로 이 가지와 도메인을 지우지 않음

## 스킬 소개 페이지

`skills/`가 `https://hossam.kr/skills/`로 공개됨. 글은 `skills.json` 한 곳에 있고, 스크립트가 목록과 개별 페이지, 첫 페이지의 스킬 화면을 HTML로 만듦

### 스킬 추가와 삭제

1. `skills.json`의 `skills`에 항목을 더하거나 빼거나 고침
2. `python3 .github/scripts/build_pages.py` 실행. 뺀 스킬의 폴더와 `sitemap.xml`의 주소도 함께 정리됨
3. `skills.json`과 바뀐 HTML(`index.html` 포함), `sitemap.xml`을 함께 커밋

개수와 이전·다음 스킬은 스크립트가 채움. 분류의 이름과 카드 색은 `groups`, 목록 아래의 「공개한 도구」는 `tools`에서 고침. 순서는 `groups`의 분류 순서, 그 안에서는 적은 순서임

### 항목의 필드

| 필드 | 필수 | 뜻 |
| --- | --- | --- |
| `name`, `title` | 예 | 스킬 이름(폴더와 주소가 됨)과 한국어 이름 |
| `group` | 예 | `groups`에 있는 분류의 `id` |
| `icon` | 예 | 48x48 칸에 선으로 그린 SVG 도형 |
| `summary`, `about` | 예 | 카드의 설명과 「쓰임새」의 문단 배열 |
| `when`, `features`, `steps`, `input`, `output` | 예 | 쓰는 상황, 주요 기능, 일하는 순서, 넣는 것, 나오는 것의 배열 |
| `command` | 예 | 부르는 커맨드. 커맨드가 없으면 쓰는 방법 |
| `env` | 예 | 쓸 수 있는 환경 |
| `origin` | 예 | 출처. `type`은 `own`(직접 제작), `modified`(오픈소스 수정), `open`(오픈소스). 뒤의 둘은 `author`와 `license`를 적고, 알면 `repo`와 `url`, 고친 것은 `changes`를 적음. `note`와 `refs`는 선택 |
| `tools` | 아니요 | 함께 쓰는 도구의 이름, 주소, 설명 |

### 공개하지 않는 것

- 스킬의 원문과 일부 인용, 스킬 저장소 링크, 설치 방법, 내부 경로
- 오픈소스를 가져온 스킬은 원 저장소의 해당 판과 비교한 뒤 `type`과 `changes`를 적음

## Slidev Themes

`slidev-themes/`가 `https://hossam.kr/slidev-themes/`로 공개됨. 2026-12-26에 [slidev-themes](https://github.com/leekh4232/slidev-themes) 저장소의 `docs/`에서 옮겨 왔으며, 이제 원본은 이 폴더임. 테마 코드와 예제 덱(`docs/examples/`), 그림을 찍는 도구(`tools/`)는 그 저장소에 있음

- `index.html`, `<테마>.html`, `components.html`: 소개 페이지, 테마별 매뉴얼, 컴포넌트 갤러리
- `components.html`과 `img/gallery/`: 테마 저장소의 `tools/gallery.py`가 만들므로 직접 고치지 않음
- `img/`: 화면 캡처. 테마 저장소의 README와 다른 사이트도 이 주소의 그림을 쓰므로 이름을 바꾸지 않음
- 앱 소개 페이지와 같은 규칙 적용: 상대 경로 링크, `hossam-nav` 메뉴, `canonical`, `sitemap.xml`, `llms.txt`
- 테마를 고친 뒤 함께 고칠 것과 순서: 테마 저장소의 `CLAUDE.md`

## 최신 영상 갱신

GitHub Actions가 3시간마다 [말랑말랑 코딩스쿨](https://www.youtube.com/channel/UCfWUDYYuWDxWfBLjauoQy-A) 채널의 공개 피드를 읽음. 최신 영상 4개의 번호, 제목, 올린 때(한국 시각)가 달라졌을 때만 `videos.json`을 `main`에 커밋하고 배포를 요청함

- 바로 갱신: 저장소의 Actions 탭에서 「최신 영상 갱신」의 Run workflow 실행
- 유튜브 무응답: 피드를 세 번 읽어도 HTTP 5xx·429, 시간 초과, 연결 실패이면 앞선 목록을 그대로 두고 경고만 남긴 뒤 다음 예약 때 다시 읽음. 3번째 연속 실행부터는 회복될 때까지 실패로 표시
- 갱신 실패: 404 같은 그 밖의 오류나 이상한 내용이면 앞선 목록을 그대로 두고 바로 실패로 표시
- 강의가 아닌 영상: `update_videos.py`의 `SKIP`에 적은 번호는 목록에서 뺌. 보일 영상이 하나도 없으면 첫 페이지에서 영상 칸을 감추고 채널 소개만 보임
- 채널 주소: 핸들(`@이름`)은 바뀔 수 있어 채널 번호로 된 주소를 씀
- 썸네일: 유튜브의 그림 주소를 바로 쓰며 저장소에는 두지 않음
- 예약 중지: 저장소에 60일 동안 활동이 없으면 GitHub가 예약 실행을 끔. Actions 탭의 「최신 영상 갱신」에서 Enable workflow로 다시 켬

## 그림 출처

연혁의 배경 사진은 무료 사진(CC0 1.0)이며 해당 학원의 실제 모습이 아님

- `career-itwill.webp`: Jakub Pawelec, [강당 좌석](https://wordpress.org/photos/photo/43645e3739/)
- `career-megastudy.webp`: Markus Spiske, [Code on computer monitor](https://commons.wikimedia.org/wiki/File:Code_on_computer_monitor_(Unsplash).jpg)

앱 그림은 직접 만든 앱의 실제 화면임

## 글꼴

- IBM Plex Sans KR: [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Sans+KR)에서 불러옴
- 라이선스: SIL Open Font License 1.1
