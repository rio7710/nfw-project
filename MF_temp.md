# 회원가입 필드 명세서

작성일: 2025년 9월 5일

## 1. 필수 필드 (Required)

### 1.1. 기본 정보

- ✅ `email` (이메일)
  - 타입: 텍스트 (이메일 형식)
  - 형식: `example@domain.com`
  - 용도: 로그인 ID로 사용
  - 유효성 검사: 이메일 형식(@포함), 중복 확인 필요
  - 최대 길이: 100자

- ✅ `password` (비밀번호)
  - 타입: 텍스트 (암호화 저장)
  - 형식: 영문/숫자/특수문자 조합 8-20자
  - 유효성 검사:
    - 최소 8자 이상
    - 최소 1개의 대문자
    - 최소 1개의 특수문자
    - 연속된 문자 3개 이상 사용 불가
  - 저장: bcrypt 해시

- ✅ `name` (이름)
  - 타입: 텍스트
  - 형식: 2-50자 한글/영문
  - 용도: 실명 사용
  - 유효성 검사: 특수문자 제외
  - 최대 길이: 50자

- ✅ `role` (사용자 역할)
  - 타입: Enum
  - 옵션: ["user", "instructor", "instructor_manager", "lecture_manager", "admin"]
  - 표시: ["학습자", "강사", "강사 관리자", "강의 관리자", "시스템 관리자"]
  - 기본값: "user" (학습자)
  - 입력 UI: 라디오 버튼
  - 권한:
    - 학습자: 강의 수강
    - 강사: 강의 개설/관리
    - 강사 관리자: 강사 승인/관리
    - 강의 관리자: 강의 승인/관리
    - 시스템 관리자: 전체 시스템 관리
  - 비고: 역할 변경은 관리자 승인 필요

## 2. 선택 필드 (Optional)

### 2.1. 부가 정보

- ❌ `phoneNumber` (전화번호)
  - 타입: 텍스트 (숫자와 하이픈)
  - 형식: 010-XXXX-XXXX
  - 용도: 연락처 정보
  - 유효성 검사: 전화번호 형식
  - 기본값: "000-0000-0000"
  - 최대 길이: 13자

- ❌ `nickname` (닉네임)
  - 타입: 텍스트
  - 형식: 2-20자 한글/영문/숫자
  - 용도: 커뮤니티 활동명
  - 기본값: 이름과 동일
  - 최대 길이: 20자

- ❌ `birthDate` (생년월일)
  - 타입: Date
  - 형식: YYYY-MM-DD
  - 용도: 연령 확인
  - 유효성 검사: 날짜 형식
  - 입력 UI: 달력 선택기

- ❌ `gender` (성별)
  - 타입: Enum
  - 옵션: ["male", "female", "other"]
  - 표시: ["남성", "여성", "기타"]
  - 용도: 통계
  - 입력 UI: 라디오 버튼

- ❌ `address` (주소)
  - 타입: Object
  - 구성:
    - `postalCode`: 텍스트 (5자리 숫자)
    - `basicAddress`: 텍스트 (200자)
    - `detailAddress`: 텍스트 (200자)
  - 입력 UI: 우편번호 검색 연동

- ❌ `profileImage` (프로필 이미지)
  - 타입: 파일 (이미지)
  - 형식: JPG/PNG
  - 최대 크기: 5MB
  - 기본값: "/assets/default-profile.png"
  - 저장 위치: S3 또는 로컬 스토리지

### 2.2. 교육 관련 정보

