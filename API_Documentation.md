# NFW (Node.js Frontend Workspace) API Documentation

## 1. 인증 (Authentication)

### 1.1. 로그인

```http
POST /api/auth/login
```

**Request Body:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**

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

```http
POST /api/auth/register
```

**Request Body:**

```json
{
  "name": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**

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

## 2. 강의 관리 (Lecture Management)

### 2.1. 강의 목록 조회

```http
GET /api/lectures
```

**Response:**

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
            "session": {
              "number": "number",
              "title": "string",
              "moduleGroup": "string",
              "objectives": "string",
              "content": "string",
              "durationMinutes": "number"
            }
          }
        ]
      }
    }
  ]
}
```

### 2.2. 강의 생성

```http
POST /api/lectures
```

**Request Headers:**

```
Authorization: Bearer JWT_TOKEN
```

**Request Body:**

```json
{
  "title": "string",
  "description": "string"
}
```

### 2.3. 강의 수정

```http
PUT /api/lectures/:id
```

**Request Headers:**

```
Authorization: Bearer JWT_TOKEN
```

**Request Body:**

```json
{
  "title": "string",
  "description": "string"
}
```

### 2.4. 강의 계획서 생성/수정

```http
POST /api/lectures/:id/plan
```

**Request Headers:**

```
Authorization: Bearer JWT_TOKEN
```

**Request Body:**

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

## 3. 세션 관리 (Session Management)

### 3.1. 세션 정보

세션 데이터 구조:

```json
{
  "number": "number",
  "moduleGroup": "string",
  "title": "string",
  "objectives": "string",
  "content": "string",
  "durationMinutes": "number",
  "externalKey": "string"
}
```

## 4. 데이터 표시 형식

### 4.1. 날짜/시간 형식

- 생성일/수정일: `YYYY/MM/DD (HH:mm:ss)`
- 목록에서의 날짜 표시:
  - 24시간 이내: "N시간 전"
  - 1일 이내: "N분 전"
  - 그 외: `YYYY년 MM월 DD일`

### 4.2. 강의 시간 표시

- 총 강의 시간: "N시간 M분" 형식
  - 시간이 0인 경우 분만 표시
  - 예: "2시간 30분", "45분"

## 5. 권한 관리

### 5.1. 강의 수정 권한

- 강의 생성자(instructor)만 수정 가능
- 권한 없는 경우 403 Forbidden 반환

### 5.2. 관리자 권한

- 모든 강의 조회/관리 가능
- 사용자 관리 가능

## 6. 주요 기능별 화면

### 6.1. 강의 목록

- 강의 제목
- 강사 정보
- 총 차시 수
- 총 강의 시간
- 생성일/수정일
- 상태 표시

### 6.2. 강의 상세

- 강의 기본 정보 (제목, 설명, 강사)
- 강의 계획서
  - 강의 소개
  - 학습 목표
  - 주차별 계획
  - 차시(세션) 목록
- 생성/수정 시간 정보

### 6.3. 관리자 대시보드

- 사용자 관리
- 강의 관리
  - 강의 목록
  - 총 차시
  - 총 강의 시간
  - 상태 관리
