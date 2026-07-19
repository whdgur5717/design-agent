# Design Engineer

Design Engineer는 프로젝트의 디자인 원칙과 실제 UI 구현을 함께 관리하는
Codex 플러그인입니다.

디자인 결정을 프로젝트 안의 `.design` 문서에 기록하고, 컴포넌트 코드,
디자인 토큰, CSS, Storybook, 테스트와 실제 화면이 그 결정을 계속 따르도록
작업합니다.

## 설치

```sh
codex plugin marketplace add whdgur5717/design-agent
codex plugin add design-engineer@design-engineer
```

설치 후 새로운 Codex 대화에서 플러그인을 사용할 수 있습니다.

## 기본 흐름

```text
init → work → check
```

### 1. Initialize

프로젝트에서 처음 한 번 실행합니다.

```text
$design-system-init 이 프로젝트의 디자인 시스템을 초기화해.
```

Initialize는 기존 프로젝트를 조사하고 다음 내용을 `.design`에 정리합니다.

- 제품의 사용자, 목적과 제약
- 색상, 타이포그래피, 간격과 레이아웃
- 접근성, 상태, 모션과 반응형 원칙
- 기존 컴포넌트, 스타일, Storybook과 테스트 위치

기존 디자인 결정과 프로젝트 구조는 가능한 한 보존합니다.

### 2. Work

초기화 이후 UI를 만들거나 변경할 때 사용합니다.

```text
$design-system-work Button에 로딩 상태를 추가해.
```

Work는 관련 디자인 문서를 먼저 읽습니다. 새로운 공통 규칙이나 컴포넌트가
필요하면 `.design` 문서를 먼저 작성하거나 수정한 뒤 실제 코드를 변경합니다.

예를 들어 Button 변경은 다음 순서로 진행됩니다.

```text
.design/components/button.md
    ↓
디자인 토큰과 CSS
    ↓
Button 구현
    ↓
Storybook과 테스트
    ↓
실제 화면 확인
```

기존 문서에 필요한 결정이 이미 있다면 문서를 새로 만들지 않고 그 내용을
근거로 구현합니다.

### 3. Check

디자인 문서와 실제 결과가 일치하는지 검사합니다.

```text
$design-system-check Button이 디자인 시스템과 일치하는지 확인해.
```

Check는 다음 내용을 확인합니다.

- 디자인 문서와 생성된 토큰 및 CSS
- 컴포넌트 구현과 실제 사용처
- Storybook과 테스트
- 상태, 화면 크기와 입력 방식에 따른 렌더링 결과

문제가 발견되면 원본이나 코드를 직접 바꾸지 않고 무엇이 다른지 보고합니다.
수정은 다시 Work에서 진행합니다.

## Component 문서

재사용 가능한 컴포넌트는 `.design/components` 아래에 프로젝트의 계약으로
기록됩니다.

```md
---
implementation: src/components/Button.tsx
storybook: src/components/Button.stories.tsx
tests:
  - src/components/Button.test.tsx
---

# Button

## Overview

사용자가 즉시 실행할 수 있는 동작을 나타낸다.

## Anatomy

- 레이블
- 선택적 아이콘
- 로딩 표시기

## Behavior

- 로딩 중에는 추가 실행을 받지 않는다.
- 비활성 상태에서는 실행되지 않는다.

## Accessibility

- Enter와 Space로 실행할 수 있어야 한다.
- 키보드 포커스가 시각적으로 보여야 한다.

## Verification

- 로딩 중 여러 번 클릭해도 동작이 추가로 실행되지 않는다.
- 비활성 버튼은 마우스와 키보드 입력으로 실행되지 않는다.
```

Work는 이 문서를 기준으로 구현과 테스트를 변경하고, Check는 문서에 적힌
동작이 실제 코드와 화면에서 지켜지는지 확인합니다.

## 생성되는 구조

```text
.design/
├── config.json
├── product.md
├── foundations/
├── assets/
├── components/
└── patterns/
```

- `product.md`: 제품과 사용자 맥락
- `foundations/`: 색상, 타이포그래피, 간격, 접근성 등의 공통 원칙
- `assets/`: 프로젝트가 사용하는 재사용 가능 에셋
- `components/`: 재사용 가능한 컴포넌트의 동작 계약
- `patterns/`: 여러 컴포넌트가 함께 구성되는 반복적인 화면 흐름

## 자연어로 사용하기

Skill 이름을 직접 지정하지 않고 요청할 수도 있습니다.

```text
이 프로젝트의 디자인 시스템을 설정해.
```

```text
설정 화면에 사용할 Toggle 컴포넌트를 만들고 디자인 문서와 테스트도 맞춰줘.
```

```text
현재 UI와 디자인 문서 사이에 어긋난 부분이 있는지 검사해.
```
