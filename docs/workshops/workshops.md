<!--
  실습 워크샵 목록
  ============================================================
  이 파일을 편집하면 메인 페이지의 "실습 워크샵" 섹션이 자동으로 갱신됩니다.

  워크샵은 두 가지 방식으로 추가할 수 있습니다.

  [방식 A] URL 추가 방식 (GitHub 레포 링크)
  ------------------------------------------------------------
  ## 카테고리 이름                → 워크샵 그룹(섹션) 제목
  ### 워크샵 제목 (배지1 / 배지2)  → 개별 워크샵. 괄호 안 값은 배지로 표시됩니다.
  설명 문장                       → 카드 본문 설명 (여러 줄 가능, 자동으로 합쳐짐)
  https://github.com/owner/repo   → 레포 링크 (한 줄에 하나)
  라벨 : https://github.com/...    → 여러 레포가 있을 때 라벨이 링크 텍스트가 됩니다.

  · 설명을 비워 두면 GitHub 레포의 설명을 자동으로 가져옵니다.
  · date: YYYY-MM-DD → 워크샵 추가 일자. 메인 페이지는 이 날짜의 최신순으로 정렬합니다.
    (최초 값은 레포 기본 브랜치의 최신 커밋 일자(KST) 기준, 레포가 여러 개면 가장 최근 값)

  [방식 B] 폴더 업로드 방식 (Markdown 직접 작성)
  ------------------------------------------------------------
  1) workshops/<슬러그>/ 폴더를 만들고 그 안에 index.md 를 작성합니다.
     (이미지는 workshops/<슬러그>/images/ 에 넣고 index.md 에서
      ![설명](images/파일명.png) 형태로 참조합니다. _template/ 폴더 참고)
  2) 아래처럼 워크샵 항목에 folder 줄을 추가합니다.

  ### 워크샵 제목 (배지)
  folder: 폴더-이름               → '워크샵 바로가기' 클릭 시
                                    workshop.html?slug=<폴더-이름> 단계형 뷰어가 열립니다.
  설명 문장                       → 카드 본문 설명
  (folder 와 GitHub 링크를 함께 두면, 상세 페이지 링크 + 레포 링크가 모두 표시됩니다.)

  워크샵 매니페스트(index.md) 형식
  ------------------------------------------------------------
  단계형 뷰어는 '## 단계 제목' 을 왼쪽 단계 네비로 만듭니다.
  각 단계에 'source: <raw README URL>' 을 적으면 원본 저장소 콘텐츠를
  실시간으로 불러와 렌더링합니다(이미지 경로 자동 보정). 자세한 형식은
  workshops/_template/index.md 를 참고하세요.

  [표준화] included: true — 자동 표준화 대상 표시
  ------------------------------------------------------------
  워크샵 항목에 'included: true' 를 추가하면 그 워크샵을 사이트
  공통 단계형 포맷으로 표준화한다는 표시입니다.
  · GitHub 레포 링크와 함께 적어 두면, 'workshop-standardization' 스킬이
    레포의 단계 폴더를 읽어 workshops/<슬러그>/index.md 를 생성하고
    'folder: <슬러그>' 를 연결합니다. (메인 렌더링에는 영향 없음)

  공통
  ------------------------------------------------------------
  · '#' 로 시작하거나 '<!-- -->' 로 감싼 줄은 주석으로 무시됩니다.
  ============================================================
-->

## 클라우드 & 인프라

### Azure Basic Workshop (L200 / 4시간)
date: 2025-09-18
included: true
folder: azure-basic-workshop
tags: Azure, Compute, Network, Storage, Security
이론 세션: Compute, Network, Storage, Security 서비스 소개. 실습 세션: 로드 밸런서, 가상 머신, SQL 데이터베이스(프라이빗 엔드포인트)를 활용한 웹 애플리케이션 구성.
https://github.com/Anna-Jeong-MS/AzureBasicWorkshop

### Azure Landing Zone Workshop (L200~300 / 4시간)
date: 2025-04-17
included: true
folder: azure-landing-zone-workshop
tags: Azure, Landing Zone, Network, Security
이론 세션: Azure Landing Zone 소개. 실습 세션: Hub-Spoke 기반의 Application Gateway(WAF v2) – Firewall – VM 기반 랜딩존 구성.
https://github.com/Azure-Samples/AzureLandingZoneWorkshop

