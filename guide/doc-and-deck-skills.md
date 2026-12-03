# doc-and-deck-skills 사용 가이드

Markdown 원고나 주제를 읽기 좋은 **HTML 문서**와 **PowerPoint(PPTX)**로 만들어 주는 에이전트 스킬 모음입니다.

- 레포: [hijigoo/doc-and-deck-skills](https://github.com/hijigoo/doc-and-deck-skills)
- 디자인 테마 2종(각 20개 템플릿): **Deep Navy**, **White Cobalt**
- 테마별 스킬 10개 + 원본 PowerPoint 화면을 그대로 보존하는 `pptx-to-html` 스킬 1개

이 가이드는 azure-solution-hub 저장소에서 해당 스킬을 설치·사용하는 방법을 정리합니다. (스킬 자체는 이 레포와 무관한 범용 도구이며, azure-solution-hub 코드는 수정하지 않습니다.)

---

## 1. 무엇을 할 수 있나

| 스킬 경로 | 입력 → 출력 | 비고 |
|-----------|-------------|------|
| `md-to-html` | Markdown → HTML | 단일 HTML 파일(폰트·이미지·스크립트 내장) |
| `topic-to-html` | 주제 → 조사 → HTML | 주제만 적으면 스킬이 조사해서 문서 작성 |
| `md-to-pptx` | Markdown → PPTX | |
| `html-to-pptx` | HTML → PPTX | |
| `pptx-to-html` *(테마별)* | PPTX → HTML | 테마에 맞춰 읽기 UI로 재구성 |
| `pptx-to-html` *(별도 스킬)* | PPTX → 단일 HTML | **원본 슬라이드 화면·노트를 그대로 보존**. PowerPoint 앱 필수 |

템플릿 20종: `cover`, `contrast`, `architecture`, `process`, `matrix`, `scenario`, `checklist`, `evidence`, `roadmap`, `dataflow`, `sequence`, `network`, `metrics`, `walkthrough`, `decision`, `pyramid`, `funnel`, `riskmap`, `swimlane`, `closing`. 내용에 맞는 템플릿이 없으면 같은 디자인 원칙으로 새 레이아웃을 만들어 줍니다.

실제 스킬 이름은 `<테마>-<경로>` 형식입니다. 예: `deep-navy-md-to-html`, `white-cobalt-topic-to-html`.

---

## 2. 설치

### 2-1. VS Code Copilot Chat (이 워크스페이스에서 쓰는 방식)

이 저장소는 `.github/skills/<스킬 이름>/SKILL.md` 형식으로 프로젝트 범위 스킬을 이미 사용하고 있습니다(예: [.github/skills/workshop-standardization](../.github/skills/workshop-standardization/SKILL.md)). 같은 방식으로 필요한 스킬 폴더만 복사해 설치합니다.

```powershell
git clone https://github.com/hijigoo/doc-and-deck-skills.git ..\doc-and-deck-skills
New-Item -ItemType Directory -Force .github\skills | Out-Null
Copy-Item -Recurse ..\doc-and-deck-skills\skills\deep-navy-md-to-html .github\skills\
Copy-Item -Recurse ..\doc-and-deck-skills\skills\white-cobalt-topic-to-html .github\skills\
Copy-Item -Recurse ..\doc-and-deck-skills\skills\pptx-to-html .github\skills\
```

> `SKILL.md`만 복사하지 말고 **폴더 전체**를 복사하세요. 템플릿·보조 스크립트가 같은 폴더에 들어 있습니다.

프로젝트 전역이 아니라 내 계정에서만 쓰려면 사용자 스킬 폴더(`{{VSCODE_USER_PROMPTS_FOLDER}}`와 같은 위치가 아니라 VS Code의 사용자 프롬프트/스킬 디렉터리)에 복사해도 됩니다. 설치 후에는 새 Copilot Chat 세션을 열면 스킬 목록에 나타납니다.

### 2-2. GitHub Copilot CLI

```sh
git clone https://github.com/hijigoo/doc-and-deck-skills.git
mkdir -p ~/.copilot/skills
cp -R doc-and-deck-skills/skills/* ~/.copilot/skills/
```

설치 후 Copilot CLI에서 `/skills reload`를 실행하면 바로 사용할 수 있습니다.

---

## 3. 사용법

대화창에 스킬 이름(또는 Copilot CLI에서는 `/스킬이름`)을 쓰고, 그 뒤에 **입력 파일 경로** 또는 **만들고 싶은 주제**를 적습니다. 대상 독자·목적·다룰 내용을 함께 적으면 더 정확합니다. 디자인·템플릿 선택, 출력 형식, HTML 구성·검사는 스킬이 알아서 처리합니다.

```text
deep-navy-md-to-html notes.md
deep-navy-topic-to-html 개발팀을 위한 Microsoft Foundry 소개. 모델 선택, 에이전트 개발, 평가와 운영을 다뤄줘.
deep-navy-md-to-pptx notes.md
deep-navy-html-to-pptx deck.html
deep-navy-pptx-to-html slides.pptx
```

White Cobalt 테마도 동일하게 `white-cobalt-` 접두사로 사용합니다.

원본 PowerPoint 화면을 그대로 보존하려면 별도 `pptx-to-html` 스킬을 씁니다.

```text
pptx-to-html "발표 자료.pptx"
```

- 같은 폴더에 `발표 자료.html` 하나로 변환됩니다.
- **Microsoft PowerPoint 앱이 필수**이며 LibreOffice로 대체되지 않습니다.
- 슬라이드 순서·비율·제목·노트·원문 텍스트와 링크를 보존하고, 목차·노트 접기·확대·인쇄 기능을 추가합니다.
- 애니메이션·동영상·편집 가능한 슬라이드는 재현하지 않는 정적 결과물입니다.

### azure-solution-hub에서 활용 예시

- 새 솔루션 설명 Markdown([docs/solutions/\*/index.md](../docs/solutions/))을 발표용 PPTX로 변환
- 워크샵 소개 자료를 읽기 좋은 HTML 한 페이지로 변환해 내부 공유
- 기존 발표 PPTX를 팀 리뷰용 HTML로 변환해 링크만으로 공유

이렇게 만든 결과물은 **스킬 작업 산출물**이며, `docs/` 사이트에 그대로 올리는 용도가 아닙니다. 사이트에 올릴 콘텐츠는 기존 워크샵/솔루션 등록 절차([guide/workshop-registration.md](workshop-registration.md) 등)를 따르세요.

---

## 4. 요구 사항

| 용도 | 필요한 것 |
|------|-----------|
| HTML 결과 보기 | 브라우저만 있으면 됨 |
| HTML 조립 | Python 3.9+ |
| PPTX 생성·검사 | Node.js 22+, 각 스킬의 `package.json` / `requirements.txt` |
| PPTX 미리보기 | LibreOffice 또는 PowerPoint, Poppler |
| `pptx-to-html`(원본 보존) | **Microsoft PowerPoint**, Python 3, Poppler. macOS는 앱 제어 권한 필요할 수 있음 |

---

## 5. 참고 사항

- 생성된 PPTX에는 폰트가 포함되어 있지 않습니다. 샘플 레포의 동봉 폰트를 설치하거나 PDF로 확인하세요.
- PowerPoint 앱에서 직접 열어 애니메이션이 재생되는지는 스킬이 보장하지 않습니다.
- 디자인 전체 미리보기: [Deep Navy 갤러리](https://hijigoo.github.io/doc-and-deck-skills/skills/deep-navy-md-to-html/deck.html), [White Cobalt 갤러리](https://hijigoo.github.io/doc-and-deck-skills/skills/white-cobalt-md-to-html/deck.html)
- 자세한 스킬별 동작은 각 `skills/<스킬 이름>/SKILL.md`를 참고하세요.
