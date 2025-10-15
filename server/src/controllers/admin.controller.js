const User = require('../models/User');

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: '사용자 목록 조회 실패' });
  }
};

exports.toggleAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: '사용자 없음' });

    user.isAdmin = !user.isAdmin;
    await user.save();
    res.json({ message: '관리자 권한 변경됨', isAdmin: user.isAdmin });
  } catch (err) {
    res.status(500).json({ error: '권한 변경 실패' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: '사용자 없음' });
    res.json({ message: '삭제됨' });
  } catch (err) {
    res.status(500).json({ error: '삭제 실패' });
  }
};

// ✅ 사용자 정보 수정 (MCP 방식, 부분 업데이트)
exports.updateUser = async (req, res) => {
  try {
    const { name, email, isAdmin } = req.body;
 console.log('🟡 PATCH 요청 데이터:', req.body); // ✅ 이 부분 추가
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (email !== undefined) updateFields.email = email;

    // ✅ isAdmin은 명시적으로 true일 때만 true, 나머진 false
    updateFields.isAdmin = isAdmin === true;
  console.log('🟢 isAdmin 포함됨:', isAdmin); // ✅ 여기 확인
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    console.log('✅ 사용자 수정 완료:', {
      id: updatedUser._id,
      변경된내용: updateFields,
    });
  console.log('✅ 업데이트 완료:', updatedUser); // ✅ 최종 로그
    res.json({ message: '사용자 정보가 수정되었습니다.', user: updatedUser });
  } catch (err) {
    console.error('❌ 사용자 수정 실패:', err);
    res.status(500).json({ error: '사용자 정보 수정 중 오류 발생' });
  }
};
