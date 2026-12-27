<!--
  솔루션 설명 자료 목록 (매니페스트)
  ============================================================
  이 파일을 편집하면 메인 페이지의 "솔루션 설명 자료" 섹션이 자동으로 갱신됩니다.

  솔루션 설명 자료는 두 가지 방식으로 추가할 수 있습니다.

  [방식 A] 폴더 업로드 방식 (Markdown 직접 작성)
  ------------------------------------------------------------
  1) solutions/<슬러그>/ 폴더를 만들고 그 안에 index.md 를 작성합니다.
     (이미지는 solutions/<슬러그>/images/ 에 넣고 index.md 에서
      ![설명](images/파일명.png) 형태로 참조합니다.)
  2) 아래에 slug 항목을 추가합니다.

  ### 카드 제목
  slug: 폴더-이름            → solutions/<slug>/index.md 를 가리킵니다.
  category: 카테고리 이름    → 상단 제품 카테고리 필터의 분류
  tag: 배지(Azure/AI/...)    → 카드 상단 배지
  tags: 태그1, 태그2, 태그3   → 필터/태그 정보(쉼표 구분). 상단 "태그" 드롭다운과
                              대표 태그 칩, 카드 태그로 표시됩니다.
  icon: 아이콘 키            → cloud | ai | security | data | modernwork | app
  date: 2026-08-20 14:30     → 업데이트 일시(시간까지 기록). 카드에는 날짜만 표시.
  image: solutions/thumbs/파일.jpg → (선택) 대표 이미지. docs 기준 경로 또는 https URL.
  요약 문장                  → 카드 본문 설명

  · 카드를 클릭하면 solution.html?slug=<slug> 상세 페이지가 열립니다.

  [방식 B] URL 추가 방식 (외부 링크 연결)
  ------------------------------------------------------------
  폴더/파일 업로드 없이 외부에 게시된 자료(원페이지, 문서 등)를
  URL 로 바로 연결합니다. slug 대신 url 항목을 사용합니다.

  ### 카드 제목
  url: https://example.com/자료.html   → 클릭 시 새 탭으로 열립니다.
  category: 카테고리 이름    → 상단 제품 카테고리 필터의 분류
  tag: 배지(Azure/AI/...)    → 카드 상단 배지
  icon: 아이콘 키            → cloud | ai | security | data | modernwork | app
  date: 2026-08-20 14:30     → 업데이트 일시(시간까지 기록). 카드에는 날짜만 표시.
  image: solutions/thumbs/파일.jpg → (선택) 대표 이미지. docs 기준 경로 또는 https URL.
  요약 문장                  → 카드 본문 설명

  대표 이미지(image)
  ------------------------------------------------------------
  · 새 디자인(v2) 홈의 '추천 콘텐츠'에 썸네일로 표시됩니다(권장 16:9, 800×450 JPG).
  · 슬라이드형 자료는 첫 장(표지)을 캡처해 solutions/thumbs/ 에 넣으면 됩니다.
  · 생략하면 카테고리 아이콘으로 대신 표시합니다.

  공통
  ------------------------------------------------------------
  · '#' 로 시작하거나 '<!-- -->' 로 감싼 줄은 주석으로 무시됩니다.
  · slug 또는 url 중 하나가 있어야 카드가 표시됩니다.
    (둘 다 있으면 slug 방식이 우선합니다.)
  · 상단 태그 필터로 분류를 선택하고, 그 아래 전체 너비로 카드를 표시합니다.
    (기본 섹션 이름은 '전체', 전체 리스트를 최신순으로 표시)
  · 한 화면에 최대 3행까지 표시하고, 그 이상은 하단 페이지 네비게이션으로 이동합니다.
  · date 는 시간까지 기록하며, 전체에서 가장 최근 항목에 '최신' 배지가 붙습니다.

  관련 워크샵 (선택, 최대 2개)
  ------------------------------------------------------------
  각 솔루션에 관련 워크샵을 최대 2개까지 연결할 수 있습니다.
  카드 오른쪽 '워크샵 바로가기' 영역에 버튼으로 표시되며, 없으면 표시되지 않습니다.

  workshop: 워크샵 이름 | https://github.com/...   → 이름과 링크(| 구분)
  workshop: https://github.com/...                     → 이름 생략 시 URL 표시
  ============================================================
-->

<!-- ── URL 추가 방식 (외부 링크) ─────────────────────────── -->

### Azure Container Apps 개요 — 아키텍처부터 스케일·네트워킹·보안까지
url: https://microsoft.github.io/azure-solution-hub/solutions/azure-container-apps/aca-overview.html
category: 앱 혁신 & DevOps
tag: Azure
tags: Serverless, Container
products: Azure Container Apps, Azure Functions
icon: app
date: 2026-12-07 12:15
image: solutions/thumbs/aca-overview.jpg
Environment, 워크로드 프로필, 리비전 구조부터 Ingress, KEDA 기반 스케일, ACA Jobs, 네트워크 구성과 보안을 살펴봅니다. Azure Functions on Container Apps와 GitHub Actions 배포 자동화까지 Azure Container Apps의 핵심을 정리한 발표 자료입니다.

### Azure 인프라 기초 — 거버넌스부터 네트워크·컴퓨팅까지
url: https://microsoft.github.io/azure-solution-hub/solutions/azure-overview/Azure%20Workshop.html
category: 클라우드 & 인프라
tag: Azure
icon: cloud
date: 2026-12-03
image: solutions/thumbs/azure-overview.jpg
workshop: Azure Basic Workshop | https://microsoft.github.io/azure-solution-hub/workshop.html?slug=azure-basic-workshop
Microsoft Entra ID, 구독, RBAC, Azure Policy로 리소스를 관리하는 방법부터 가상 네트워크, 컴퓨팅, 스토리지의 핵심 개념을 살펴봅니다. 네트워크 보안과 Azure Monitor를 활용한 운영 모니터링도 소개합니다.

### Why Build AI on Azure? — 원페이지
url: https://hijigoo.github.io/why-build-ai-on-azure/why-build-ai-on-azure-onepage.html
category: AI & 데이터
tag: AI
tags: AI, Azure OpenAI, Architecture
icon: ai
date: 2026-08-20 09:30
image: solutions/thumbs/why-build-ai-on-azure.jpg
workshop: Azure AI Foundry Workshop | https://github.com/Anna-Jeong-MS/AzureAIFoundryWorkshop
Azure에서 AI를 구축해야 하는 이유를 한 페이지로 정리한 원페이지 요약 자료.

### Microsoft Foundry 네트워크 격리
url: https://hijigoo.github.io/why-build-ai-on-azure/samples/foundry-network-isolation/foundry-network-isolation.html
category: 보안 & 거버넌스
tag: Security
tags: Security, Microsoft Foundry, Network
icon: security
date: 2026-08-19 17:20
image: solutions/thumbs/foundry-network-isolation.jpg
사설 경계(Private Boundary) 안에서 에이전트를 안전하게 운영하는 Microsoft Foundry 네트워크 격리 가이드.
