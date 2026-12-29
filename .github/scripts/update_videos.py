"""유튜브 채널의 공개 피드를 읽어 저장소 루트의 videos.json에 최신 영상을 적는다.

유튜브가 잠깐 응답하지 않으면 videos.json을 그대로 두고 unavailable=true를 남긴 뒤 정상으로 끝난다.
그 밖의 오류나 이상한 내용이면 videos.json을 그대로 두고 실패로 끝난다.
"""

import json
import os
import re
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from http.client import IncompleteRead
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import urlopen

FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=UCfWUDYYuWDxWfBLjauoQy-A"
OUTPUT = Path(__file__).resolve().parents[2] / "videos.json"
COUNT = 4
SKIP = {"R60kPRXe5yI"}  # 강의가 아닌 공개 영상(음악)
RETRY_WAITS = (10, 30)  # 초
KST = timezone(timedelta(hours=9))
NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def parse(entry):
    video_id = entry.findtext("yt:videoId", "", NS)
    title = entry.findtext("atom:title", "", NS).strip()
    published = datetime.fromisoformat(entry.findtext("atom:published", "", NS))
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id) or not title:
        raise ValueError(f"영상 정보가 이상함: {video_id!r} {title!r}")
    # 화면에서 앞 열 글자를 날짜로 쓰므로 한국 시각으로 적는다.
    return {"id": video_id, "title": title, "published": published.astimezone(KST).isoformat()}


def latest():
    with urlopen(FEED, timeout=20) as response:
        entries = ET.fromstring(response.read()).findall("atom:entry", NS)
    if not entries:
        raise ValueError("피드에 영상이 없음")
    videos = [video for video in map(parse, entries) if video["id"] not in SKIP]
    return sorted(videos, key=lambda video: video["published"], reverse=True)[:COUNT]


def latest_with_retry():
    for wait in RETRY_WAITS:
        try:
            return latest()
        except Exception as error:
            print(f"{wait}초 뒤 다시 시도함: {error}")
            time.sleep(wait)
    return latest()


def is_outage(error):
    if isinstance(error, HTTPError):
        return error.code >= 500 or error.code == 429
    # 시간 초과와 연결 실패(URLError 포함)는 모두 OSError다.
    return isinstance(error, (OSError, IncompleteRead))


try:
    videos = latest_with_retry()
except Exception as error:
    if not is_outage(error):
        raise
    print(f"유튜브가 응답하지 않아 앞선 목록을 그대로 둠: {error}")
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        output.write("unavailable=true\n")
else:
    OUTPUT.write_text(json.dumps({"videos": videos}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
