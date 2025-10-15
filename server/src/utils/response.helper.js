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

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (email !== undefined) updateFields.email = email;
    if (isAdmin !== undefined) updateFields.isAdmin = isAdmin;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    res.json({ message: '사용자 정보가 수정되었습니다.', user: updatedUser });
  } catch (err) {
    console.error('❌ 사용자 수정 실패:', err);
    res.status(500).json({ error: '사용자 정보 수정 중 오류 발생' });
  }
};

// Generic response helpers used across controllers
exports.success = (res, data = null, status = 200, message = 'OK') => {
  return res.status(status).json({ success: true, data, message });
};

exports.error = (res, message = 'Error', status = 500, details = null) => {
  return res.status(status).json({ success: false, message, details });
};
