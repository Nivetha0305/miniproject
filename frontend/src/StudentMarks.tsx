import { useEffect, useState } from 'react';
import { BarChart3, Info, Trophy } from 'lucide-react';

import { API } from './api';

type StudentMark = {
  title: string;
  subject: string;
  exam: string;
  score?: number;
  total?: number;
};

const formatExam = (value: string) => value.replace(/-/g, ' ');

export default function StudentMarks({ token }: { token: string }) {
  const [marks, setMarks] = useState<StudentMark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadMarks = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API}/marks/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load marks');
        if (active) setMarks(data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load marks');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadMarks();
    return () => { active = false; };
  }, [token]);

  return <section className="student-marks">
    {loading && <p className="empty-state">Loading marks...</p>}
    {error && <p className="marks-form-error" role="alert">{error}</p>}
    {!loading && !error && marks.length === 0 && <p className="empty-state">No marks have been published for you yet.</p>}
    {!loading && !error && marks.length > 0 && <div className="student-marks-results">
      {marks.map((mark, index) => {
        const score = typeof mark.score === 'number' ? mark.score : null;
        const total = typeof mark.total === 'number' ? mark.total : null;
        const status = score === null || total === null || total <= 0
          ? 'Unavailable'
          : score >= total / 2 ? 'Passed' : 'Failed';
        const statusClass = status === 'Failed' ? 'failed' : status === 'Unavailable' ? 'unavailable' : '';

        return <article className="student-mark-result" key={`${mark.subject}-${mark.exam}-${index}`}>
          <section className="student-mark-details">
            <h3><BarChart3 size={19}/>Mark Details</h3>
            <div className="student-mark-table-scroll">
              <table>
                <thead><tr><th>Subject</th><th>Exam Type</th><th>Total Marks</th><th>Marks Obtained</th><th>Status</th></tr></thead>
                <tbody><tr>
                  <td>{mark.subject}</td>
                  <td>{formatExam(mark.exam)}</td>
                  <td>{total ?? '—'}</td>
                  <td className="student-mark-score">{score ?? '—'}</td>
                  <td><span className={`student-mark-table-status ${statusClass}`}>{status}</span></td>
                </tr></tbody>
              </table>
            </div>
          </section>

          <div className="student-mark-encouragement">
            <span><Info size={19}/>Keep learning and aim for higher scores!</span>
            <Trophy aria-hidden="true" size={32}/>
          </div>
        </article>;
      })}
    </div>}
  </section>;
}
