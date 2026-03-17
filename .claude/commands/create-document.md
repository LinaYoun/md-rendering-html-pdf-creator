---
description: Markdown 파일을 HTML(복사 버튼 포함)과 PDF로 변환합니다.
allowed-tools: Read, Write, Bash, Glob, Edit
---

사용자가 제공한 마크다운 파일을 읽고, HTML과 PDF 문서를 생성하세요.

## 입력

$ARGUMENTS

- 인자가 파일 경로이면 해당 파일을 사용
- 인자가 없으면 현재 디렉토리에서 .md 파일을 찾아서 사용자에게 어떤 파일을 변환할지 확인

## 변환 스크립트

프로젝트 루트의 `generate-pdf.mjs` 스크립트를 사용합니다. 스크립트가 없으면 아래 내용으로 생성하세요.

### generate-pdf.mjs 생성 시 요구사항

1. `marked`와 `puppeteer` 패키지가 필요합니다 (없으면 `npm install marked puppeteer` 실행)
2. 명령줄 인자로 마크다운 파일 경로를 받습니다: `node generate-pdf.mjs "파일명.md"`
3. 출력 파일은 입력 파일과 같은 디렉토리에 같은 이름으로 `.html`과 `.pdf` 확장자로 생성

### HTML 스타일 요구사항

- Google Fonts: Noto Sans KR (본문), JetBrains Mono (코드)
- 제목 색상: #0f3460, 본문 색상: #1a1a2e
- 코드 블록: 다크 테마 (#1e1e2e 배경), 언어 라벨 표시
- 인라인 코드: 밝은 파란 배경 (#e8eaf6)

### 복사 버튼 요구사항 (Mac/Windows 모두 동작)

- 각 코드 블록 우측 상단에 복사 버튼 배치
- `navigator.clipboard.writeText()` API 우선 사용
- 폴백: `document.execCommand('copy')` (비HTTPS 환경/구형 브라우저용)
- 복사 성공 시 "복사 완료" 피드백 2초간 표시
- 인쇄/PDF 시 복사 버튼 숨김 (@media print)

### Mermaid 다이어그램 렌더링 요구사항

- 마크다운의 ` ```mermaid ` 코드 블록을 실제 다이어그램으로 렌더링
- `marked`의 커스텀 렌더러로 mermaid 코드 블록을 `<div class="mermaid">` 태그로 변환 (코드 블록이 아닌 렌더링 가능한 div로)
- Mermaid JS를 CDN(`https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs`)에서 ESM 모듈로 로드
- `mermaid.initialize({ startOnLoad: true, theme: 'default' })` 설정
- `.mermaid` 컨테이너: 밝은 배경(#f8f9fa), 테두리(#e0e0e0), 둥근 모서리, 중앙 정렬
- PDF 생성 시 Puppeteer에서 Mermaid 렌더링 완료를 대기한 후 PDF 출력

### PDF 요구사항

- A4 용지, 배경색 인쇄 활성화
- 여백: 상하 20mm, 좌우 15mm
- Puppeteer headless 모드로 생성

## 실행 절차

1. 마크다운 파일 경로 확인
2. `generate-pdf.mjs`가 없으면 위 요구사항대로 생성 (패키지 설치 포함)
3. `generate-pdf.mjs`가 이미 있으면 그대로 사용하되, 입력 파일을 인자로 전달할 수 있도록 수정이 필요하면 수정
4. `node generate-pdf.mjs "파일경로.md"` 실행
5. 생성된 파일 경로를 사용자에게 알려줌
