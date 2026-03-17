# /create-document

Markdown 파일을 스타일링된 HTML(코드 복사 버튼 포함)과 PDF로 변환하는 Claude Code 슬래시 커맨드입니다.

## 기능

- **Markdown → HTML**: Noto Sans KR / JetBrains Mono 폰트, 다크 테마 코드 블록, 언어 라벨
- **Markdown → PDF**: A4 용지, Puppeteer 기반 고품질 출력
- **코드 복사 버튼**: Clipboard API + execCommand 폴백으로 Mac/Windows 모두 지원
- **Mermaid 다이어그램**: `mermaid` 코드 블록을 실제 다이어그램으로 렌더링

## 설치

`.claude/commands/create-document.md` 파일을 프로젝트에 복사합니다.

```bash
mkdir -p .claude/commands
cp create-document.md .claude/commands/
```

## 사용법

Claude Code에서 슬래시 커맨드로 실행합니다.

```
/create-document @"파일명.md"
```

- 파일 경로를 인자로 전달하면 해당 파일을 변환
- 인자 없이 실행하면 현재 디렉토리의 `.md` 파일 목록에서 선택

## 출력

입력 파일과 같은 디렉토리에 동일한 이름으로 생성됩니다.

| 입력 | 출력 |
|------|------|
| `문서.md` | `문서.html`, `문서.pdf` |

## 의존성

첫 실행 시 자동으로 설치됩니다.

- [marked](https://www.npmjs.com/package/marked) - Markdown 파서
- [puppeteer](https://www.npmjs.com/package/puppeteer) - PDF 생성 (Chromium 포함)

## 프로젝트 구조

```
.claude/
  commands/
    create-document.md   # 슬래시 커맨드 정의
generate-pdf.mjs         # 변환 스크립트 (자동 생성)
```

## 라이선스

MIT
