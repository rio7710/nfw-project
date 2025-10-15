const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ✅ JWT 키 설정 (환경변수 우선, 없을 경우 기본값 사용)
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

/**
 * 👤 회원가입 처리
 * - 필수 항목: 이름, 이메일, 비밀번호
 * - 이메일 중복 방지
 */
const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 필수 입력 체크
    if (!name || !email || !password) {
      return res.status(400).json({ error: '이름, 이메일, 비밀번호는 모두 필수입니다.' });
    }

    // 중복 이메일 확인
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: '이미 등록된 이메일입니다.' });
    }

    // 사용자 생성
    const user = new User({ name, email, password });
    await user.save();

    res.status(201).json(user);
  } catch (err) {
    console.error('❌ 사용자 등록 실패:', err);
    res.status(500).json({ error: '서버 오류로 등록에 실패했습니다.' });
  }
};

/**
 * 👥 전체 사용자 목록 조회 (관리자용)
 * - 비밀번호 필드 제외
 */
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: '사용자 목록을 불러오지 못했습니다.' });
  }
};

/**
 * 🔐 로그인 처리
 * - 이메일 + 비밀번호 비교 (현재는 평문 비교, bcrypt 미적용)
 * - 로그인 성공 시 JWT 토큰 발급
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 입력 확인
    if (!email || !password) {
      return res.status(400).json({ error: '이메일과 비밀번호를 입력하세요.' });
    }

    // 사용자 존재 여부 확인
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: '등록되지 않은 이메일입니다.' });
    }

    // 비밀번호 비교 (🔒 현재는 평문, bcrypt 적용 예정)
    if (user.password !== password) {
      return res.status(401).json({ error: '비밀번호가 틀렸습니다.' });
    }

    // JWT 토큰 생성 (payload: { id: user._id })
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    // 사용자 정보와 함께 토큰 반환
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      }
    });
  } catch (err) {
    console.error('❌ 로그인 오류:', err);
    res.status(500).json({ error: '로그인 중 오류가 발생했습니다.' });
  }
};

/**
 * 🙋 내 정보 조회
 * - 로그인된 사용자의 ID로 정보 조회
 * - 비밀번호 제외, isAdmin 포함
 */
const getCurrentUser = async (req, res) => {
  try {
    // const user = await User.findById(req.user.id).select('name email isAdmin createdAt');
    const user = await User.findById(req.user.id).select('-password'); 
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }
    res.json(user);
  } catch (err) {
    console.error('❌ 현재 사용자 조회 실패:', err);
    res.status(500).json({ error: '서버 오류' });
  }
};

// ✅ 컨트롤러 모듈 내보내기
module.exports = {
  createUser,
  getUsers,
  loginUser,
  getCurrentUser,
};
