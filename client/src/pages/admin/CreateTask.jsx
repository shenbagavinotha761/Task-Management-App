import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { PlusCircle, User, Calendar, Tag, ShieldAlert, ArrowLeft } from 'lucide-react';

const CreateTask = () => {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Project');
  const [priority, setPriority] = useState('Medium');
  const [assignedTo, setAssignedTo] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [requirements, setRequirements] = useState('');
  const [expectedOutput, setExpectedOutput] = useState('');
  const [attachment, setAttachment] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await API.get('/admin/users');
        if (res.data.success) {
          setUsers(res.data.users);
          if (res.data.users.length > 0) {
            setAssignedTo(res.data.users[0]._id);
          }
        }
      } catch (err) {
        console.error('Fetch users error:', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || !description || !assignedTo || !dueDate) {
      setError('Please fill in Task Title, Description, Assigned User, and Due Date.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('assignedTo', assignedTo);
      formData.append('startDate', startDate);
      formData.append('dueDate', dueDate);
      formData.append('requirements', requirements);
      formData.append('expectedOutput', expectedOutput);
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const res = await API.post('/admin/tasks', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        navigate('/admin/tasks');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Task creation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingUsers) return <div className="spinner"></div>;

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#fff' }}>Create & Assign Task</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Assign a new task to a specific team member with clear requirements & due date.
          </p>
        </div>

        <button onClick={() => navigate('/admin/tasks')} className="btn btn-outline btn-sm">
          <ArrowLeft size={16} /> Back to Monitoring
        </button>
      </div>

      <div className="card">
        {error && (
          <div className="alert-banner danger">
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">
              Task Title <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Implement User Authentication & Role Middleware"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">
              Detailed Description <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <textarea
              className="form-control"
              rows="4"
              placeholder="Describe the overall scope and objective of the task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>
          </div>

          {/* Category, Priority & Assignee Row */}
          <div className="form-row">
            {/* Category */}
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="College">College</option>
                <option value="Internship">Internship</option>
                <option value="Project">Project</option>
                <option value="Development">Development</option>
                <option value="Testing">Testing</option>
                <option value="Documentation">Documentation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Priority */}
            <div className="form-group">
              <label className="form-label">Priority Level</label>
              <select className="form-control" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            {/* Assign To User */}
            <div className="form-group">
              <label className="form-label">
                Assign To Specific User <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                className="form-control"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                required
              >
                {users.length === 0 ? (
                  <option value="">No active users available</option>
                ) : (
                  users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Dates Row */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Due Date <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                type="date"
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Requirements & Expected Output */}
          <div className="form-group">
            <label className="form-label">Specific Task Requirements (Optional)</label>
            <textarea
              className="form-control"
              rows="3"
              placeholder="1. Must include form validation&#10;2. Must follow clean code guidelines"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Expected Output / Deliverable Criteria (Optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Working REST API with Postman test collection"
              value={expectedOutput}
              onChange={(e) => setExpectedOutput(e.target.value)}
            />
          </div>

          {/* Optional Attachment Upload */}
          <div className="form-group">
            <label className="form-label">Optional Task Attachment / Document File</label>
            <input
              type="file"
              className="form-control"
              onChange={(e) => setAttachment(e.target.files[0])}
            />
            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>
              Upload reference document or specifications (pdf, doc, zip, images)
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #1e293b', paddingTop: '1.25rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" onClick={() => navigate('/admin/tasks')} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <PlusCircle size={18} /> {submitting ? 'Assigning Task...' : 'Create & Assign Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTask;