### AKS Basic Workshop (L200~300 / 4시간)
date: 2025-04-17
tags: AKS, Kubernetes, Container, Azure
이론 세션: AKS(Azure Kubernetes Service) 소개. 실습 세션: AKS 구성 및 샘플 애플리케이션 구성.
https://github.com/Azure-Samples/AKSBasicWorkshop

### AKS Workshop Advanced — 펫 스토어 마이크로서비스 (L300 / 2~3.5시간)
date: 2026-06-15
tags: AKS, Kubernetes, Microservices, Autoscaling, GitOps, Observability, Azure OpenAI
10개 마이크로서비스(Vue.js·Rust·Go·Node.js·Python·.NET)로 구성된 펫 스토어 애플리케이션을 AKS에 배포하고 운영 기능을 단계별로 실습합니다. ACR Task 이미지 빌드, Ingress(Web App Routing / AGC / approuting-istio) 비교, HPA 기반 Pod 오토스케일링, NAP(Karpenter) 노드 자동 프로비저닝, 매니지드 Prometheus·Grafana 모니터링과 트러블슈팅, Flux v2 GitOps 드리프트 복구, Azure OpenAI 기반 AI 상품 추천 에이전트(선택)까지 다룹니다. Azure Cloud Shell만으로 진행하며 클러스터는 Azure CLI 또는 Terraform으로 생성할 수 있고, 기본·표준·심화·풀코스 경로를 선택할 수 있습니다.
https://github.com/bbiggum/azure-aks-workshop

### Azure Modernize App Workshop — AGW WAF v2 + Container Apps + PostgreSQL Private Endpoint (L300 / 3시간)
date: 2026-11-30
included: true
folder: azure-modernize-app-workshop
tags: Azure, Application Gateway, WAF, Container Apps, PostgreSQL, Private Endpoint, Key Vault
AWS 경험이 있는 엔지니어를 위한 실습 워크숍입니다. 디지털 사이니지 데모 앱을 Azure Container Apps에 배포한 뒤, Application Gateway WAF v2를 유일한 공개 진입점으로 두고 데이터베이스와 앱을 Private Endpoint로 단계적으로 잠급니다. AWS↔Azure 서비스 매핑, HTTP 동시 요청 기반 Auto Scale 테스트, WAF(DRS 2.2) 보안 테스트와 KQL 로그 분석까지 다룹니다.
https://github.com/Anna-Jeong-MS/azure-modernize-app-workshop


## AI & 데이터

### Microsoft Foundry Workshop (Code)
date: 2026-08-20
included: true
folder: foundry-agent-sdk-workshop-kr
ref: main
tags: AI, Agent, Microsoft Foundry
https://github.com/Azure-Samples/foundry-agent-sdk-workshop-kr

### Microsoft Foundry Workshop — Code & Notebook (Code / L200 / 3시간)
date: 2026-03-22
tags: AI, Microsoft Foundry, Python, Jupyter, RAG, Agent, Azure AI Search, Evaluation
새 Microsoft Foundry 포털(2026) 기준으로 Python 노트북을 따라 생성형 AI 애플리케이션과 에이전트를 코드로 구축하는 워크샵입니다. 건강·식단 조언 예제를 통해 실습 환경 구성, Foundry 프로젝트와 인증 정보 설정, Chat Completion·Embeddings·RAG(Azure AI Search), 건강 조언 에이전트 개발, 에이전트 성능 평가와 품질 모니터링까지 순서대로 학습합니다. Python 3.10+, Azure CLI, VS Code 환경이 필요합니다.
https://github.com/wonsungso/MicrosoftFoundryWorkshop-Code

### Azure AI Foundry Workshop (Portal / L200 / 4시간)
date: 2025-11-18
tags: AI, Azure AI Foundry, RAG, Agent
Azure AI Foundry를 기반으로 데이터 업로드, 임베딩, 챗봇 생성 등 핵심 기능을 직접 실습하며 AI 에이전트 개발 전 과정을 경험합니다. Semantic Kernel과 AutoGen을 활용한 다중 에이전트 연동, 모니터링, RAG 아키텍처 확장 등 실무 시나리오를 단계적으로 학습할 수 있습니다.
https://github.com/Anna-Jeong-MS/AzureAIFoundryWorkshop

