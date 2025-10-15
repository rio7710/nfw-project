# 회원가입 필드 명세서

**공통 {
  강사로 등록할려면 모두 입력 필수
  데이터 구현은 모델 파일을 먼저만들고 나와 검증후 추가파일 제작
}

## 1. 필수 필드 (Required)

### 1.1. 기본 정보

- ✅ `email` (이메일)
  - 형식: `example@domain.com`
  - 용도: 로그인 ID로 사용
  - 유효성 검사: 이메일 형식, 중복 확인 필요()

- ✅ `password` (비밀번호)
  - 형식: 영문/숫자/특수문자 조합 8-20자
  - 유효성 검사:
    - 최소 8자 이상
    - 최소 1개의 대문자
    - 최소 1개의 특수문자
    - 연속된 문자 3개 이상 사용 불가

- ✅ `name` (이름)
  - 형식: 2-50자 한글/영문
  - 용도: 실명 사용
  - 유효성 검사: 특수문자 제외

   사용자(학생),강사, 강사메니져, 과목메니져, 관리자 셀렉하여 가입 기본값은 사용자(학생)

## 2. 선택 필드 (Optional)

### 2.1. 부가 정보

- ❌ `phoneNumber` (전화번호)
  - 형식: 010-XXXX-XXXX
  - 용도: 연락처 정보
  - 기본값: "000-0000-0000"
  - 유효성 검사: 전화번호 형식 (숫자와 하이픈만 허용)
  - 비고: 선택 입력 항목
  -
- ❌ `nickname` (닉네임)
  - 형식: 2-20자 한글/영문/숫자
  - 용도: 커뮤니티 활동명
  - 기본값: 이름과 동일
  - 필수 입력
  -
- ❌ `birthDate` (생년월일)
  - 형식: YYYY-MM-DD
  - 용도: 연령 확인
  - 유효성 검사: 날짜 형식
  - 선택입력
- ❌ `gender` (성별)
  - 옵션: 남성/여성/기타
  - 용도: 통계
  - 선택

- ❌ `address` (주소)
  - 구성: 선택
    - 우편번호 : 키워드 모듈 모달형식 또는 팝업으로 구현
    - 기본주소 : 우편번호 기반 기본주소 입력
    - 상세주소 : 사용자 입력
    - 비고 외부 모듈 사용해도 됨
    - 지금은 그냥 필드로 구현

- ❌ `profileImage` (프로필 이미지)
  - 형식: JPG/PNG
  - 최대 크기: 5MB
  - 기본값: 기본 프로필 이미지
  - 기본은 기본 이미지로 처리
  - 선택

### 2.2. 교육 관련 정보

- ❌ `academicBackground` (학력)
  - 옵션: 고졸/전문대졸/대졸/대학원졸
  - 용도: 강의 추천
  - 여러 학력을 쓸수 있게 추가 "+" 버튼기능 구현

- ❌ `major` (전공)
  - 형식: 자유 입력
  - 용도: 강의 추천
  - 학력의 하위 댑스로 학력과 맵핑 학력:전공 = 1:n 맵핑 가능하게 구현
  - 여러 학력을 쓸수 있게 추가 "+" 버튼기능 구현

- ❌ `occupation` (주요직업)
  - 형식: 자유 입력
  - 용도: 통계 및 강의 추천
  - 여러 주요직업을 쓸수 있게 추가 "+" 버튼기능 구현
  - 회사명 + 추가 필드 회사근속기간(시작이~종료일 포맷은 yyyy.mm.dd 종료일이 값이 없을시 시작일과 동일하게 처리)

  - `teachingExperience` (주요 강의 경력)
  - 필요데이터  타이틀, 년월일
  - 용도: 강사 등록 시 참고
  - 여러 주요 강의 경력을 쓸수 있게 추가 "+" 버튼기능 구현
  - 년수뿐 아니라 강의 타이틀 필드로 필요함
  
  추가 필드로 논문 및 저서 도 필요함
  데이터는 타이틀, 년월일,비고
  
  추가 필드

## 3. 예상 추가 필드 (Future)

### 3.1. 추가 고려사항

- `phoneVerification` (전화번호 인증)
  - 형식: SMS 인증 코드
  - 용도: 본인 인증
  - 구현 예정:
    - 외부 인증 서버 연동
    - SMS 인증 시스템 구축
    - 인증 이력 관리
  - 상태: 인증 서버 연동 준비 중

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
