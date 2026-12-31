"""앱 카드 페이지의 틀과, skills.json으로 skills/의 모든 페이지, index.html의 스킬 화면, sitemap.xml의 스킬 주소를 만든다.

사용: python3 .github/scripts/build_pages.py
목록에서 뺀 스킬의 폴더는 지운다. 만들어진 HTML은 직접 고치지 않는다. index.html에서는 표시한 구간만 바꾼다.
"""

import json
import re
import shutil
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PAGES = ROOT / "skills"
SITE = "https://hossam.kr/skills/"
SECTIONS = {"apps": ("앱", "Hossam Apps"), "skills": ("스킬", "Claude 스킬")}
ORIGINS = {"own": "직접 제작", "modified": "오픈소스 수정", "open": "오픈소스"}

# 카드는 assets/app-cards.js가 화면을 열 때 apps.json으로 그린다.
APPS = """<section class="part opening"><div class="wrap">
  <h1>호쌤이 만든 앱</h1>
  <p>AI가 도구로 쓸 수 있게 하려고 만든 프로그램입니다. 호쌤이 만든 <span data-count>앱을</span> 한곳에 모았습니다. 카드를 누르면 소개 페이지로 이동합니다.</p>
</div></section>
<section class="part studio"><div class="wrap">
  <h2>말랑말랑 AI 스튜디오</h2>
  <p>Claude나 Codex와 대화하면서 문서, 발표, 강의, 분석, 기획을 완성하는 프로그램입니다. 호쌤의 강의를 듣는 수강생에게 무료로 드립니다.</p>
  <ul class="cards"></ul>
  <noscript><p class="missing">앱 목록을 불러오지 못했습니다.</p></noscript>
</div></section>
<section class="part mallang"><div class="wrap">
  <h2>말랑말랑 Apps</h2>
  <p>수업과 일에 쓰려고 만든 프로그램입니다. 누구나 무료로 내려받아 쓸 수 있습니다.</p>
  <ul class="cards"></ul>
  <noscript><p class="missing">앱 목록을 불러오지 못했습니다.</p></noscript>
</div></section>
<section class="part list"><div class="wrap">
  <h2>Hossam Apps</h2>
  <div class="sort" role="group" aria-label="정렬" hidden><button type="button" value="updated" aria-pressed="true">최신 업데이트순</button><button type="button" value="released" aria-pressed="false">출시일순</button><button type="button" value="name" aria-pressed="false">이름순</button></div>
  <ul class="cards others"></ul>
  <noscript><p class="missing">앱 목록을 불러오지 못했습니다. 자바스크립트가 켜져 있는지 확인하고 잠시 뒤 다시 열어 주세요. <a class="more" href="https://github.com/leekh4232?tab=repositories">GitHub에서 저장소 보기</a></p></noscript>
</div></section>"""


def page(section, title, description, path, body, script=""):
    """section은 SECTIONS의 열쇠, path는 hossam.kr 아래의 주소다."""
    url, up = f"https://hossam.kr/{path}", "../" * path.count("/")
    menu = "".join(
        f'<a href="{up}{key}/"' + (f' aria-current="{"page" if path == f"{key}/" else "true"}"' if key == section else "") + f">{name}</a>"
        for key, (name, _) in SECTIONS.items())
    script = "".join(f'<script src="{up}assets/{name}"></script>\n' for name in (["lists.js", script] if script else []))
    title, description = escape(title), escape(description)
    return f"""<!doctype html>
<html lang="ko">
<!-- .github/scripts/build_pages.py가 만든 파일. 직접 고치지 않는다. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ko_KR">
<meta property="og:site_name" content="hossam.kr">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="https://hossam.kr/assets/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="화이트보드의 그래프를 가리키는 이광호 캐릭터">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta name="theme-color" content="#eceeed">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="{up}assets/style.css">
<link rel="stylesheet" href="{up}apps/hossam-nav.css">
<link rel="stylesheet" href="{up}assets/pages.css">
</head>
<body>
<a class="skip" href="#main">본문으로 이동</a>
<nav class="hossam-nav" aria-label="호쌤 사이트"><div class="wrap"><a href="https://hossam.kr/">hossam.kr</a><a href="https://blog.hossam.kr/">블로그</a></div></nav>
<header class="bar"><div class="wrap">
  <a class="name" href="{up}{section}/">{SECTIONS[section][1]}</a>
  <nav class="links" aria-label="주요 메뉴">{menu}</nav>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot dark"><div class="wrap">
  <p class="who">이광호 <span>강사이자 개발자</span></p>
  <nav aria-label="바깥 채널"><a href="https://hossam.kr/">hossam.kr</a><a href="https://blog.hossam.kr/">블로그</a><a href="https://github.com/leekh4232">GitHub</a><a href="https://www.youtube.com/channel/UCfWUDYYuWDxWfBLjauoQy-A">유튜브</a></nav>
</div></footer>
{script}</body>
</html>
"""