### Microsoft Foundry Workshop — New Portal (Portal / L200 / 2.5시간)
date: 2026-03-22
industries: 금융
tags: AI, Microsoft Foundry, Playground, RAG, Agent, Multi-Agent
새 Microsoft Foundry 포털(2026) 기준으로 코드 없이 모델 배포 → 데이터 연결 → 에이전트 구성까지 생성형 AI 개발 흐름을 실습합니다. 모델 카탈로그에서 모델을 배포하고 채팅 플레이그라운드에서 시스템 프롬프트와 파일 업로드 기반 RAG를 실험한 뒤, 카드 이용 내역으로 고객 프로필을 추출하는 CreditProfileAgent와 이를 Connected agent로 연결해 펀드를 추천하는 FundRecommendationAgent를 구현합니다. 기존 Classic 포털 기반 Azure AI Foundry Workshop을 새 포털에 맞게 재작성한 버전입니다.
https://github.com/wonsungso/MicrosoftFoundryWorkshop-NewPortal

### Observe, Manage, and Scale Agentic AI Apps with Microsoft Foundry
date: 2026-01-25
tags: AI, Agent, Microsoft Foundry, Observability
Microsoft Foundry를 활용해 Agentic AI 애플리케이션을 구축하고, 에이전트 실행 상태를 관찰(Observe)·운영 관리(Manage)·엔터프라이즈 환경 확장(Scale)하는 방법을 실습 중심으로 다룹니다. 에이전트 오케스트레이션, 모니터링, 운영 자동화 관점의 실제 아키텍처와 Best Practice를 학습합니다.
https://github.com/haew0nsh1n/ignite25-kor-observe-manage-and-scale-agentic-ai-apps-with-microsoft-foundry

### Microsoft IQ Workshop — Foundry · Web · Fabric · Work IQ (L200 / Codespaces / 6 Labs)
date: 2026-11-17
tags: AI, RAG, Agent, Azure AI Search, Microsoft Foundry, Foundry IQ, Web IQ, Fabric IQ, Work IQ, MCP, Microsoft Fabric, Microsoft 365
Azure AI Search 에이전트형 검색(Agentic Retrieval)의 지식 베이스에 4가지 IQ 지식 소스를 하나씩 추가하며 Zava 사내 HR·복리후생 질의응답 시스템을 확장하는 6단계 노트북 실습입니다. Foundry IQ(파일·인덱스 문서), Web IQ(MCP 기반 실시간 웹 검색), Fabric IQ(Fabric 온톨로지의 제품·재고 데이터), Work IQ(Microsoft 365 메일·Teams·캘린더)를 차례로 연결하고, 최종적으로 5개 소스를 단일 요청으로 조회해 인용 기반 답변을 합성합니다. Build 2026 LAB532를 한국어 Self-paced Lab으로 재작성했으며 Codespaces 또는 로컬 VS Code에서 진행합니다.
https://github.com/wonsungso/ms-four-iq-workshop

### Voice Live E2E Evaluation Demo (Code / azd)
date: 2026-08-07
tags: AI, Voice Live, Microsoft Foundry, Agent, Evaluation, Speech
Azure Voice Live 음성 에이전트의 응답 품질을 Microsoft Foundry Evaluation으로 평가하는 엔드-투-엔드 예제입니다. azd up 한 번으로 Korea Central에 리소스와 gpt-4.1-mini를 배포하고, Prompt Agent 평가와 함께 WAV 입력 → STT → 모델 응답 → TTS 전 과정을 평가해 결과를 Foundry 포털에 제출합니다. 직접 녹음한 WAV와 JSONL 평가 데이터(multi-turn 지원)로 시나리오를 추가하고, 응답 오디오 수신률·VAD 분할 여부·평가 점수를 배포 게이트로 활용하는 방법을 다룹니다.
https://github.com/wonsungso/ms-foundry-eval-voice-agent

### Microsoft Fabric Camp
date: 2026-07-23
tags: Fabric, Data, Analytics, Lakehouse
Microsoft Fabric 전반을 하루 안에 익힐 수 있도록 구성된 핸즈온 워크샵입니다. 데이터 수집·변환, Lakehouse, Warehouse, 보고서 시각화까지 Fabric의 엔드-투-엔드 기능을 실습 중심으로 경험하며, 단계별 랩 지침을 따라 데이터 파이프라인 구축부터 분석·리포트 생성까지 학습할 수 있습니다.
https://github.com/jiyongseong/microsoft-fabric-camp/tree/main/microsoft-fabric-in-a-day

