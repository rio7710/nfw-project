# 강의 관리 시스템 API 문서

최종 수정일: 2025년 9월 5일

## 1. 인증 API

### 1.1. 로그인

#### 요청
- 메소드: `POST`
- 엔드포인트: `/api/auth/login`
- 본문:
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": {
      "token": "JWT_TOKEN",
      "user": {
        "id": "string",
        "name": "string",
        "email": "string",
        "role": "string"
      }
    },
    "message": "로그인 성공"
  }
  ```

### 1.2. 회원가입

#### 요청
- 메소드: `POST`
- 엔드포인트: `/api/auth/register`
- 본문:
  ```json
  {
    "name": "string",
    "email": "string",
    "password": "string"
  }
  ```

#### 응답
- 성공 (201):
  ```json
  {
    "success": true,
    "data": {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "string"
    },
    "message": "회원가입 성공"
  }
  ```

## 2. 강의 API

### 2.1. 강의 목록 조회

#### 요청
- 메소드: `GET`
- 엔드포인트: `/api/lectures`
- 헤더: 없음

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "string",
        "title": "string",
        "description": "string",
        "instructor": {
          "id": "string",
          "name": "string",
          "email": "string"
        },
        "code": "string",
        "createdAt": "datetime",
        "updatedAt": "datetime",
        "plan": {
          "sessions": [
            {
              "number": "number",
              "title": "string",
              "moduleGroup": "string",
              "objectives": "string",
              "content": "string",
              "durationMinutes": "number"
            }
          ]
        }
      }
    ]
  }
  ```

### 2.2. 강의 생성

#### 요청
- 메소드: `POST`
- 엔드포인트: `/api/lectures`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```
- 본문:
  ```json
  {
    "title": "string",
    "description": "string",
    "code": "string"
  }
  ```

#### 응답
- 성공 (201):
  ```json
  {
    "success": true,
    "data": {
      "id": "string",
      "title": "string",
      "description": "string",
      "code": "string",
      "createdAt": "datetime"
    },
    "message": "강의가 생성되었습니다"
  }
  ```

### 2.3. 강의 수정

#### 요청
- 메소드: `PUT`
- 엔드포인트: `/api/lectures/:id`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```
- 본문:
  ```json
  {
    "title": "string",
    "description": "string"
  }
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": {
      "id": "string",
      "title": "string",
      "description": "string",
      "updatedAt": "datetime"
    },
    "message": "강의가 수정되었습니다"
  }
  ```

### 2.4. 강의 계획서 관리

#### 계획서 생성/수정
- 메소드: `POST`
- 엔드포인트: `/api/lectures/:id/plan`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```
- 본문:
  ```json
  {
    "introduction": "string",
    "objective": "string",
    "weeklyPlans": [
      {
        "week": "number",
        "topic": "string",
        "content": "string"
      }
    ],
    "sessions": [
      {
        "number": "number",
        "moduleGroup": "string",
        "title": "string",
        "objectives": "string",
        "content": "string",
        "durationMinutes": "number"
      }
    ],
    "evaluation": {
      "midterm": "number",
      "final": "number",
      "assignments": "number",
      "attendance": "number"
    },
    "textbook": "string"
  }
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": {
      "id": "string",
      "lectureId": "string",
      "introduction": "string",
      "objective": "string",
      "weeklyPlans": [],
      "sessions": [],
      "evaluation": {},
      "textbook": "string",
      "updatedAt": "datetime"
    },
    "message": "강의 계획서가 저장되었습니다"
  }
  ```

## 3. 세션 API

### 3.1. 세션 목록 조회

#### 요청
- 메소드: `GET`
- 엔드포인트: `/api/lectures/:id/sessions`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "string",
        "number": "number",
        "title": "string",
        "moduleGroup": "string",
        "objectives": "string",
        "content": "string",
        "durationMinutes": "number",
        "createdAt": "datetime",
        "updatedAt": "datetime"
      }
    ]
  }
  ```

## 4. 관리자 API

### 4.1. 사용자 목록 조회

#### 요청
- 메소드: `GET`
- 엔드포인트: `/api/admin/users`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "string",
        "name": "string",
        "email": "string",
        "role": "string",
        "createdAt": "datetime",
        "updatedAt": "datetime"
      }
    ]
  }
  ```

### 4.2. 사용자 정보 수정

#### 요청
- 메소드: `PUT`
- 엔드포인트: `/api/admin/users/:id`
- 헤더:
  ```text
  Authorization: Bearer JWT_TOKEN
  ```
- 본문:
  ```json
  {
    "name": "string",
    "email": "string",
    "role": "string"
  }
  ```

#### 응답
- 성공 (200):
  ```json
  {
    "success": true,
    "data": {
      "id": "string",
      "name": "string",
      "email": "string",
      "role": "string",
      "updatedAt": "datetime"
    },
    "message": "사용자 정보가 수정되었습니다"
  }
  ```

## 5. 데이터 포맷

### 5.1. 시간 포맷
- 생성/수정일: `YYYY-MM-DD HH:mm:ss`
- 상대적 시간 표시:
  - 24시간 이내: "N시간 전"
  - 1일 이내: "N분 전"
  - 그 외: "YYYY-MM-DD"

### 5.2. 강의 시간
- 총 강의 시간: "N시간 M분"
- 세션별 시간: 분 단위

## 6. 에러 응답

### 6.1. 공통 에러 포맷
```json
{
  "success": false,
  "error": {
    "code": "string",
    "message": "string"
  }
}
```

### 6.2. 주요 에러 코드
- `AUTH_REQUIRED`: 인증 필요
- `INVALID_TOKEN`: 유효하지 않은 토큰
- `NOT_FOUND`: 리소스 없음
- `FORBIDDEN`: 접근 권한 없음
- `VALIDATION_ERROR`: 입력값 검증 실패
