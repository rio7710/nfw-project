import { jwtDecode } from 'jwt-decode';
import { getToken } from './token';

export const isAdmin = () => {
  try {
    const token = getToken();
    if (!token) return false;
    const decoded = jwtDecode(token);
    return decoded.role === 'ADMIN';
  } catch (error) {
    console.error('토큰 검증 실패:', error);
    return false;
  }
};

export const checkPermission = (resource) => {
  try {
    const token = getToken();
    if (!token) return false;
    
    const decoded = jwtDecode(token);
    
    // 관리자는 모든 권한을 가짐
    if (decoded.role === 'ADMIN') return true;
    
    // 리소스의 생성자인 경우 권한 있음
    if (resource?.instructor?._id === decoded.id) return true;
    
    console.log('Permission Check:', {
      userId: decoded.id,
      instructorId: resource?.instructor?._id,
      role: decoded.role
    });
    
    return false;
  } catch (error) {
    console.error('권한 검증 실패:', error);
    return false;
  }
};
