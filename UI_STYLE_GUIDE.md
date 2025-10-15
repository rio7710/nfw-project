# UI Style Guide

## 공통 컴포넌트 스타일

### 카드 및 컨테이너 스타일

| 요소 | 클래스 | 설명 |
|------|--------|------|
| 카드 그림자 | `shadow` | 기본 그림자 효과 (shadow-md 대신 사용) |
| 카드 모서리 | `rounded` | 기본 라운드 처리 (rounded-lg 대신 사용) |
| 컨테이너 여백 | `p-4` 또는 `p-6` | 내부 여백 |
| 호버 효과 | `hover:shadow-md hover:bg-gray-50` | 마우스 오버시 효과 |

### 텍스트 스타일

| 요소 | 클래스 | 설명 |
|------|--------|------|
| 제목 (h1) | `text-2xl font-bold text-gray-800` | 메인 제목 |
| 서브 제목 | `text-lg font-semibold text-gray-700` | 섹션 제목 |
| 본문 텍스트 | `text-sm text-gray-600` | 기본 텍스트 |
| 보조 텍스트 | `text-sm text-gray-500` | 부가 정보 |

### 버튼 스타일

| 종류 | 클래스 | 설명 |
|------|--------|------|
| 기본 버튼 | `px-4 py-2 rounded text-sm font-medium` | 기본 버튼 구조 |
| 주요 버튼 | `bg-blue-500 text-white hover:bg-blue-600` | 주요 동작 버튼 |
| 보조 버튼 | `bg-gray-100 text-gray-700 hover:bg-gray-200` | 보조 동작 버튼 |
| 위험 버튼 | `bg-red-500 text-white hover:bg-red-600` | 삭제 등 위험 동작 |

### 테이블/리스트 스타일

| 요소 | 클래스 | 설명 |
|------|--------|------|
| 테이블 헤더 | `text-sm font-medium text-gray-500` | 테이블 컬럼 헤더 |
| 테이블 셀 | `text-sm text-gray-900` | 테이블 데이터 셀 |
| 리스트 아이템 | `p-4 hover:bg-gray-50` | 리스트 각 항목 |

### 상태 표시

| 종류 | 클래스 | 설명 |
|------|--------|------|
| 성공 | `text-green-700 bg-green-100` | 성공 상태 배지 |
| 경고 | `text-yellow-700 bg-yellow-100` | 경고 상태 배지 |
| 에러 | `text-red-700 bg-red-100` | 에러 상태 배지 |
| 정보 | `text-blue-700 bg-blue-100` | 정보 상태 배지 |

### 레이아웃 구조

| 요소 | 클래스 | 설명 |
|------|--------|------|
| 페이지 컨테이너 | `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` | 페이지 전체 래퍼 |
| 섹션 구분 | `space-y-6` | 섹션 간 간격 |
| 그리드 레이아웃 | `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6` | 반응형 그리드 |

## 사용 예시

```jsx
// 카드 컴포넌트 예시
<div className="p-4 shadow rounded hover:shadow-md hover:bg-gray-50">
  <h2 className="text-lg font-semibold text-gray-700">제목</h2>
  <p className="text-sm text-gray-600">내용</p>
  <div className="mt-4">
    <button className="px-4 py-2 rounded text-sm font-medium bg-blue-500 text-white hover:bg-blue-600">
      버튼
    </button>
  </div>
</div>
```
