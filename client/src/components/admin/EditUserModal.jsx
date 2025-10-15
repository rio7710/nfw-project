import { useEffect, useState } from 'react';

const EditUserModal = ({ user, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    isAdmin: false,
    createdAt: '',
    _id: '',
    phoneNumber: '',
    role: 'student', // 기본값을 student로 설정
    group: '',
    birthDate: '',
    gender: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const users = await res.json();
        const updatedUser = users.find((u) => u._id === user._id);
        if (!updatedUser) return setError('사용자 정보를 찾을 수 없습니다.');

        setFormData({
          name: updatedUser.name || '',
          email: updatedUser.email || '',
          isAdmin: updatedUser.isAdmin || false,
          createdAt: updatedUser.createdAt || '',
          _id: updatedUser._id || '',
          role: updatedUser.role || 'student', // 기존 role 정보 사용, 없으면 student
        });
      } catch (err) {
        setError('사용자 정보 불러오기 실패');
      }
    };

    fetchUser();
  }, [user._id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const { 
      name, 
      email, 
      isAdmin, 
      phoneNumber, 
      role, 
      group, 
      birthDate, 
      gender 
    } = formData;

    try {
      const res = await fetch(`/api/admin/users/${formData._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          email,
          isAdmin: !!isAdmin,
          phoneNumber,
          role,
          group,
          birthDate,
          gender
        }),
      });

    if (!res.ok) throw new Error('수정 실패');

    onClose(true); // 테이블 갱신 트리거
  } catch (err) {
    setError('저장 중 오류가 발생했습니다.');
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white w-[400px] p-6 rounded shadow">
        <h2 className="text-lg font-bold mb-4 text-blue-700">사용자 정보 수정</h2>

        {error && <div className="text-red-500 text-sm mb-2">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm font-semibold block mb-1">ID</label>
            <input
              type="text"
              value={formData._id}
              disabled
              className="w-full border px-2 py-1 text-gray-500 bg-gray-100 rounded"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1">이름</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1">이메일</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1">전화번호</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1">생년월일</label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold block mb-1">역할</label>
              <select
                name="role"
                value={formData.role || 'student'}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              >
                <option value="student">학생(사용자)</option>
                <option value="instructor">강사</option>
                <option value="admin">관리자</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1">성별</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              >
                <option value="">선택하세요</option>
                <option value="male">남성</option>
                <option value="female">여성</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">그룹</label>
            <input
              type="text"
              name="group"
              value={formData.group}
              onChange={handleChange}
              className="w-full border px-2 py-1 rounded"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">이름</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full border px-2 py-1 rounded"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">이메일</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border px-2 py-1 rounded"
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-1">가입일</label>
            <input
              type="text"
              value={new Date(formData.createdAt).toLocaleString()}
              disabled
              className="w-full border px-2 py-1 text-gray-500 bg-gray-100 rounded"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="isAdmin"
              checked={formData.isAdmin}
              onChange={handleChange}
            />
            <label className="text-sm font-semibold">관리자 권한</label>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={() => onClose(false)}
              className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              닫기
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {loading ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
