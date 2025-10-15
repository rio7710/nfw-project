import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BottomBar from './components/BottomBar';
import Navbar from './components/Navbar';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Debug from './pages/Debug';
import Login from './pages/Login';
import Register from './pages/Register';

import CreateLecturePage from './pages/CreateLecturePage';
import InstructorListPage from './pages/InstructorListPage';
import InstructorRegisterPage from './pages/InstructorRegisterPage';
import LectureDetailPage from './pages/LectureDetailPage';
import LectureListPage from './pages/LectureListPage';
import ProfilePage from './pages/ProfilePage';

import LecturePlanEditPage from './pages/LecturePlanEditPage';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Toaster position="top-right" />
      <div className="pb-16"> {/* Bottom Bar를 위한 여백 */}
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/debug" element={<Debug />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/lectures" element={<LectureListPage />} />
  <Route path="/lectures/create" element={<CreateLecturePage />} />
        <Route path="/lectures/:lectureId" element={<LectureDetailPage />} />
        <Route path="/lectures/:lectureId/edit" element={<LecturePlanEditPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/instructor-register" element={<InstructorRegisterPage />} />
        <Route path="/instructor-register/:id" element={<InstructorRegisterPage />} />
        <Route path="/instructors" element={<InstructorListPage />} />
        {/* ✅ 대시보드 하위 탭 라우팅 위해 /* 추가 */}
        <Route path="/admin/*" element={<AdminDashboard />} />
        {/* 404 → 로그인으로 보내기 */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      </div>
      <BottomBar />
    </BrowserRouter>
  );
}

export default App;
