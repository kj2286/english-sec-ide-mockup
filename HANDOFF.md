# HANDOFF — english_sec_mvp_IDE_Style_mockup

## 마지막 작업 (2026-05-29)
- GitHub 레포 `Post-Math/english_sec_mvp_IDE_Style_mockup` 를 로컬에 클론
- `npm install` 완료 (deps: react18 + vite5 + cmdk + zustand + react-hotkeys-hook)
- `npm run build` 성공 (335KB JS · 55KB CSS, 16:53 빌드)
- Vercel 배포 진행 중 — `vercel deploy --prod --yes --scope gangs-5471s-projects --name english-sec-ide-mockup` 백그라운드 실행 (task `byy4vubhe`)
- 이전 2회 시도 실패: (1) `--scope` 누락 → 추가, (2) 자동 감지 프로젝트명 대문자 포함 → `english-sec-ide-mockup` 로 명시

## 멈춘 지점
- 완료. 프로덕션 배포 + 200 OK 응답 확인.

## 배포 URL
- **프로덕션**: https://english-sec-ide-mockup.vercel.app
- 인스턴스: https://english-sec-ide-mockup-gtfj7cjzy-gangs-5471s-projects.vercel.app
- 인스펙터: https://vercel.com/gangs-5471s-projects/english-sec-ide-mockup/7pmVf2URUzf6EsJ4mgbgoymHu6jN
- 빌드: 335.88KB JS · 55.85KB CSS · 143 modules · 20s 배포

## 다음 할 일
- Vercel 대시보드에서 GitHub 레포 연결 (Git Integration) — 이후 GitHub push 시 자동 재배포
- IDE shell PoC 다음 단계 (IndexedDB·TipTap 본문 편집기)

## 미해결 이슈 / 주의
- 프로젝트명을 `english-sec-ide-mockup` 로 강제 지정. 첫 배포 후 `vercel link` 로 로컬에 .vercel/ 캐시될 예정 — 이후 배포는 `--name` 없이도 동작.
- `.gitignore` 는 클론 시 동일 (수정 없음). Harness 가 감지한 변경은 npm 캐시 영향 가능.
- TypeScript build 성공 했으나 다음 PoC 단계(IndexedDB·TipTap)는 미구현. README §"구현된 것" 참고.
