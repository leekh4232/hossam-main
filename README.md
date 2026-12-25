# hossam.kr

강사이자 개발자 이광호를 소개하는 한 페이지 사이트임. 빌드 과정이 없는 정적 파일이며, `index.html`을 고치면 그대로 반영됨

## 파일 구성

- `index.html`: 여덟 화면으로 된 본문
- `404.html`: 없는 주소로 들어왔을 때의 안내
- `assets/style.css`, `assets/script.js`: 모양과 화면 넘기기
- `assets/photos/`: 화면을 채우는 그림 5장. 캐릭터를 실사 배경에 합성함
- `assets/apps/`: 대표 앱 그림 3장
- `assets/og.jpg`: 링크를 공유할 때 보이는 그림(1200x630)
- `favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`: 사이트 아이콘
- `robots.txt`, `sitemap.xml`: 검색 엔진 안내

## 그림 교체

`assets/photos/`에 같은 이름의 파일로 덮어씀. 칸에 맞춰 가장자리가 잘리므로 얼굴 위치가 달라지면 함께 맞춰야 함

- 크기: `index.html`에서 해당 그림의 `width`, `height`, `alt` 수정
- 위치: `assets/style.css`에서 해당 그림의 `object-position` 수정
- 형식: WebP. 변환 예시는 `cwebp -q 88 -metadata none 원본.png -o hero.webp`
- 위치 정보: 위 예시의 `-metadata none`으로 촬영 위치 등 파일 속 정보 제거

## 앱 추가와 삭제

- 앱 목록: `index.html`의 `id="apps"` 구획
- 앱 개수: `index.html`의 「열일곱 가지」 네 곳(설명 문구 2, 본문 2)

## 사진 출처와 라이선스

`assets/og.jpg`는 Breather의 [White conference room](https://commons.wikimedia.org/wiki/File:White_conference_room_(Unsplash).jpg)을 잘라 쓴 것이며 CC0 1.0임

앱 그림은 직접 만든 앱의 실제 화면임

## 글꼴

- IBM Plex Sans KR: [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Sans+KR)에서 불러옴
- 라이선스: SIL Open Font License 1.1
