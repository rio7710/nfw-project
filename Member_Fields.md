# 회원가입 필드 명세서

작성일: 2025년 9월 5일

## 1. 필수 필드 (Required)

### 1.1. 기본 정보

- `email` (이메일)
  - 형식: <example@domain.com>
  - 용도: 로그인 ID로 사용
  - 유효성 검사: 이메일 형식, 중복 확인 필요

- `password` (비밀번호)
  - 형식: 영문/숫자/특수문자 조합 8-20자
  - 유효성 검사:
    - 최소 8자 이상
    - 최소 1개의 대문자
    - 최소 1개의 특수문자
    - 연속된 문자 3개 이상 사용 불가

- `name` (이름)
  - 형식: 2-50자 한글/영문
  - 용도: 실명 사용
  - 유효성 검사: 특수문자 제외

- `phoneNumber` (전화번호)
  - 형식: 010-XXXX-XXXX
  - 용도: 본인 인증 및 비상 연락
  - 유효성 검사: 전화번호 형식

## 2. 선택 필드 (Optional)

### 2.1. 부가 정보

- `nickname` (닉네임)
  - 형식: 2-20자 한글/영문/숫자
  - 용도: 커뮤니티 활동명
  - 기본값: 이름과 동일

- `birthDate` (생년월일)
  - 형식: YYYY-MM-DD
  - 용도: 연령 확인
  - 유효성 검사: 날짜 형식

- `gender` (성별)
  - 옵션: 남성/여성/기타
  - 용도: 통계

- `address` (주소)
  - 구성:
    - 우편번호
    - 기본주소
    - 상세주소

- `profileImage` (프로필 이미지)
  - 형식: JPG/PNG
  - 최대 크기: 5MB
  - 기본값: 기본 프로필 이미지

### 2.2. 교육 관련 정보

- `academicBackground` (학력)
  - 옵션: 고졸/전문대졸/대졸/대학원졸
  - 용도: 강의 추천

- `major` (전공)
  - 형식: 자유 입력
  - 용도: 강의 추천

- `occupation` (직업)
  - 형식: 자유 입력
  - 용도: 통계 및 강의 추천

## 3. 예상 추가 필드 (Future)

### 3.1. 추가 고려사항

- `interests` (관심 분야)
  - 형식: 다중 선택
  - 용도: 강의 추천
  - 구현 방법: 체크박스 목록

- `notification` (알림 설정)
  - 이메일 수신 동의
  - SMS 수신 동의
  - 마케팅 정보 수신 동의

- `socialLinks` (소셜 미디어)
  - GitHub
  - LinkedIn
  - 개인 웹사이트

- `teachingExperience` (강의 경력)
  - 형식: 년수 선택
  - 용도: 강사 등록 시 참고

## 4. 구현 우선순위

### 4.1. 1차 구현 (필수)

1. 이메일
2. 비밀번호
3. 이름
4. 전화번호

### 4.2. 2차 구현 (선택)

1. 닉네임
2. 생년월일
3. 성별
4. 주소

### 4.3. 3차 구현 (추가)

1. 학력/전공
2. 관심 분야
3. 알림 설정
4. 소셜 링크

## 5. 데이터베이스 스키마 고려사항

### 5.1. 사용자 기본 테이블

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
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
    academic_background VARCHAR(50),
    major VARCHAR(100),
    occupation VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```
