# 워크샵 등록 가이드

Azure Solution Hub의 **실습 워크샵** 섹션에 새 워크샵을 등록하는 방법을 안내합니다.

- 라이브 사이트: <https://microsoft.github.io/azure-solution-hub/>
- 워크샵 목록 매니페스트: [docs/workshops/workshops.md](../docs/workshops/workshops.md)
- 단계형 뷰어: `workshop.html?slug=<slug>`

---

## 1. 등록 방식 고르기

| 방식 | 결과 | 적합한 경우 |
|------|------|-------------|
| **A. 링크 카드** | 카드에 GitHub 레포 버튼만 표시 | 빠르게 목록에만 올릴 때 |
| **B. 수동 매니페스트** | 카드 + 단계형 뷰어(`folder:`) | 레포 구조가 특이해 단계를 직접 구성해야 할 때 |
| **C. 자동 표준화 (`included: true`)** | 카드 + 단계형 뷰어 + 카탈로그·SEO 자동 갱신 | **권장.** 공개 레포를 표준 형식으로 작성할 수 있을 때 |

> 원본 문서·이미지·노트북은 허브에 복제하지 않습니다. 뷰어가 원본 레포의 Markdown을 실시간으로 불러와 렌더링합니다.

---

## 2. workshops.md 항목 작성 규칙 (공통)

모든 방식은 [docs/workshops/workshops.md](../docs/workshops/workshops.md)에 항목을 추가하는 것으로 시작합니다.

```markdown
## AI & 데이터                                  ← 카테고리(섹션)

### 워크샵 제목 (L200 / 3시간)                    ← 제목. 괄호 안은 '/'로 구분된 배지
included: true                                  ← (C 방식) 자동 표준화 대상
folder: my-workshop                             ← (B/C 방식) 단계형 뷰어 슬러그
ref: main                                       ← (선택) 수집할 브랜치/태그
tags: AI, Agent, Microsoft Foundry              ← (선택) 쉼표로 구분
industries: 금융                                 ← (선택) 명시한 값만 사용됨
카드에 표시할 설명 문장입니다. 여러 줄로 써도 한 문단으로 합쳐집니다.
https://github.com/owner/repo                   ← 레포 링크
```

### 필드 요약

| 필드 | 필수 | 설명 |
|------|------|------|
| `## 카테고리` | ✔ | 기존 섹션(`클라우드 & 인프라`, `AI & 데이터`, `앱 혁신 & DevOps`)을 우선 사용 |
| `### 제목 (배지1 / 배지2)` | ✔ | 배지에 `L200`, `L200~300`, `Code`, `Portal`, `Codespaces` 등을 적으면 레벨·실행 방식 필터로도 쓰입니다 |
| 설명 줄 | | 비워 두면 GitHub 레포 설명을 가져옵니다 |
| GitHub 링크 | ✔ | 한 줄에 하나. 여러 개면 `라벨 : https://github.com/...` 형식 |
| `folder:` | B/C | `[a-z0-9-]`만 사용. C 방식은 없으면 자동으로 추가됨 |
| `included: true` | C | 자동 표준화 대상 표시 |
| `ref:` | | 기본 브랜치 대신 수집할 브랜치/태그 |
| `tags:` / `products:` / `scenarios:` | | 제품·시나리오는 제목·설명·태그에서 자동 분류되므로 모두 반복할 필요 없음 |
| `level:` / `execution:` | | 배지 대신 명시적으로 지정할 때 사용 (예: `level: L200~300`) |
| `industries:` | | 자동 추론되지 않음. 필요한 경우에만 명시 |

- 분류 필드 값을 `없음`으로 두면 해당 기준의 자동 분류를 끕니다. (예: `scenarios: 없음`)
- 허브 항목의 분류 필드는 원본 레포 메타데이터보다 우선합니다.
- `#`로 시작하거나 `<!-- -->`로 감싼 줄은 주석으로 무시됩니다.

---

## 3. 방식 A — 링크 카드

제목, 설명, 레포 링크만 적습니다. 추가 작업은 없습니다.

```markdown
### CosmosBulkDemo — Azure Cosmos DB 대량처리 실습
tags: Cosmos DB, Data, .NET
.NET SDK로 Cosmos DB에 데이터를 대량 삽입하고 RU 사용량을 모니터링하는 실습 예제입니다.
https://github.com/yujeny/CosmosBulkDemo
```

여러 레포를 묶는 경우:

```markdown
### Azure OpenAI Basic Workshop
노트북 기반 Azure OpenAI 기초 핸즈온 워크샵입니다.
Azure OpenAI 기초 핸즈온 : https://github.com/owner/azure-ai-workshop
Semantic Kernel 워크샵 : https://github.com/owner/sk-workshop
```

---

## 4. 방식 B — 수동 매니페스트