### CosmosBulkDemo — Azure Cosmos DB 대량처리 실습
date: 2025-10-25
tags: Cosmos DB, Data, .NET
.NET SDK로 Cosmos DB에 데이터를 대량 삽입하고 TTL과 RU(Request Unit) 사용량을 모니터링하는 실습 예제입니다. PowerShell 스크립트로 리소스를 자동 생성하고 콘솔 앱으로 데이터를 주입한 뒤 Azure CLI로 메트릭을 확인하도록 구성되어 있습니다.
https://github.com/yujeny/CosmosBulkDemo

### Azure Machine Learning Workshop Basic — GPU 학습 & Triton 배포 (L100~200 / Code / 4 Labs)
date: 2026-02-25
tags: AI, Azure Machine Learning, GPU, PyTorch, RAPIDS, Triton, Python
Azure Machine Learning을 처음 접하는 사용자를 위한 딥러닝 핸즈온 워크샵입니다. Azure ML Workspace와 Compute Instance 구성부터 RAPIDS(cuDF) 기반 GPU 데이터 전처리, GPU Compute Cluster에서 PyTorch 학습 Job 실행, Managed Online Endpoint에 Triton Inference Server로 모델을 배포해 실시간 추론을 테스트하는 End-to-End 흐름을 실습합니다. GPU VM 할당량(NC 시리즈 권장)이 필요하며 MS Learn의 mslearn-deep-learning을 참고해 작성되었습니다.
https://github.com/wonsungso/azure-machine-learning-workshop

### Azure IoT Hub Workshop — IoT Hub + Machine Learning (Code / azd)
date: 2026-07-20
tags: IoT, Azure IoT Hub, Azure Functions, Azure Machine Learning, Azure Storage, Event-driven, Bicep
AI Glasses 시뮬레이터의 공간 진입 이벤트를 IoT Hub(D2C)로 보내고, Azure Functions가 회의 노트와 Azure ML 주제 분석 결과를 결합해 웹 HUD에 표시하는 이벤트 기반 IoT + ML 워크샵입니다. 회의 노트를 TF-IDF + KMeans로 4개 주제로 군집화하는 ML Job, IoT Hub 트리거 Function, Key Vault 기반 디바이스 자격 증명 관리를 다룹니다. azd up 한 번으로 Bicep 인프라부터 정적 HUD까지 배포하며, Exercise 1~10 수동 학습 경로와 E2E 검증 스크립트를 제공합니다.
https://github.com/wonsungso/iot_hub_machine_learning_demo


## 앱 혁신 & DevOps

### Azure AI Gateway 기반 RAG 검색 시스템 구축
date: 2026-08-27
tags: AI, RAG, Azure AI Search, Azure OpenAI
Azure AI Search와 Azure OpenAI를 활용해 벡터 검색, 하이브리드 검색, RAG 기반 AI 검색 시스템을 직접 구현하는 핸즈온 워크샵입니다. 리소스 생성부터 모델 배포, 검색 아키텍처 구현까지 단계별 실습으로 AI 기반 검색 서비스 구축 전 과정을 학습합니다.
https://github.com/ChangJu-Ahn/Azure-AI-Gateway-KR

### Azure API Management - AI Gateway Workshop (L300 / 4시간)
date: 2026-02-26
scenarios: 관측 가능성
tags: AI, AI Gateway, Azure API Management, Azure OpenAI, Content Safety, Observability
Azure API Management(APIM)를 AI Gateway로 구성해 Azure OpenAI 기반 LLM API를 보안·관측·제어 가능한 중앙 게이트웨이로 운영하는 과정을 6단계로 실습합니다. APIM 생성과 Azure OpenAI 연동, API Key / Managed Identity 인증, Diagnostic 설정과 Log Analytics 기반 호출·토큰·지연시간 분석, Azure AI Content Safety 연동을 통한 유해 프롬프트·응답 차단, Streaming(SSE) 동작 특성을 다룹니다. 심화 과정으로 llm-token-limit 정책을 통한 모델 사용량 제어와 llm-content-safety window-size 분할 검사까지 학습합니다.
https://github.com/wonsungso/apim-aigateway-workshop

### GitHub Copilot Workshop
date: 2026-02-20
tags: GitHub Copilot, DevOps, MCP
GitHub Copilot, MCP 서버, 에이전트, GitHub CLI 등을 실습하기 위한 데모 코드와 시나리오 모음입니다. C#, Python, HTML/JS 등 다양한 언어의 샘플이 포함되어 코드 생성, 함수 확장, 자동화 플로우, 코드 리뷰 흐름, MCP 서버 연동 등을 테스트할 수 있습니다.
https://github.com/taeyo-kim/MyDemo

