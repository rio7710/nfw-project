import { useEffect, useState } from 'react';
import EditUserModal from './EditUserModal';

const UserTable = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [myId, setMyId] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  const getRoleDisplay = (role) => {
    const roleMap = {
      'admin': '관리자',
      'instructor': '강사',
      'student': '학생'
    };
    return roleMap[role] || '학생';
  };

  useEffect(() => {
    fetchUsers();
    fetchMe();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('사용자 조회 실패');

      const data = await res.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMe = async () => {
    try {
      const res = await fetch('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMyId(data._id);
    } catch (err) {
      console.error('❌ 본인 정보 조회 실패');
    }
  };

  const toggleAdmin = async (id, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/admin/users/${id}/toggle-admin`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('권한 변경 실패');
      fetchUsers(); // 목록 갱신
    } catch (err) {
      alert('❌ 관리자 권한 변경 실패: ' + err.message);
    }
  };

  const deleteUser = async (id) => {
    const confirm = window.confirm('정말 삭제하시겠습니까?');
    if (!confirm) return;

    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('삭제 실패');
      fetchUsers();
    } catch (err) {
      alert('❌ 삭제 실패: ' + err.message);
    }
  };

  const handleEditClick = (user, e) => {
    if (e) e.stopPropagation();
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleModalClose = (updated = false) => {
    setIsModalOpen(false);
    setSelectedUser(null);
    if (updated) fetchUsers();
  };

  return (
    <div>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이름</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이메일</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">관리자</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">그룹</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">분류</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">가입일</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">액션</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">{u.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{u.email}</td>
                <td className="px-6 py-4 text-center">
                  {u.isAdmin ? (
                    <span className="inline-block w-5 h-5 text-green-500">✔️</span>
                  ) : (
                    <span className="inline-block w-5 h-5 text-red-500">✖️</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{u.group}</td>
                <td className="px-6 py-4 whitespace-nowrap">{getRoleDisplay(u.role)}</td>
                <td className="px-6 py-4 text-center whitespace-nowrap">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-center space-x-2">
                  {u._id !== myId ? (
                    <>
                      <button
                        onClick={() => toggleAdmin(u._id)}
                        className="px-2 py-1 bg-yellow-400 text-white rounded text-xs hover:bg-yellow-500 shadow"
                      >
                        {u.isAdmin ? '해제' : '승격'}
                      </button>
                      <button
                        onClick={() => deleteUser(u._id)}
                        className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 shadow"
                      >
                        삭제
                      </button>
                      <button
                        onClick={() => handleEditClick(u)}
                        className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 shadow"
                      >
                        편집
                      </button>
                    </>
                  ) : (
                    <span className="text-gray-400 text-xs">본인</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ 편집 모달 */}
      {isModalOpen && selectedUser && (
        <EditUserModal user={selectedUser} onClose={handleModalClose} />
      )}
    </div>
  );
};

export default UserTable;