1. [docs/workshops/_template/index.md](../docs/workshops/_template/index.md)를 `docs/workshops/<slug>/index.md`로 복사합니다.
2. 제목, `repo:`, 개요, 단계를 채웁니다.

   ```markdown
   # 워크샵 제목
   repo: https://github.com/owner/repo

   > 한 줄 요약

   개요 1~2 문단 (첫 `## ` 전까지가 왼쪽 '개요' 탭)

   ### 실습 목표
   - …

   ### 실습 전 준비사항
   - …

   ## 1. 첫 번째 단계
   source: https://raw.githubusercontent.com/owner/repo/main/01-setup/README.md
   이 단계에서 수행할 내용을 한 줄로 요약합니다.
   ```

   - `## 단계 제목`이 왼쪽 단계 네비가 됩니다.
   - `source:`에는 원본 Markdown의 **raw URL**을 적습니다. 경로의 공백은 `%20`으로 인코딩합니다.
   - `source:` 없이 본문만 적으면 그 텍스트가 단계 본문으로 표시됩니다.
3. `workshops.md` 항목에 `folder: <slug>`를 추가합니다.
4. [docs/sitemap.xml](../docs/sitemap.xml)과 [docs/llms.txt](../docs/llms.txt)에 `https://microsoft.github.io/azure-solution-hub/workshop.html?slug=<slug>`를 추가합니다.

> 수동 매니페스트에 `included: true`를 함께 두어도 자동 수집기가 덮어쓰지 않습니다. (`metadata.managed_by`가 없는 파일은 보호됨)

---

## 5. 방식 C — 자동 표준화 (권장)

`workshops.md` 항목에 `included: true`와 공개 GitHub 레포 링크를 두면, 수집기([scripts/standardize-workshops.mjs](../scripts/standardize-workshops.mjs))가 다음을 자동으로 처리합니다.

- `docs/workshops/<slug>/index.md` 매니페스트 생성 (원본은 commit SHA로 고정)
- `folder: <slug>` 연결
- [docs/workshops/catalog.json](../docs/workshops/catalog.json), [docs/sitemap.xml](../docs/sitemap.xml), [docs/llms.txt](../docs/llms.txt) 갱신

레포는 **공개(public)** 여야 하며, 아래 두 형식 중 하나를 따릅니다.

### 5-1. 표준 공개 레포 형식 (권장)

