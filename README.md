# hossam.kr

강사이자 개발자 이광호를 소개하는 한 페이지 사이트임. 빌드 과정이 없는 정적 파일이며, `index.html`을 고치면 그대로 반영됨

## 파일 구성

- `index.html`: 여덟 화면으로 된 본문
- `404.html`: 없는 주소로 들어왔을 때의 안내
- `assets/style.css`, `assets/script.js`: 모양과 화면 넘기기
- `assets/photos/`: 화면을 채우는 사진 5장
- `assets/apps/`: 대표 앱 그림 3장
- `assets/og.jpg`: 링크를 공유할 때 보이는 그림(1200x630)
- `favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`: 사이트 아이콘
- `robots.txt`, `sitemap.xml`: 검색 엔진 안내

## 사진 교체

같은 이름의 파일로 덮어쓰면 됨. HTML과 CSS는 고치지 않아도 됨

- 강의 사진: `assets/photos/teaching.webp`, 가로형 2560x1440 권장
- 얼굴 사진: `assets/photos/about.webp`, 2000x2000 권장
- 형식: WebP. 변환 예시는 `cwebp -q 80 -metadata none 원본.jpg -o about.webp`
- 구도: 칸에 맞춰 가장자리가 잘리므로 얼굴은 가운데 배치
- 위치 정보: 위 예시의 `-metadata none`으로 촬영 위치 등 사진 속 정보 제거
- 출처: 교체한 뒤 아래 표에서 해당 줄 수정

## 앱 추가와 삭제

- 앱 목록: `index.html`의 `id="apps"` 구획
- 앱 개수: `index.html`의 「열일곱 가지」 네 곳(설명 문구 2, 본문 2)

## 사진 출처와 라이선스

모두 CC0 1.0이며 크기와 비율에 맞게 잘라 씀

| 파일 | 만든 이 | 출처 |
|---|---|---|
| `hero.webp`, `og.jpg` | Breather | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:White_conference_room_(Unsplash).jpg) |
| `teaching.webp` | Jakub Pawelec | [WordPress Photo Directory](https://wordpress.org/photos/photo/43645e3739/) |
| `content.webp` | JESHOOTS.COM | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:White_work_table_with_notes,_smartphone_and_laptop_(Unsplash).jpg) |
| `about.webp` | freddie marriage | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laptop_on_desk_book_stacks_(Unsplash).jpg) |
| `contact.webp` | Breather | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Minimalist_meeting_room_(Unsplash).jpg) |

앱 그림은 직접 만든 앱의 실제 화면임

## 글꼴

- IBM Plex Sans KR: [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Sans+KR)에서 불러옴
- 라이선스: SIL Open Font License 1.1
