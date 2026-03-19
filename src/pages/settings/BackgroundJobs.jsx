import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../../context/AppContext.jsx';
import dayjs from 'dayjs';

export default function BackgroundJobs() {
  const { state } = useContext(AppContext);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  const fetchJobs = useCallback(async (p) => {
    try {
      setLoading(true);
      const res = await state.httpClient.get('/api/v1/job', { take: 20, skip: p * 20 });
      setJobs(res);
    } catch (e) {
      console.error('Failed to fetch jobs', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    fetchJobs(page);
  }, [fetchJobs, page]);

  if (loading && page === 0) return <div className="spinner-wrapper"><div className="spinner"></div></div>;

  return (
    <div className="animate-fade-in">
      <div className="d-flex justify-between align-center mb-4">
        <h3 className="m-0" style={{ fontWeight: 600 }}>Background Jobs</h3>
        <div className="d-flex gap-2">
            <button 
                className="btn btn-sm glass-card border-0" 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
            >
                ← Prev
            </button>
            <span className="badge bg-white-10 d-flex align-center px-3 rounded-pill">Page {page + 1}</span>
            <button 
                className="btn btn-sm glass-card border-0" 
                onClick={() => setPage(p => p + 1)}
                disabled={jobs.length < 20}
            >
                Next →
            </button>
        </div>
      </div>

      <div className="table-wrapper glass-table">
        <table className="table">
          <thead>
            <tr>
              <th>Job Type</th>
              <th>Status</th>
              <th className="text-right">Created</th>
            </tr>
          </thead>
          <tbody>
            {jobs.length === 0 ? (
                <tr>
                    <td colSpan="3" className="text-center py-5 text-muted">No jobs found.</td>
                </tr>
            ) : (
                jobs.map(job => (
                    <tr key={job.id}>
                        <td>
                            <div style={{ fontWeight: 500 }}>{job.type}</div>
                        </td>
                        <td>
                            <span className={`badge rounded-pill px-3 ${
                                job.status === 'success' ? 'bg-success-soft text-success' : 
                                job.status === 'in-progress' ? 'bg-warning-soft text-warning' : 
                                'bg-danger-soft text-danger'
                            }`}>
                                {job.status}
                            </span>
                        </td>
                        <td className="text-right small text-muted">
                            {dayjs(job.created_at).format('MMM D, HH:mm:ss')}
                        </td>
                    </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
