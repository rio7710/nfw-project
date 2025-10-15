import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createLecture, updateLecture } from '../api/lecture';
import SessionModalEditor from '../components/SessionModalEditor';

const CreateLecturePage = () => {
  const location = useLocation();
  const { selectedLecture, sessions: initialSessions } = location.state || {};
  
  const [title, setTitle] = useState(selectedLecture?.title || '');
  const [description, setDescription] = useState(selectedLecture?.description || '');
  const [objective, setObjective] = useState(selectedLecture?.objective || '');
  const [lectureId, setLectureId] = useState(selectedLecture?.id || null);
  const [error, setError] = useState(null);
  const [sessions, setSessions] = useState(initialSessions || []);
  const dragItem = useRef();
  const dragOverItem = useRef();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (!title.trim()) {
        setError('강의 제목을 입력해주세요.');
        return;
      }

      if (!description.trim()) {
        setError('강의 설명을 입력해주세요.');
        return;
      }

      let lecture;
      
      // If lectureId exists, update lecture. If not, create new lecture
      if (lectureId) {
        try {
          lecture = await updateLecture(lectureId, {
            title: title.trim(),
            description: description.trim()
          });
          console.log('Updated lecture:', lecture);
        } catch (err) {
          console.error('Error updating lecture:', err);
          setError('강의 수정에 실패했습니다.');
          return;
        }
      } else {
        try {
          lecture = await createLecture({ 
            title: title.trim(), 
            description: description.trim() 
          });
          console.log('Created lecture:', lecture);
        } catch (err) {
          console.error('Error creating lecture:', err);
          setError('강의 생성에 실패했습니다.');
          return;
        }
      }
      
      const currentId = lectureId || lecture._id;
      
      // Create or update lecture plan with sessions
      const planData = {
        introduction: description.trim(),
        objective: objective.trim() || '학습 목표를 입력해주세요.',
        weeklyPlans: sessions.map((s, index) => ({
          week: s.number,
          topic: s.title || '',
          content: s.content || ''
        })),
        sessions: sessions,
        evaluation: { midterm: 30, final: 40, assignments: 20, attendance: 10 },
        textbook: '주교재 정보입니다.'
      };

      console.log('Saving lecture plan:', planData);

      const response = await fetch(`/api/lectures/${currentId}/plan`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify(planData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '강의 계획 저장에 실패했습니다.');
      }

      const createdPlan = await response.json();
      console.log('Created plan:', createdPlan);

      if (createdPlan?.data?.sessions) {
        const updated = createdPlan.data.sessions.map(m => ({ 
          ...(m.session || {}), 
          number: m.number 
        }));
        setSessions(updated);
      }

      alert('강의가 등록되었습니다.');
      navigate(`/lectures/${currentId}`);
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      setError(err.message || '강의 등록에 실패했습니다.');
    }
  };

  return (
    <div className="full-bleed">
      <div className="max-w-screen-xl mx-auto px-8 py-8">
        <h1 className="text-3xl font-bold text-purple-700 mb-6">강의 등록</h1>
        {error && <p className="text-red-500">{error}</p>}
    <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-semibold">강의 제목</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block mb-1 font-semibold">강의 설명</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border rounded" rows={4} />
        </div>
        <div>
          <label className="block mb-1 font-semibold">학습 목표</label>
          <textarea 
            value={objective} 
            onChange={(e) => setObjective(e.target.value)} 
            className="w-full p-2 border rounded" 
            rows={4}
            placeholder="이 강의를 통해 학습하게 될 목표를 입력해주세요."
          />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-4 py-2 bg-purple-700 text-white rounded">등록</button>
        </div>
        
        <hr />
        <div>
          <h2 className="text-xl font-semibold mb-2">차시(세션) 설정</h2>
          <SessionModalEditor sessions={sessions} setSessions={setSessions} onSaveToServer={() => { alert('먼저 강의를 등록한 후 세션을 서버에 저장하세요.'); }} />
        </div>
      </form>
      </div>
    </div>
  );
};

export default CreateLecturePage;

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
