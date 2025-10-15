import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import LectureTable from '../../components/admin/LectureTable';
import UserTable from '../../components/admin/UserTable';

const tabClass = (isActive) =>
  `px-4 py-2 font-semibold ${
    isActive ? 'border-b-2 border-purple-700 text-purple-700' : 'text-gray-500'
  }`;

const AdminDashboard = () => {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-purple-700 mb-4">🛠 관리자 대시보드</h1>

      {/* 탭 메뉴 */}
      <div className="flex space-x-4 mb-6 border-b pb-2">
        <NavLink to="/admin/users" className={({ isActive }) => tabClass(isActive)}>
          👥 사용자
        </NavLink>
        <NavLink to="/admin/lectures" className={({ isActive }) => tabClass(isActive)}>
          📚 강의 관리
        </NavLink>
        <button disabled className="px-4 py-2 text-gray-400 cursor-not-allowed">
          📊 통계 (준비중)
        </button>
      </div>

      {/* 탭 내용: 대시보드 내부 라우팅 */}
      <Routes>
        {/* /admin 진입 시 기본 탭을 users로 고정 */}
        <Route index element={<Navigate to="users" replace />} />
        <Route path="users" element={<UserTable />} />
        <Route path="lectures" element={<LectureTable />} />
        {/* 이상한 경로면 users로 */}
        <Route path="*" element={<Navigate to="users" replace />} />
      </Routes>
    </div>
  );
};

export default AdminDashboard;
