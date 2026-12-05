# 변경 기록

이 프로젝트의 주요 변경을 기록합니다. 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따르며, 1.0.0 전에는 기능 추가와 동작 변경에 minor, 수정에 patch를 올립니다.

## [0.3.0](https://github.com/uos-judo-jiho/judo-motion/compare/v0.2.1...v0.3.0) - 2026-12-05

### 추가

- `@uos-judo-jiho/judo-motion/catalog`: 애니메이션을 재생하지 않는 화면(기술 목록, 필터, URL 검사)용 진입점. `<judo-motion>`을 등록하지 않고 렌더러와 키프레임도 불러오지 않아, 같은 항목을 기본 진입점에서 가져올 때(번들 66KB, gzip 22.5KB)보다 훨씬 작다(12KB, gzip 2.3KB). DOM 없는 서버에서도 쓸 수 있다. `TECHNIQUE_CATALOG`, `TECHNIQUE_CATEGORIES`, `TECHNIQUE_STATUS`, ID 목록, `isTechnique`·`isCharacter`·`isGi`를 제공한다. ([#28](https://github.com/uos-judo-jiho/judo-motion/pull/28))
- `TECHNIQUE_BASES`: 변형의 기본 이름 목록(`o-uchi-gari`, `ko-uchi-gari`). 타입 `TechniqueBase`와 같은 값을 런타임에서 쓸 수 있다. ([#28](https://github.com/uos-judo-jiho/judo-motion/pull/28))

### 변경

- `TECHNIQUE_CATALOG`가 더 이상 키프레임에 의존하지 않고, `isTechnique`·`isCharacter`·`isGi`는 ID 목록만으로 판별한다. 결과는 이전과 같으며 기존 import도 그대로 동작한다. ([#28](https://github.com/uos-judo-jiho/judo-motion/pull/28))

## [0.2.1](https://github.com/uos-judo-jiho/judo-motion/compare/v0.2.0...v0.2.1) - 2026-12-05

### 수정

- 업어치기·허리껴치기·허리후리기에서 받는 사람이 공격자의 225도 회전을 따라 화면 안쪽으로 돌아 떨어지던 문제를 고쳤다. 이제 허벅다리걸기처럼 원래 서 있던 방향 그대로 떨어지고, 공격자는 발을 11시 방향에 둔 채 상체만 메치는 쪽으로 따라 돈다. 0.2.0과 마무리 장면이 달라진다. ([#25](https://github.com/uos-judo-jiho/judo-motion/pull/25))

### 기타

- 돌아 들어가는 기술의 진입 키프레임과 안다리후리기·안뒤축걸기의 시작 자세를 공통으로 묶고, 디딘 발 미끄러짐·잡은 손 이탈·낙법 방향 테스트를 추가했다. 동작에는 영향이 없다. ([#25](https://github.com/uos-judo-jiho/judo-motion/pull/25), [#26](https://github.com/uos-judo-jiho/judo-motion/pull/26))

## [0.2.0](https://github.com/uos-judo-jiho/judo-motion/compare/v0.1.1...v0.2.0) - 2026-12-03

### 추가

- 허리껴치기(`o-goshi`) 애니메이션. 오른팔을 상대 왼겨드랑이 밑으로 넣어 허리띠 뒤를 잡고 업어치기 스텝으로 들어간다. ([#19](https://github.com/uos-judo-jiho/judo-motion/pull/19))
- 허리후리기(`harai-goshi`) 애니메이션. 틀어잡기로 들어가 오른다리로 상대 오른다리를 차올린다. ([#20](https://github.com/uos-judo-jiho/judo-motion/pull/20))
- 안다리후리기 밀어서 걸기(`o-uchi-gari-v1`) 애니메이션. 기본 이름 `o-uchi-gari`로도 재생된다. ([#21](https://github.com/uos-judo-jiho/judo-motion/pull/21), [#22](https://github.com/uos-judo-jiho/judo-motion/pull/22))
- `getTechniqueInfo`: 재생 ID나 기본 이름으로 기술 정보를 조회한다. 기본 이름은 기본 변형으로 해석한다. ([#15](https://github.com/uos-judo-jiho/judo-motion/pull/15))
- `main`에 반영된 변경을 npm `canary` 채널에 개발판으로 게시한다. ([#14](https://github.com/uos-judo-jiho/judo-motion/pull/14))
- 변경 기록(`CHANGELOG.md`)을 추가하고 npm 패키지에 포함한다. 버전을 올린 PR을 병합하면 태그, GitHub Release, npm 게시가 자동으로 진행된다. ([#24](https://github.com/uos-judo-jiho/judo-motion/pull/24))

### 변경

- 업어치기 회전을 135도에서 225도로 늘려 오른발이 11시 방향을 본다. 기존 애니메이션과 들어가는 모습이 달라진다. ([#18](https://github.com/uos-judo-jiho/judo-motion/pull/18))

### 수정

- 팔꿈치가 반대로 꺾이거나 팔이 몸통을 파고들던 문제를 보정했다. ([#16](https://github.com/uos-judo-jiho/judo-motion/pull/16))
- 카메라 각도에 따라 얼굴과 머리 모양이 틀어지던 문제를 보정했다. ([#17](https://github.com/uos-judo-jiho/judo-motion/pull/17))

## [0.1.1](https://github.com/uos-judo-jiho/judo-motion/compare/v0.1.0...v0.1.1) - 2026-11-28

### 추가

- 정면·사선·측면 카메라 뷰 지원 ([#5](https://github.com/uos-judo-jiho/judo-motion/pull/5))
- newaza 초기 작업 #4 ([#6](https://github.com/uos-judo-jiho/judo-motion/pull/6))
- 기술 카테고리 고도화 ([#10](https://github.com/uos-judo-jiho/judo-motion/pull/10))
- 개발 환경에서 TypeScript import 확장자 생략 ([#11](https://github.com/uos-judo-jiho/judo-motion/pull/11))
- npm 조직 스코프 배포 준비 ([#9](https://github.com/uos-judo-jiho/judo-motion/pull/9))

### 변경

- WebGL 셰이더를 GLSL 파일로 분리 ([#12](https://github.com/uos-judo-jiho/judo-motion/pull/12))

### 수정

- 물리 동작 및 캐릭터 버그 수정 ([#8](https://github.com/uos-judo-jiho/judo-motion/pull/8))
- 머리 장식 연결과 팔꿈치 동작 보정 ([#13](https://github.com/uos-judo-jiho/judo-motion/pull/13))

### 문서

- README에 예시 gif 첨부
- lint + size 줄이기

## [0.1.0](https://github.com/uos-judo-jiho/judo-motion/releases/tag/v0.1.0) - 2026-11-25

### 추가

- 도트 유도 기술 애니메이션 웹 컴포넌트와 스튜디오 추가 ([#1](https://github.com/uos-judo-jiho/judo-motion/pull/1))
- MIT 라이선스와 oxc 툴체인을 적용하고 타입이 있는 패키지로 설치할 수 있게 한다 ([#2](https://github.com/uos-judo-jiho/judo-motion/pull/2))

### 기타

- 저장소 초기화
