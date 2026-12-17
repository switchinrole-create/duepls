"""Writes upload/<id>.md (title, description, pinned comment, checklist) for every story: copy-paste for the owner."""
import glob
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE, "upload"), exist_ok=True)
for n, path in enumerate(sorted(glob.glob(os.path.join(HERE, "stories", "*.json"))), 1):
    s = json.load(open(path, encoding="utf-8"))
    with open(os.path.join(HERE, "upload", s["id"] + ".md"), "w", encoding="utf-8") as f:
        f.write(f"""# {s['exp']} 업로드 키트 ({n}번째 업로드, 하루 1편 같은 시각)
**파일:** lab/shorts/out/{s['id']}.mp4

**제목:** {s['title']}

**설명:**
{s['description']}

**고정 댓글:** {s['pin']}

**체크:** 변경되었거나 합성된 콘텐츠(AI) = 예 · 아동용 아님 · 인스타그램 릴스에도 같은 영상과 설명으로 올리면 반응 비교 가능
""")
    print(s["id"])
