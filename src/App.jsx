import React, { useState, useMemo, useEffect } from 'react';
import { BookOpen, Calendar, Clock, Target, Plus, CheckCircle, Map, Trash2 } from 'lucide-react';
import { format, differenceInDays, addDays, isPast, isToday, startOfDay } from 'date-fns';
import './index.css';

function App() {
  const [subjects, setSubjects] = useState(() => {
    const saved = localStorage.getItem('study_subjects');
    return saved ? JSON.parse(saved) : [];
  });
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('study_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [formData, setFormData] = useState({
    name: '',
    examDate: '',
    totalHours: ''
  });

  useEffect(() => {
    localStorage.setItem('study_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('study_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const parseLocalDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-');
    return new Date(year, month - 1, day);
  };

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.examDate || !formData.totalHours) return;
    
    const today = startOfDay(new Date());
    const examDate = parseLocalDate(formData.examDate);
    
    if (isPast(examDate) && !isToday(examDate)) {
      alert("Exam date must be in the future!");
      return;
    }
    
    const daysUntil = differenceInDays(examDate, today);
    if (daysUntil <= 0) {
      alert("Need at least 1 day to study!");
      return;
    }

    const totalHours = parseFloat(formData.totalHours);
    const hoursPerDay = Number((totalHours / daysUntil).toFixed(2));

    const newSubject = {
      id: crypto.randomUUID(),
      name: formData.name,
      examDate: formData.examDate,
      totalHours: totalHours,
      createdAt: new Date().toISOString()
    };

    setSubjects(prev => [...prev, newSubject]);

    // Generate tasks
    const newTasks = [];
    for (let i = 0; i < daysUntil; i++) {
      const taskDate = addDays(today, i);
      newTasks.push({
        id: crypto.randomUUID(),
        subjectId: newSubject.id,
        subjectName: newSubject.name,
        date: format(taskDate, 'yyyy-MM-dd'),
        hours: hoursPerDay,
        completed: false
      });
    }
    
    setTasks(prev => [...prev, ...newTasks]);
    setFormData({ name: '', examDate: '', totalHours: '' });
  };

  const deleteSubject = (id) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    setTasks(prev => prev.filter(t => t.subjectId !== id));
  };

  const toggleTask = (taskId) => {
    setTasks(prev => prev.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    ));
  };

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const progressPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  
  const todayDate = startOfDay(new Date());
  const futureExams = subjects
    .map(s => parseLocalDate(s.examDate))
    .filter(d => differenceInDays(d, todayDate) >= 0);
  const daysLeft = futureExams.length > 0
    ? Math.min(...futureExams.map(d => differenceInDays(d, todayDate)))
    : null;

  // Group tasks by date
  const groupedTasks = useMemo(() => {
    const groups = tasks.reduce((acc, task) => {
      if (!acc[task.date]) acc[task.date] = [];
      acc[task.date].push(task);
      return acc;
    }, {});
    
    // Sort dates
    return Object.keys(groups)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
      .map(date => ({
        date,
        tasks: groups[date]
      }));
  }, [tasks]);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BookOpen size={20} />
          </div>
          StudyPlanner
        </div>
        
        <div className="card">
          <h2 className="card-title" style={{fontSize: '1.25rem', marginBottom: '16px'}}><Plus size={20} /> Add Subject</h2>
          <form onSubmit={handleAddSubject}>
            <div className="form-group">
              <label className="form-label">Subject Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Mathematics"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Exam Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={formData.examDate}
                onChange={e => setFormData({...formData, examDate: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Hours to Study</label>
              <input 
                type="number" 
                step="0.5"
                min="0.5"
                className="form-input" 
                placeholder="e.g. 10"
                value={formData.totalHours}
                onChange={e => setFormData({...formData, totalHours: e.target.value})}
              />
            </div>
            <button type="submit" className="btn">Generate Schedule</button>
          </form>
        </div>

        {subjects.length > 0 && (
          <div className="card" style={{padding: '16px'}}>
            <h3 className="card-title" style={{fontSize:'1rem', marginBottom: '8px'}}>My Subjects</h3>
            <div className="subject-chips">
              {subjects.map(sub => {
                const examD = parseLocalDate(sub.examDate);
                const daysLeft = differenceInDays(examD, startOfDay(new Date()));
                return (
                  <div key={sub.id} className="subject-chip" style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: '100%', position: 'relative'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600}}>
                      <div style={{width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-color)' }}></div>
                      {sub.name}
                    </div>
                    <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '14px'}}>
                      {daysLeft >= 0 ? `${daysLeft} days remaining` : 'Exam passed'}
                    </div>
                    <button 
                      onClick={() => deleteSubject(sub.id)}
                      style={{position: 'absolute', right: '8px', top: '12px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', opacity: 0.7}}
                      title="Delete subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content">
        
        {/* Dashboard Header */}
        <header className="dashboard-header">
          <div className="header-greeting">
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your study overview.</p>
          </div>
        </header>

        {/* Top Summary */}
        <div className="summary-cards">
          <div className="stat-card">
            <div className="stat-icon"><BookOpen /></div>
            <div className="stat-info">
              <div className="stat-label">Total Subjects</div>
              <div className="stat-val">{subjects.length}</div>
            </div>
          </div>
          <div className="stat-card stat-card-highlight">
            <div className="stat-icon" style={{background: '#fef3c7', color: '#d97706'}}><Calendar /></div>
            <div className="stat-info">
              <div className="stat-label">Days Left (Next Exam)</div>
              <div className="stat-val">{daysLeft !== null ? daysLeft : '-'}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#dcfce7', color: '#16a34a'}}><Target /></div>
            <div className="stat-info">
              <div className="stat-label">Progress</div>
              <div className="stat-val">{progressPercent}%</div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Schedule Column */}
          <div className="card">
            <h2 className="card-title"><Calendar style={{color: 'var(--primary-color)'}} /> Daily Schedule</h2>
            
            {groupedTasks.length === 0 ? (
              <div className="empty-state">
                <Map size={48} style={{margin: '0 auto 16px', opacity: 0.5}} />
                <h3>No study schedule yet</h3>
                <p>Add a subject on the left to generate your daily plan.</p>
              </div>
            ) : (
              <div className="task-list-wrapper">
                {groupedTasks.map(group => (
                  <div key={group.date} className="date-group">
                    <div className="date-header">
                      {format(parseLocalDate(group.date), 'EEEE, MMMM do')}
                    </div>
                    <div className="task-list">
                      {group.tasks.map(task => (
                        <label key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                          <div className="checkbox-wrap">
                            <input 
                              type="checkbox" 
                              className="checkbox" 
                              checked={task.completed}
                              onChange={() => toggleTask(task.id)}
                            />
                          </div>
                          <div className="task-content">
                            <div className="task-title">
                              Study <span style={{fontWeight: 600}}>{task.subjectName}</span>
                            </div>
                            <div className="task-meta">
                              <span className="task-subject">{task.hours} hours assigned</span>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Column */}
          <div className="card progress-card" style={{position: 'sticky', top: 32}}>
            <h2 className="card-title" style={{justifyContent: 'center'}}>Track Progress</h2>
            
            <div className="progress-circle-wrap" style={{ '--progress': `${progressPercent}%` }}>
              <div className="progress-circle">
                <div className="progress-circle-inner">
                  <span className="progress-value">{progressPercent}%</span>
                  <span className="progress-label">Completed</span>
                </div>
              </div>
            </div>
            
            <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: 200, margin: '0 auto'}}>
              {progressPercent === 100 && totalTasks > 0 
                ? "Amazing! You've finished everything!"
                : "Keep it up! Consistent daily effort yields the best results."}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