### GitHub Copilot Vibe Coding Workshop
date: 2025-11-21
tags: GitHub Copilot, Agent, Python, DevOps
GitHub Copilot을 활용한 Vibe Coding 실습 모음입니다. Python 기초부터 Agent 개발, 스펙 주도 개발(SDD), 미니 해커톤까지 단계별로 경험할 수 있습니다.
Python 기초 : https://github.com/HakjunMIN/python-workshop
Microsoft Agent Framework 기반 Agent 개발 : https://github.com/HakjunMIN/vibe-coding
스펙 주도 개발(SDD) 뱅킹앱 : https://github.com/HakjunMIN/SDD-banking-app
미니 해커톤 (Realtime Audio + MCP) : https://github.com/HakjunMIN/mcp-realtime-chainlit

### GenAIOps Workshop
date: 2025-06-12
tags: AI, GenAIOps, RAG, Observability
GenAIOps 전반을 다루는 실습 모음으로, RAG 평가 자동화부터 Observability, Vector Search 최적화, 파이프라이닝까지 학습할 수 있습니다.
RAG E2E Evaluation 자동화 : https://github.com/HakjunMIN/e2e-rag-evaluation
Observability 강화 Ops : https://github.com/Azure-Samples/contoso-creative-writer
Vector Search RAG 최적화 : https://github.com/HakjunMIN/rag-optimizing-sample
GenAIOps Pipelining : https://github.com/HakjunMIN/llmops-content

### Microsoft Agent Framework Workshop
date: 2026-04-20
tags: AI, Agent, Microsoft Agent Framework, Multi-Agent
Microsoft Agent Framework(MAF)를 기반으로 한 노트북 핸즈온 워크샵입니다. 기본 개념부터 멀티에이전트 딥리서치까지 실습할 수 있습니다.
MAF 기본 핸즈온 : https://github.com/HakjunMIN/maf-workshop
멀티에이전트 딥리서치 핸즈온 : https://github.com/HakjunMIN/deep-research-MAF

### Azure OpenAI Basic Workshop
date: 2026-02-12
tags: AI, Azure OpenAI, Semantic Kernel, AutoGen
노트북 기반 Azure OpenAI 기초 핸즈온 워크샵으로, Semantic Kernel과 AutoGen 워크샵을 함께 제공합니다.
Azure OpenAI 기초 핸즈온 : https://github.com/HakjunMIN/azure-ai-workshop
Semantic Kernel 워크샵 : https://github.com/HakjunMIN/sk-workshop
Autogen 워크샵 : https://github.com/HakjunMIN/autogen4-sample

### Azure Serverless Workshop
date: 2025-10-24
tags: Serverless, Functions, Event-driven, Terraform
가상의 IoT 디바이스 텔레메트리를 Azure Event Hub → Azure Functions → Azure Cosmos DB 순으로 처리하는 이벤트 기반 서버리스 아키텍처를 구축합니다. Azure API Management와 Application Insights를 포함한 엔드-투-엔드 실습을 제공하며, 인프라는 Terraform(OpenTofu 호환) 코드로 자동화되어 약 10분 내에 배포할 수 있습니다.
https://github.com/heegene-msft/azure-serverless-handson

### MS Agent Framework Hands-on Lab
date: 2025-12-03
tags: AI, Agent, Microsoft Agent Framework, Multi-Agent
Chat Agent, Tools & Functions, Multi-Agent Orchestration, MCP 등 핵심 개념과 SK/AutoGen과의 차이, Agentic Design Pattern(Reflection, Plan-and-Execute, Multi-Agent Collaboration) 구현 예시를 다룹니다. Azure OpenAI, Azure AI Search, Bing Grounding, Azure Evaluation SDK, Azure AI Foundry Agent Service 통합 예시를 포함합니다.
Repo : https://github.com/Azure/agent-innovator-lab
Basic Concepts of MS Agent Framework : https://github.com/Azure/agent-innovator-lab/blob/main/0_basic-agent/AgentFramework/1_basic-concept-with-msaf.ipynb
Reflection / Plan & Execute / Multi-Agent Pattern : https://github.com/Azure/agent-innovator-lab/tree/main/1_agentic-design-ptn