- ❌ `academicBackground` (학력)
  - 타입: Object
  - 구성:
    - `level`: Enum (학력 수준)
      - 옵션: ["high", "college", "bachelor", "master"]
      - 표시: ["고졸", "전문대졸", "대졸", "대학원졸"]
    - `schoolName`: 텍스트 (학교명)
      - 최대 길이: 20자
      - 예시: "서울대학교", "한양대학교" 등
    - `majors`: Array[Object] (전공 정보 목록)
      - 전공 정보 구조:
        - `name`: 텍스트 (전공명)
          - 최대 길이: 50자
          - 예시: "컴퓨터공학과", "경영학과"
        - `category`: Enum (계열)
          - 옵션: ["engineering", "humanities", "social", "natural", "art", "education", "other"]
          - 표시: ["공학계열", "인문계열", "사회계열", "자연계열", "예체능계열", "교육계열", "기타"]
        - `type`: Enum (전공 유형)
          - 옵션: ["main", "double", "minor"]
          - 표시: ["주전공", "복수전공", "부전공"]
  - 입력 UI:
    - 학력 수준: 셀렉트 박스
    - 학교명: 텍스트 입력 필드
    - 전공: 학교명 입력 후 활성화
      - 전공명: 텍스트 입력 필드
      - 계열: 셀렉트 박스
  - 용도: 강의 추천 및 학력 인증
  - 비고: 전공 정보는 고졸 외 학력 선택 시에만 입력 가능

- ❌ `careers` (경력 사항)
  - 타입: Array[Object]
  - 구성:
    - `companyName`: 텍스트 (회사명)
      - 최대 길이: 50자
      - 예시: "삼성전자", "현대자동차" 등
    - `position`: 텍스트 (직급/직책)
      - 최대 길이: 30자
      - 예시: "책임연구원", "수석 개발자" 등
    - `department`: 텍스트 (부서)
      - 최대 길이: 30자
      - 예시: "연구개발팀", "교육개발부" 등
    - `startDate`: Date (입사일)
      - 형식: YYYY-MM-DD
      - 유효성 검사: 현재 날짜 이전
    - `endDate`: Date (퇴사일)
      - 형식: YYYY-MM-DD
      - 기본값: null (재직중인 경우)
    - `currentlyEmployed`: Boolean (재직중 여부)
      - true: 재직중
      - false: 퇴사
    - `description`: 텍스트 (주요 업무)
      - 최대 길이: 500자
      - 형식: 자유 입력
  - 입력 UI:
    - 경력 추가 버튼으로 새 항목 추가
    - 회사명/직급: 텍스트 입력 필드
    - 입/퇴사일: 달력 선택기
    - 재직중 체크박스: 체크 시 퇴사일 비활성화
    - 삭제 버튼: 개별 경력 항목 삭제
  - 정렬: 최신 경력이 상단에 표시
  - 용도: 경력 관리 및 강의 자격 검증

- ❌ `teachingExperience` (교육/연구 이력)
  - 타입: Object
  - 구성:
    - `lectures`: Array[Object] (강의 이력)
      - `name`: 텍스트 (강의명)
        - 최대 길이: 100자
      - `institution`: 텍스트 (강의 기관)
        - 최대 길이: 50자
      - `startDate`: Date (시작일)
      - `endDate`: Date (종료일)
      - `satisfaction`: Number (만족도)
        - 범위: 1-5
      - `notes`: 텍스트 (비고)
        - 최대 길이: 500자
    - `certificates`: Array[Object] (자격증)
      - `name`: 텍스트 (자격증명)
        - 최대 길이: 100자
      - `issuer`: 텍스트 (발급 기관)
        - 최대 길이: 50자
      - `issueDate`: Date (취득일)
      - `certificationCode`: 텍스트 (발급 코드)
        - 최대 길이: 50자
    - `papers`: Array[Object] (논문)
      - `title`: 텍스트 (논문명)
        - 최대 길이: 200자
      - `publisher`: 텍스트 (등재 기관)
        - 최대 길이: 100자
      - `publishDate`: Date (등재일)
      - `paperCode`: 텍스트 (논문 코드)
        - 최대 길이: 50자
    - `books`: Array[Object] (저서)
      - `title`: 텍스트 (저서명)
        - 최대 길이: 200자
      - `publisher`: 텍스트 (출판사)
        - 최대 길이: 100자
      - `publishDate`: Date (출간일)
      - `isbn`: 텍스트 (ISBN 코드)
        - 최대 길이: 20자
  - 입력 UI:
    - 각 섹션별 추가/수정/삭제 버튼
    - 날짜 필드: 달력 선택기
    - 만족도: 별점 선택
    - 코드 필드: 직접 입력
  - 용도: 강사 자격 및 전문성 검증