def items(texts, tag="ul"):
    return f"<{tag}>" + "".join(f"<li>{escape(text)}</li>" for text in texts) + f"</{tag}>"


def link(name, url):
    return f'<a href="{escape(url)}">{escape(name)}</a>'


def rows(entries):
    """(이름 HTML, 설명) 쌍을 두 칸짜리 줄로 만든다."""
    return '<ul class="rows">' + "".join(
        f"<li><b>{name}</b><p>{escape(note)}</p></li>" for name, note in entries) + "</ul>"


def links(entries):
    return rows((link(entry["name"], entry["url"]), entry["note"]) for entry in entries)


def facts(entries):
    """(이름, 값 HTML) 쌍을 표처럼 만든다."""
    return '<dl class="facts">' + "".join(f"<div><dt>{name}</dt><dd>{value}</dd></div>" for name, value in entries) + "</dl>"


def art(skill, group):
    return f'<div class="art" style="--tint: {group["tint"]}"><svg viewBox="0 0 48 48" aria-hidden="true">{skill["icon"]}</svg></div>'


def meta(skill, group):
    kind = skill["origin"]["type"]
    return f'<p class="meta"><span>{group["name"]}</span><span class="origin {kind}">{ORIGINS[kind]}</span></p>'


def card(skill, group, base):
    return f"""<li data-group="{skill['group']}"><a class="card" href="{base}{skill['name']}/">
{art(skill, group)}
<div class="text"><h3>{escape(skill['title'])}</h3><p class="sub">{skill['name']}</p><p>{escape(skill['summary'])}</p>
{meta(skill, group)}</div></a></li>"""


def cards(skills, groups, base=""):
    """base는 카드가 놓일 페이지에서 본 skills/의 주소다."""
    return "\n".join(card(skill, groups[skill["group"]], base) for skill in skills)


def filters(groups):
    buttons = "".join(
        f'<button type="button" value="{key}" aria-pressed="{"false" if key else "true"}">{name}</button>'
        for key, name in [("", "전체"), *((key, group["name"]) for key, group in groups.items())])
    return f'<div class="sort" role="group" aria-label="분류" hidden>{buttons}</div>'


def index(skills, groups, tools):
    total = len(skills)
    counts = ", ".join(
        f"{label} {sum(skill['origin']['type'] == kind for skill in skills)}개" for kind, label in ORIGINS.items())
    body = f"""<section class="part opening"><div class="wrap">
  <h1>일을 맡기는 방법을<br>담은 Claude 스킬</h1>
  <p>스킬은 AI에게 일하는 순서와 기준을 알려 주는 지침 묶음입니다. 강의 자료를 만들고, 글을 쓰고, 앱을 개발하면서 쓰는 스킬 {total}개를 모았습니다. 카드를 누르면 하는 일과 출처를 볼 수 있습니다.</p>
  <p>출처별로는 {counts}입니다. 스킬 저장소는 비공개여서 내려받을 수 없으며, 이 페이지에서는 무엇을 하는지만 소개합니다.</p>
</div></section>
<section class="part list"><div class="wrap">
  <h2>스킬 목록</h2>
  {filters(groups)}
  <ul class="cards">
{cards(skills, groups)}
  </ul>
  <p class="note">문서와 표를 다루는 Anthropic 공식 스킬도 함께 쓰지만, 자동으로 설치되는 것이어서 목록에 넣지 않았습니다.</p>
</div></section>
<section class="part dark tools"><div class="wrap">
  <h2>공개한 도구</h2>
  <p>스킬과 함께 쓰는 도구 가운데 누구나 받을 수 있는 것입니다.</p>
  {links(tools)}
</div></section>"""
    description = f"강의 자료 제작, 글쓰기, 디자인, 앱 개발, 업무 관리에 쓰는 Claude Code 스킬 {total}개를 소개합니다. 스킬마다 하는 일과 쓰는 상황, 출처를 정리했습니다."
    return page("skills", "Claude 스킬 | 이광호, 호쌤", description, "skills/", body, "skills.js")


def home(skills, groups):
    """첫 페이지의 스킬 화면. 카드와 분류 단추는 스킬 카드 페이지와 같다."""
    own = sum(skill["origin"]["type"] == "own" for skill in skills)
    return f"""    <!-- .github/scripts/build_pages.py가 skills.json으로 채운다. 직접 고치지 않는다. -->
    <header data-step><h2>수업과 업무에 쓰는 AI 스킬</h2><p>스킬은 AI에게 일하는 순서를 알려 주는 지침입니다. 직접 만든 {own}개와 오픈소스에서 가져온 {len(skills) - own}개입니다.</p><a class="more" href="/skills/">스킬 소개 페이지</a>
      {filters(groups)}
    </header>
    <ul class="cards" data-step>
{cards(skills, groups, "/skills/")}
    </ul>
"""