워크샵 하나당 레포 하나를 사용합니다. 예시: [Azure-Samples/foundry-agent-sdk-workshop-kr](https://github.com/Azure-Samples/foundry-agent-sdk-workshop-kr)

```text
repo/
├─ README.md               ← frontmatter + ## 개요 + ## 워크샵 학습 경로
├─ 01-setup/
│  └─ README.md            ← 랩 frontmatter
├─ 02-foundry-project/
│  ├─ README.md
│  ├─ 01-create.md         ← (선택) 분할 단계
│  └─ 02-deploy.md
└─ 03-agent/
   ├─ README.md
   └─ agent.ipynb          ← 노트북은 GitHub 화면으로 연결됨
```

랩 폴더는 루트 `NN-name/` 또는 `labs/NN-name/` 중 **한 가지 배치만** 사용합니다.

#### 루트 README.md frontmatter

```yaml
---
type: workshop
title: Microsoft Foundry Workshop (Code)
description: Microsoft Foundry에서 Python으로 RAG·에이전트를 구축하는 입문 핸즈온
level: beginner
authors: [Kyungtaak Noh]
contacts: ["@kyungtaak"]
duration_minutes: 180
tags: [foundry, azure-openai, rag, agent]
language: ko
execution: [codespaces, local]
status: active
source: original
last_updated: 2026-08-20
validated_on: 2026-08-12
---
```

| 필드 | 필수 | 허용 값 / 형식 |
|------|------|----------------|
| `type` | ✔ | `workshop` |
| `title`, `description` | ✔ | 한 줄 문자열 |
| `level` | ✔ | `beginner` / `intermediate` / `advanced` |
| `authors`, `contacts` | ✔ | 비어 있지 않은 문자열 배열. **두 배열의 길이가 같아야 함** |
| `duration_minutes` | ✔ | 양의 정수 |
| `language` | ✔ | 2자리 소문자 언어 코드 (예: `ko`) |
| `execution` | ✔ | `codespaces` / `local` / `portal` 배열 |
| `status` | ✔ | `active` / `draft` / `archived` |
| `source` | ✔ | `original` 또는 `localized: <원본 레포>` |
| `last_updated` | ✔ | `YYYY-MM-DD` |
| `validated_on` | ✔(키) | `YYYY-MM-DD` 또는 공란. 저자가 검증한 날짜를 직접 기록 (자동으로 채우지 않음) |
| `tags` | | kebab-case 문자열 배열 (예: `azure-openai`) |
| `products`, `industries`, `scenarios` | | 문자열 배열. `[]`로 자동 분류 억제 |

#### 루트 README.md 본문

- `## 개요` 섹션: 뷰어의 '개요' 탭 내용이 됩니다. (필수)
- `## 워크샵 학습 경로` 섹션 안의 **표**에 랩 README 링크를 진행 순서대로 둡니다. (필수, 하위 `###`로 나눠도 됨)

```markdown
## 워크샵 학습 경로

| 단계 | 설명 | 소요 시간 |
|------|------|-----------|
| [01. 실습 환경 구성](01-setup/README.md) | Codespaces 또는 로컬 환경 구성 | 15분 |
| [02. Foundry 프로젝트 구성](02-foundry-project/README.md) | 프로젝트 생성, 모델 배포 | 20분 |
```

- 링크는 레포 상대 경로여야 하며 같은 랩을 중복 링크하지 않습니다.

#### 랩 README.md frontmatter

```yaml
---
title: 실습 환경 구성
duration_minutes: 15
last_updated: 2026-08-20
---
```

#### (선택) 분할 단계

한 랩을 여러 단계로 나누려면 랩 README의 `## 학습 단계` 또는 `## 실습 단계` 섹션 **표**에서 같은 폴더의 `NN-name.md`를 링크합니다.

- 분할 파일에는 frontmatter를 넣지 않습니다.
- 분할 파일은 H1(`# 제목`)을 정확히 하나만 가집니다.

### 5-2. 기존 구조 (표준 형식이 아닌 레포)

루트 README에 `type: workshop` frontmatter가 없으면 기존 구조로 판별해 baseline 매니페스트를 만듭니다.

| 구조 | 판별 | 단계 순서 | 예시 |
|------|------|-----------|------|
| 단계 폴더 | 최상위에 `README.md`를 가진 폴더가 있음 | 폴더명 앞 숫자 오름차순 | Azure Basic Workshop |
| 단계 .md 파일 | 최상위에 여러 `.md` 파일 | 루트 README의 `## Contents` 목록 순서 | Azure Landing Zone Workshop |

생성된 baseline의 개요·단계 설명은 필요하면 `workshop-standardization` 스킬(Copilot)로 다듬습니다. 구조가 불명확한 레포는 방식 B를 사용하세요.

> 한 번 표준 형식으로 수집된 레포에서 `type: workshop` frontmatter를 제거하면 수집이 실패합니다.

---

## 6. 로컬 검증

Node.js 20 이상이 필요합니다.

```powershell
npm ci                  # 의존성 설치
npm test                # 워크샵 형식·뷰어 테스트
npm run sync:workshops  # included: true 항목 수집 → 매니페스트/카탈로그/SEO 생성
```

- 수집에 실패하면 어떤 파일도 쓰지 않습니다. 오류 메시지(예: `Invalid level`, `Missing learning path table`, `authors/contacts length mismatch`)를 보고 원본 레포를 고칩니다.
- GitHub API 호출 한도에 걸리면 `GITHUB_TOKEN` 환경 변수를 설정한 뒤 다시 실행합니다.

로컬 미리보기:

```powershell
npx --yes http-server docs -p 8080 -c-1
```

`http://localhost:8080/workshop.html?slug=<slug>`에서 왼쪽 단계 네비와 각 단계 렌더링(이미지·링크 포함)을 확인합니다.

---

## 7. 배포 흐름

```mermaid
flowchart LR
  A[workshops.md 수정 후 main에 push] --> B[Standardize Workshops 워크플로]
  B --> C[npm test + sync:workshops]
  C --> D[생성 결과 자동 커밋·push]
  D --> E[Deploy Pages 워크플로]
  E --> F[GitHub Pages 반영]
```

- 워크플로: [.github/workflows/standardize-workshops.yml](../.github/workflows/standardize-workshops.yml) — `workshops.md`·수집 코드 변경 시, 매주 월요일 정기 실행, 수동 실행 가능
- 정기 실행 시 원본 레포의 최신 커밋을 다시 수집하므로 원본 업데이트가 자동 반영됩니다.

---

## 8. 직접 수정하지 말아야 할 파일

| 파일 | 이유 |
|------|------|
| `metadata.managed_by: azure-solution-hub/standardize-workshops`가 있는 `docs/workshops/<slug>/index.md` | 수집 시 재생성됨. 원본 레포를 수정하세요 |
| [docs/workshops/catalog.json](../docs/workshops/catalog.json) | 표준 메타데이터에서 자동 생성 |

---

## 9. 체크리스트

- [ ] `workshops.md`의 알맞은 카테고리에 `### 제목 (배지)` 항목 추가
- [ ] 레포가 공개 상태
- [ ] (C) 루트 README frontmatter·`## 개요`·`## 워크샵 학습 경로` 작성, 랩 README frontmatter 작성
- [ ] (B) `docs/workshops/<slug>/index.md` 작성, `folder:` 연결, sitemap·llms 갱신
- [ ] `npm test`, `npm run sync:workshops` 통과
- [ ] 로컬에서 `workshop.html?slug=<slug>` 렌더링 확인
- [ ] `main`에 push 후 Actions 성공 확인