## 3. 예상 추가 필드 (Future)

### 3.1. 추가 고려사항

- `phoneVerification` (전화번호 인증)
  - 타입: Object
  - 구성:
    - `verificationCode`: 텍스트 (6자리 숫자)
    - `verifiedAt`: Timestamp
    - `isVerified`: Boolean
  - 구현 예정:
    - 외부 인증 서버 연동
    - SMS 인증 시스템 구축
    - 인증 이력 관리

- `interests` (관심 분야)
  - 타입: Array<String>
  - 형식: 다중 선택
  - 용도: 강의 추천
  - 입력 UI: 체크박스 목록

- `notification` (알림 설정)
  - 타입: Object
  - 구성:
    - `emailConsent`: Boolean
    - `smsConsent`: Boolean
    - `marketingConsent`: Boolean
  - 입력 UI: 체크박스 그룹

- `socialLinks` (소셜 미디어)
  - 타입: Object
  - 구성:
    - `github`: URL
    - `linkedin`: URL
    - `website`: URL
  - 유효성 검사: URL 형식

## 4. 구현 우선순위

### 4.1. 1차 구현 (현재)

1. ✅ 이메일 (완료)
2. ✅ 비밀번호 (완료)
3. ✅ 이름 (완료)

### 4.2. 2차 구현 (다음 단계)

1. ❌ 전화번호 (수기입력)
2. ❌ 닉네임
3. ❌ 성별
4. ❌ 생년월일

### 4.3. 3차 구현 (추후)

1. ❌ 주소 (우편번호 검색 연동)
2. ❌ 프로필 이미지 (S3 연동)
3. ❌ 학력/전공
4. ❌ 교육/연구 이력
   - ❌ 강의 이력
   - ❌ 자격증
   - ❌ 논문
   - ❌ 저서
5. ❌ 경력 사항
6. ❌ 관심 분야

### 4.4. 최종 구현 (고도화)

1. ❌ 전화번호 인증 시스템
2. ❌ 소셜 미디어 연동
3. ❌ 알림 설정

## 5. 데이터베이스 스키마 고려사항

### 5.1. 사용자 기본 테이블

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20) DEFAULT '000-0000-0000',
    nickname VARCHAR(20),
    birth_date DATE,
    gender VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 5.2. 사용자 부가정보 테이블

```sql
CREATE TABLE user_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    address_postal_code VARCHAR(10),
    address_basic VARCHAR(200),
    address_detail VARCHAR(200),
    profile_image_url VARCHAR(255),
    academic_level VARCHAR(20),
    school_name VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_careers (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    company_name VARCHAR(50) NOT NULL,
    position VARCHAR(30),
    department VARCHAR(30),
    start_date DATE NOT NULL,
    end_date DATE,
    currently_employed BOOLEAN DEFAULT false,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE teaching_lectures (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    name VARCHAR(100) NOT NULL,
    institution VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    satisfaction TINYINT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE teaching_certificates (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    name VARCHAR(100) NOT NULL,
    issuer VARCHAR(50) NOT NULL,
    issue_date DATE NOT NULL,
    certification_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE research_papers (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    title VARCHAR(200) NOT NULL,
    publisher VARCHAR(100) NOT NULL,
    publish_date DATE NOT NULL,
    paper_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE published_books (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    title VARCHAR(200) NOT NULL,
    publisher VARCHAR(100) NOT NULL,
    publish_date DATE NOT NULL,
    isbn VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```