def source(skill):
    origin = skill["origin"]
    entries = [("구분", ORIGINS[origin["type"]])]
    if origin["type"] == "own":
        entries.append(("만든 이", "이광호"))
    else:
        entries += [("만든 이", escape(origin["author"])), ("라이선스", escape(origin["license"]))]
    if "url" in origin:
        entries.append(("원 저장소", link(origin["repo"], origin["url"])))
    html = facts(entries)
    if "note" in origin:
        html += f"<p>{escape(origin['note'])}</p>"
    if "changes" in origin:
        html += f"<h3>바꾼 점</h3>{items(origin['changes'])}"
    if "refs" in origin:
        html += f"<h3>관련 자료</h3>{links(origin['refs'])}"
    return html


def detail(skill, group, before, after):
    sections = [
        ("쓰임새", "".join(f"<p>{escape(text)}</p>" for text in skill["about"])),
        ("쓰는 상황", items(skill["when"])),
        ("주요 기능", items(skill["features"])),
        ("일하는 순서", items(skill["steps"], "ol")),
        ("넣는 것과 나오는 것", f'<div class="pair"><div><h3>넣는 것</h3>{items(skill["input"])}</div>'
                          f'<div><h3>나오는 것</h3>{items(skill["output"])}</div></div>'),
        ("부르는 방법과 환경", facts([("커맨드", escape(skill["command"])), ("환경", escape(skill["env"]))])),
    ]
    if "tools" in skill:
        sections.append(("함께 쓰는 도구", links(skill["tools"])))
    sections.append(("출처", source(skill)))
    around = "".join(
        f'<a rel="{rel}" href="../{other["name"]}/"><span>{label}</span>{escape(other["title"])}</a>'
        for rel, label, other in (("prev", "이전 스킬", before), ("next", "다음 스킬", after)) if other)
    body = f"""<section class="part opening skill"><div class="wrap">
  <div class="text"><h1>{escape(skill['title'])}</h1><p class="sub">{skill['name']}</p>
  <p>{escape(skill['summary'])}</p>
  {meta(skill, group)}</div>
  {art(skill, group)}
</div></section>
<div class="part detail"><div class="wrap">
""" + "\n".join(f"<section><h2>{name}</h2><div>{html}</div></section>" for name, html in sections) + f"""
<nav class="around" aria-label="다른 스킬">{around}<a class="all" href="../">스킬 목록</a></nav>
</div></div>"""
    description = f"{skill['summary']} ({skill['name']}, {ORIGINS[skill['origin']['type']]})"
    return page("skills", f"{skill['title']} | Claude 스킬", description, f"skills/{skill['name']}/", body)


def refill(name, pattern, new):
    """파일에서 pattern에 맞는 한 곳을 new로 바꾼다."""
    path = ROOT / name
    text, found = re.subn(pattern, lambda _: new, path.read_text(encoding="utf-8"))
    if found != 1:
        raise SystemExit(f"{name}에서 바꿀 곳을 찾지 못함")
    path.write_text(text, encoding="utf-8")


def main():
    data = json.loads((ROOT / "skills.json").read_text(encoding="utf-8"))
    groups = {group["id"]: group for group in data["groups"]}
    # 이전·다음 스킬이 화면의 분류 순서와 같도록 분류별로 모은다.
    skills = sorted(data["skills"], key=lambda skill: list(groups).index(skill["group"]))
    names = [skill["name"] for skill in skills]

    (ROOT / "apps/index.html").write_text(page(
        "apps", "Hossam Apps | 호쌤이 만든 앱",
        "강사이자 개발자 이광호가 만든 앱을 한 페이지에 모았습니다. 앱마다 하는 일과 쓸 수 있는 환경, AI 연동 방법을 보고 소개 페이지로 이동할 수 있습니다.",
        "apps/", APPS, "app-cards.js"), encoding="utf-8")

    for folder in PAGES.iterdir():
        if folder.is_dir() and folder.name not in names:
            shutil.rmtree(folder)
    (PAGES / "index.html").write_text(index(skills, groups, data["tools"]), encoding="utf-8")
    for skill, before, after in zip(skills, [None, *skills], [*skills[1:], None]):
        folder = PAGES / skill["name"]
        folder.mkdir(exist_ok=True)
        (folder / "index.html").write_text(detail(skill, groups[skill["group"]], before, after), encoding="utf-8")

    urls = "".join(f"  <url><loc>{SITE}{path}</loc></url>\n" for path in ["", *(f"{name}/" for name in names)])
    refill("sitemap.xml", rf"(  <url><loc>{re.escape(SITE)}.*\n)+", urls)
    refill("index.html", r"(?s)(?<=<!-- 스킬 목록 시작 -->\n).*?(?=    <!-- 스킬 목록 끝 -->)", home(skills, groups))
    print(f"스킬 {len(names)}개의 페이지를 만듦")


if __name__ == "__main__":
    main()
