import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchMe } from '../api/auth'; // Assuming you have a fetchMe function
import { fetchLecturePlan, saveLecturePlan } from '../api/lecture';
import SessionModalEditor from '../components/SessionModalEditor';

const LecturePlanEditPage = () => {
  const { lectureId } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState({
    introduction: '',
    objective: '',
    weeklyPlans: [{ week: 1, topic: '', content: '' }],
  sessions: [],
    evaluation: { midterm: 0, final: 0, assignments: 0, attendance: 0 },
    textbook: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInstructor, setIsInstructor] = useState(false);
  const dragItem = useRef();
  const dragOverItem = useRef();

  useEffect(() => {
    const getData = async () => {
      try {
        const user = await fetchMe();
        const existingPlan = await fetchLecturePlan(lectureId);
        
        if (existingPlan) {
          // Ensure weeklyPlans is not empty for the form
          if (!existingPlan.weeklyPlans || existingPlan.weeklyPlans.length === 0) {
            existingPlan.weeklyPlans = [{ week: 1, topic: '', content: '' }];
          }
          setPlan(existingPlan);
          // Check if the current user is the instructor
          setIsInstructor(user.id === existingPlan.lecture.instructor._id);
        } else {
            // If no plan, we need to fetch the lecture to check for instructor
            const lectureResponse = await fetch(`/api/lectures/${lectureId}`);
            const lectureData = await lectureResponse.json();
            if(lectureData.success) {
                 setIsInstructor(user.id === lectureData.data.instructor._id);
            }
        }

      } catch (err) {
        setError('데이터를 불러오는 데 실패했습니다.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, [lectureId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPlan({ ...plan, [name]: value });
  };

  const handleEvaluationChange = (e) => {
    const { name, value } = e.target;
    setPlan({
      ...plan,
      evaluation: { ...plan.evaluation, [name]: Number(value) },
    });
  };

  const handleWeeklyPlanChange = (index, e) => {
    const { name, value } = e.target;
    const updatedWeeklyPlans = [...plan.weeklyPlans];
    updatedWeeklyPlans[index] = { ...updatedWeeklyPlans[index], [name]: value };
    setPlan({ ...plan, weeklyPlans: updatedWeeklyPlans });
  };

  const addWeek = () => {
    const nextWeek = plan.weeklyPlans.length + 1;
    setPlan({
      ...plan,
      weeklyPlans: [...plan.weeklyPlans, { week: nextWeek, topic: '', content: '' }],
    });
  };

  const removeWeek = (index) => {
    const updatedWeeklyPlans = plan.weeklyPlans.filter((_, i) => i !== index);
    setPlan({ ...plan, weeklyPlans: updatedWeeklyPlans });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // 데이터 유효성 검사
    const totalEvaluation = Object.values(plan.evaluation).reduce((sum, val) => sum + val, 0);
    if (totalEvaluation !== 100) {
      setError('평가 비율의 합이 100%가 되어야 합니다.');
      return;
    }

    if (!plan.weeklyPlans || plan.weeklyPlans.length === 0) {
      setError('최소 1주차 이상의 계획이 필요합니다.');
      return;
    }

    // 빈 주차 계획 검사
    const emptyWeeks = plan.weeklyPlans.filter(week => !week.topic.trim() || !week.content.trim());
    if (emptyWeeks.length > 0) {
      setError('모든 주차의 주제와 내용을 입력해주세요.');
      return;
    }

    try {
      console.log('Saving lecture plan:', plan);
      const saved = await saveLecturePlan(lectureId, {
        ...plan,
        weeklyPlans: plan.weeklyPlans.map(week => ({
          ...week,
          topic: week.topic.trim(),
          content: week.content.trim()
        }))
      });

      console.log('Server response:', saved);
      
      if (saved) {
        if (saved.sessions) {
          const updated = saved.sessions.map(m => ({ 
            ...(m.session || {}), 
            number: m.number 
          }));
          setPlan(prev => ({ ...prev, sessions: updated }));
        }
        alert('강의 계획서가 저장되었습니다.');
        navigate(`/lectures/${lectureId}`);
      } else {
        throw new Error('서버 응답이 올바르지 않습니다.');
      }
    } catch (err) {
      console.error('Error saving lecture plan:', err);
      setError(err.response?.data?.message || '강의 계획서 저장에 실패했습니다. 다시 시도해주세요.');
    }
  };

  if (loading) return <div className="p-8">로딩 중...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!isInstructor) return <div className="p-8 text-red-500">이 강의 계획서를 수정할 권한이 없습니다.</div>;

  return (
    <form onSubmit={handleSubmit} className="p-8 space-y-8">
      <h1 className="text-3xl font-bold text-purple-700">강의 계획서 편집</h1>
      
      <div>
        <label className="block text-xl font-semibold mb-2">강의 소개</label>
        <textarea name="introduction" value={plan.introduction} onChange={handleInputChange} className="w-full p-2 border rounded" rows="4"></textarea>
      </div>

      <div>
        <label className="block text-xl font-semibold mb-2">학습 목표</label>
        <textarea name="objective" value={plan.objective} onChange={handleInputChange} className="w-full p-2 border rounded" rows="4"></textarea>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">주차별 계획</h2>
        {plan.weeklyPlans.map((week, index) => (
          <div key={index} className="p-4 border rounded mb-4 space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="font-bold">{week.week}주차</h3>
              <button type="button" onClick={() => removeWeek(index)} className="text-red-500">삭제</button>
            </div>
            <input type="text" name="topic" placeholder="주제" value={week.topic} onChange={(e) => handleWeeklyPlanChange(index, e)} className="w-full p-2 border rounded" />
            <textarea name="content" placeholder="내용" value={week.content} onChange={(e) => handleWeeklyPlanChange(index, e)} className="w-full p-2 border rounded" rows="2"></textarea>
          </div>
        ))}
        <button type="button" onClick={addWeek} className="mt-2 px-4 py-2 bg-gray-200 rounded">주차 추가</button>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-2">평가 비율</h2>
        <div className="grid grid-cols-2 gap-4">
          <input type="number" name="midterm" placeholder="중간고사" value={plan.evaluation.midterm} onChange={handleEvaluationChange} className="w-full p-2 border rounded" />
          <input type="number" name="final" placeholder="기말고사" value={plan.evaluation.final} onChange={handleEvaluationChange} className="w-full p-2 border rounded" />
          <input type="number" name="assignments" placeholder="과제" value={plan.evaluation.assignments} onChange={handleEvaluationChange} className="w-full p-2 border rounded" />
          <input type="number" name="attendance" placeholder="출석" value={plan.evaluation.attendance} onChange={handleEvaluationChange} className="w-full p-2 border rounded" />
        </div>
      </div>

      <div>
        <label className="block text-xl font-semibold mb-2">교재</label>
        <input type="text" name="textbook" value={plan.textbook} onChange={handleInputChange} className="w-full p-2 border rounded" />
      </div>

      <div id="sessions" ref={(el) => {
        // URL에 #sessions가 있으면 해당 섹션으로 스크롤
        if (el && window.location.hash === '#sessions') {
          setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      }}>
        <h2 className="text-2xl font-semibold mb-4">차시(세션) 설정</h2>
        {/* 한 줄 리스트로 표시하고 편집/추가는 모달로 처리 */}
        <SessionModalEditor sessions={plan.sessions || []} setSessions={(s) => setPlan({ ...plan, sessions: s })} onSaveToServer={async () => {
          try {
            const saved = await saveLecturePlan(lectureId, plan);
            if (saved && saved.sessions && saved.sessions.length) {
              const updated = saved.sessions.map(m => ({ ...(m.session || {}), number: m.number }));
              setPlan({ ...plan, sessions: updated });
              alert('서버에 저장되었습니다. 외부키가 생성되면 자동으로 표시됩니다.');
            }
          } catch (err) {
            alert('서버 저장에 실패했습니다. 콘솔을 확인하세요.');
            console.error(err);
          }
        }} />
      </div>

      <button type="submit" className="px-6 py-3 bg-purple-700 text-white font-bold rounded-lg hover:bg-purple-800">저장하기</button>
    </form>
  );
};

export default LecturePlanEditPage;

const emptySession = () => ({ number: 1, moduleGroup: '', title: '', objectives: '', content: '', durationMinutes: 5, category: '' });

function SessionEditor({ sessions, setSessions, dragItem, dragOverItem }) {
  const addSession = () => setSessions([...sessions, { ...emptySession(), number: sessions.length + 1 }]);
  const removeSession = (index) => {
    const next = sessions.filter((_, i) => i !== index).map((s, idx) => ({ ...s, number: idx + 1 }));
    setSessions(next);
  };

  const handleChange = (index, key, value) => {
    const next = [...sessions];
    next[index] = { ...next[index], [key]: value };
    setSessions(next);
  };

  const onDragStart = (e, position) => {
    dragItem.current = position;
  };

  const onDragEnter = (e, position) => {
    dragOverItem.current = position;
  };

  const onDragEnd = () => {
    const copyListItems = [...sessions];
    const dragItemContent = copyListItems.splice(dragItem.current, 1)[0];
    copyListItems.splice(dragOverItem.current, 0, dragItemContent);
    // re-number
    const renumbered = copyListItems.map((s, idx) => ({ ...s, number: idx + 1 }));
    setSessions(renumbered);
    dragItem.current = null;
    dragOverItem.current = null;
  };

  return (
    <div>
      <div className="space-y-3">
        {sessions.map((s, idx) => (
          <div
            key={idx}
            draggable
            onDragStart={(e) => onDragStart(e, idx)}
            onDragEnter={(e) => onDragEnter(e, idx)}
            onDragEnd={onDragEnd}
            className="p-3 border rounded bg-white w-full flex flex-col md:flex-row md:items-start md:space-x-4"
          >
            <div className="flex-shrink-0 w-full md:w-24">
              <div className="flex items-center justify-between md:flex-col md:items-start">
                <strong className="text-sm">차시 {s.number}</strong>
                <button type="button" onClick={() => removeSession(idx)} className="text-red-500 ml-2 md:ml-0 md:mt-2">삭제</button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2 w-full">
              <input placeholder="모듈 그룹 (옵션)" value={s.moduleGroup} onChange={(e) => handleChange(idx, 'moduleGroup', e.target.value)} className="p-2 border rounded w-full" />
              <input placeholder="차시 제목" value={s.title} onChange={(e) => handleChange(idx, 'title', e.target.value)} className="p-2 border rounded w-full" />
              <input placeholder="학습 목표" value={s.objectives} onChange={(e) => handleChange(idx, 'objectives', e.target.value)} className="p-2 border rounded w-full" />

              <textarea placeholder="학습 내용" value={s.content} onChange={(e) => handleChange(idx, 'content', e.target.value)} className="p-2 border rounded md:col-span-2" rows={2} />

              <div className="flex items-center space-x-2">
                <label className="text-sm">시간</label>
                <select value={s.durationMinutes} onChange={(e) => handleChange(idx, 'durationMinutes', Number(e.target.value))} className="p-2 border rounded">
                  {[...Array(24)].map((_, i) => {
                    const val = (i + 1) * 5; // 5,10,...,120
                    return <option key={val} value={val}>{val}분</option>;
                  })}
                </select>
              </div>

              <input placeholder="분류(옵션)" value={s.category} onChange={(e) => handleChange(idx, 'category', e.target.value)} className="p-2 border rounded w-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3">
        <button type="button" onClick={addSession} className="px-3 py-1 bg-gray-200 rounded">세션 추가</button>
      </div>
    </div>
  );
}
