import { useRef, useState } from 'react';

const defaultSession = {
  number: 1,
  moduleGroup: '',
  moduleType: '',
  title: '',
  objectives: '',
  content: '',
  durationMinutes: 5,
  category: '',
  externalKey: ''
};

const emptySession = () => ({ ...defaultSession });

export default function SessionModalEditor({ sessions, setSessions, onSaveToServer }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editing, setEditing] = useState(defaultSession);
  const dragItem = useRef();
  const dragOverItem = useRef();

  const openNew = () => {
    setEditing({ ...defaultSession });
    setEditingIndex(null);
    setIsOpen(true);
  };

  const handleCSVFile = (file) => {
    // Try to dynamically import papaparse; if not available, use a simple internal parser
    const tryParseWithPapa = async () => {
      try {
        const PapaModule = await import('papaparse');
        const PapaLib = PapaModule && (PapaModule.default || PapaModule);
        PapaLib.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: function(results) {
            const parsed = results.data.map((row, idx) => ({
              number: Number(row['세션']) || (sessions.length + idx + 1),
              moduleGroup: row['모듈'] || '',
              title: row['제목'] || '',
              objectives: row['목표'] || '',
              content: row['내용'] || '',
              durationMinutes: Number(row['학습시간']) || 5,
              category: ''
            }));
            if (parsed.length) setSessions([...sessions, ...parsed].map((s, i) => ({ ...s, number: i + 1 })));
          }
        });
        return true;
      } catch (err) {
        return false;
      }
    };

    const parseCSVText = (text) => {
      // RFC4180-like simple CSV parser supporting quoted fields
      const rows = [];
      let cur = '';
      let row = [];
      let inQuotes = false;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '"') {
          if (inQuotes && i + 1 < text.length && text[i + 1] === '"') {
            cur += '"';
            i++; // skip escaped quote
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === ',' && !inQuotes) {
          row.push(cur);
          cur = '';
        } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
          // handle CRLF
          if (ch === '\r' && i + 1 < text.length && text[i + 1] === '\n') i++;
          row.push(cur);
          rows.push(row);
          row = [];
          cur = '';
        } else {
          cur += ch;
        }
      }
      // last
      if (cur !== '' || row.length) {
        row.push(cur);
        rows.push(row);
      }
      return rows;
    };

    const run = async () => {
      const usedPapa = await tryParseWithPapa();
      if (!usedPapa) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target.result;
          const rows = parseCSVText(text).filter(r => r.length && r.some(c => c && c.trim() !== ''));
          if (!rows || rows.length < 1) return;
          const header = rows[0].map(h => h.trim());
          const data = rows.slice(1).map(r => {
            const obj = {};
            for (let i = 0; i < header.length; i++) {
              obj[header[i]] = (r[i] || '').trim();
            }
            return obj;
          });
          const parsed = data.map((row, idx) => ({
            number: Number(row['세션']) || (sessions.length + idx + 1),
            moduleGroup: row['모듈'] || '',
            moduleType: row['모듈타입'] || '',
            title: row['제목'] || '',
            objectives: row['목표'] || '',
            content: row['내용'] || '',
            durationMinutes: Number(row['학습시간']) || 5,
            category: ''
          }));
          if (parsed.length) setSessions([...sessions, ...parsed].map((s, i) => ({ ...s, number: i + 1 })));
        };
        reader.readAsText(file, 'utf-8');
      }
    };

    run();
  };

  const openEdit = (idx) => {
    setEditing({ ...sessions[idx] });
    setEditingIndex(idx);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setEditingIndex(null);
  };

  const save = () => {
    if (editingIndex === null) {
      const next = [...sessions, { ...editing, number: sessions.length + 1 }];
      setSessions(next);
    } else {
      const next = [...sessions];
      next[editingIndex] = { ...editing };
      setSessions(next.map((s, i) => ({ ...s, number: i + 1 })));
    }
    close();
  };

  const remove = (idx) => {
    const next = sessions.filter((_, i) => i !== idx).map((s, i) => ({ ...s, number: i + 1 }));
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
    const renumbered = copyListItems.map((s, idx) => ({ ...s, number: idx + 1 }));
    setSessions(renumbered);
    dragItem.current = null;
    dragOverItem.current = null;
  };

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-black">
              <th className="border px-2 py-1 text-left text-white">차시</th>
              <th className="border px-2 py-1 text-left text-white">모듈</th>
              <th className="border px-2 py-1 text-left text-white">모듈 타입</th>
              <th className="border px-2 py-1 text-left text-white">제목</th>
              <th className="border px-2 py-1 text-left text-white">학습목표</th>
              <th className="border px-2 py-1 text-left text-white">학습내용</th>
              <th className="border px-2 py-1 text-left text-white">학습시간(분)</th>
              <th className="border px-2 py-1 text-left text-white">외부키</th>
              <th className="border px-2 py-1 text-left text-white">액션</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s, idx) => (
              <tr key={idx} draggable onDragStart={(e) => onDragStart(e, idx)} onDragEnter={(e) => onDragEnter(e, idx)} onDragEnd={onDragEnd} className="bg-white hover:bg-gray-50">
                <td className="border px-2 py-1">{s.number}</td>
                <td className="border px-2 py-1">{s.moduleGroup || '-'}</td>
                <td className="border px-2 py-1">{s.moduleType || '-'}</td>
                <td className="border px-2 py-1">{s.title}</td>
                <td className="border px-2 py-1">{s.objectives}</td>
                <td className="border px-2 py-1">{s.content}</td>
                <td className="border px-2 py-1">{s.durationMinutes}분</td>
                <td className="border px-2 py-1">{s.externalKey || '자동생성'}</td>
                <td className="border px-2 py-1">
                  <button type="button" onClick={() => openEdit(idx)} className="text-blue-600 mr-2">편집</button>
                  <button type="button" onClick={() => remove(idx)} className="text-red-600">삭제</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center space-x-2">
        <button type="button" onClick={openNew} className="px-3 py-1 bg-gray-200 rounded">세션 추가</button>
        <a href="/session-sample.csv" download className="px-3 py-1 border rounded bg-white">샘플 CSV 다운로드</a>
        <label className="px-3 py-1 border rounded bg-white cursor-pointer">
          CSV 업로드
          <input type="file" accept=".csv,text/csv" onChange={(e) => { if (e.target.files && e.target.files[0]) handleCSVFile(e.target.files[0]); e.target.value = null; }} className="hidden" />
        </label>
        <p className="text-sm text-gray-500">행을 드래그하여 순서를 변경할 수 있습니다.</p>
      </div>

  {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-40 z-40" onClick={close}></div>
          <div className="relative bg-white rounded shadow-lg z-50 w-full max-w-2xl p-6">
            <h3 className="text-lg font-bold mb-4">{editingIndex === null ? '세션 추가' : '세션 편집'}</h3>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-sm text-gray-600">모듈</label>
                <input 
                  value={editing.moduleGroup || ''} 
                  onChange={(e) => setEditing({ ...editing, moduleGroup: e.target.value })} 
                  className="w-full p-2 border rounded" 
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600">모듈 타입</label>
                <input 
                  value={editing.moduleType || ''} 
                  onChange={(e) => setEditing({ ...editing, moduleType: e.target.value })} 
                  className="w-full p-2 border rounded" 
                  placeholder="예: 이론, 실습, 토론 등" 
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600">제목</label>
                <input 
                  value={editing.title || ''} 
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })} 
                  className="w-full p-2 border rounded" 
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600">목표</label>
                <input 
                  value={editing.objectives || ''} 
                  onChange={(e) => setEditing({ ...editing, objectives: e.target.value })} 
                  className="w-full p-2 border rounded" 
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600">내용</label>
                <textarea 
                  value={editing.content || ''} 
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })} 
                  className="w-full p-2 border rounded" 
                  rows={3}
                ></textarea>
              </div>
              <div>
                <label className="block text-sm text-gray-600">학습시간(분)</label>
                <select 
                  value={editing.durationMinutes || 5} 
                  onChange={(e) => setEditing({ ...editing, durationMinutes: Number(e.target.value) })} 
                  className="w-full p-2 border rounded">
                  {[...Array(24)].map((_, i) => {
                    const val = (i + 1) * 5;
                    return <option key={val} value={val}>{val}분</option>;
                  })}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600">분류</label>
                <input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm text-gray-600">외부키 (자동 생성)</label>
                <input value={editing.externalKey || '서버에서 자동 생성됩니다.'} readOnly className="w-full p-2 border rounded bg-gray-100" />
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center">
              <div className="space-x-2">
                <button type="button" onClick={close} className="px-3 py-1 border rounded">취소</button>
                <button type="button" onClick={save} className="px-3 py-1 bg-purple-700 text-white rounded">저장</button>
              </div>
              <div className="space-x-2">
                {onSaveToServer && <button type="button" onClick={() => onSaveToServer()} className="px-3 py-1 bg-green-600 text-white rounded">서버에 저장</button>}
                {/* show externalKey if exists for editing session */}
                {editing.externalKey && (
                  <button type="button" onClick={() => navigator.clipboard && navigator.clipboard.writeText(editing.externalKey)} className="px-3 py-1 border rounded">외부키 복사</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
