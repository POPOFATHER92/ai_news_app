---
description: 매일 아침 프로젝트 상태 점검 (변경 사항, 최근 커밋, main과의 차이)
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), Bash(git rev-parse:*), Bash(git rev-list:*), Bash(git fetch:*)
---

매일 아침 이 프로젝트의 상태를 점검합니다. 아래 세 가지를 차례로 확인하고, 결과를 한국어로 짧게 정리해 주세요. 파일을 수정하거나 커밋·push하지 말고 읽기만 합니다.

## 1. 현재 변경 사항

- `git status --short --branch`로 현재 브랜치와 변경된 파일을 확인합니다.
- 변경이 있으면 `git diff --stat`과 `git diff --cached --stat`으로 규모를 보여 줍니다.
- 수정됨 / 스테이징됨 / 새 파일(추적 안 됨)로 나눠 정리하고, 변경이 없으면 「변경 사항 없음」이라고 알려 줍니다.

## 2. 최근 커밋 5개

- `git log -5 --pretty=format:"%h %ad %an %s" --date=short`로 최근 커밋 5개를 보여 줍니다.
- 해시, 날짜, 작성자, 메시지를 표로 정리합니다.

## 3. 현재 브랜치와 main의 차이

- `git fetch origin --quiet`로 원격 정보를 먼저 갱신합니다. 실패하면(오프라인 등) 그 사실을 알리고 로컬 정보로 계속합니다.
- 현재 브랜치가 main이 아니면:
  - `git rev-list --left-right --count main...HEAD`로 main보다 앞선 커밋 수와 뒤처진 커밋 수를 구합니다.
  - `git log --oneline main..HEAD`로 main에 없는 커밋 목록을 보여 줍니다.
  - `git diff --stat main...HEAD`로 바뀐 파일 수와 줄 수를 요약합니다.
- 현재 브랜치가 main이면 main 자체를 비교 대상으로 삼는 대신, `git rev-list --left-right --count origin/main...main`으로 GitHub(origin/main)과 비교해 push·pull할 커밋 수를 알려 줍니다.

## 정리 형식

마지막에 다음처럼 한눈에 보이는 요약을 붙입니다.

- 브랜치: `<현재 브랜치>`
- 변경 사항: N개 파일 (또는 없음)
- main 대비: N커밋 앞섬 / N커밋 뒤처짐
- 오늘 할 일 제안: 커밋하지 않은 변경, push하지 않은 커밋, main에서 받아 올 커밋 등 눈에 띄는 것이 있으면 한두 줄로 제안
