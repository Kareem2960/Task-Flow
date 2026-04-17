import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { Paperclip, Send, Trash } from 'react-bootstrap-icons';
import '../styles/TaskDetails.css';

const TaskDetails = ({ tasks, darkMode }) => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [newComment, setNewComment] = useState('');
  
  // Flatten all tasks from columns
  const allTasks = [...tasks.todo, ...tasks.inProgress, ...tasks.done];
  const task = allTasks.find(t => t.id === taskId);

  if (!task) return <div style={{ padding: 32 }}>Task not found.</div>;

  const persistTaskUpdate = (updatedTask) => {
    const savedTasks = JSON.parse(localStorage.getItem('tasks')) || { todo: [], inProgress: [], done: [] };
    const columns = ['todo', 'inProgress', 'done'];
    let sourceColumn = null;

    for (const column of columns) {
      if (savedTasks[column].some((item) => item.id === updatedTask.id)) {
        sourceColumn = column;
        break;
      }
    }

    if (!sourceColumn) return;

    const targetColumn = updatedTask.status || sourceColumn;
    const normalizedTarget = columns.includes(targetColumn) ? targetColumn : sourceColumn;

    const stripped = {
      ...updatedTask,
      comments: updatedTask.comments || [],
      attachments: updatedTask.attachments || []
    };

    savedTasks[sourceColumn] = savedTasks[sourceColumn].filter((item) => item.id !== updatedTask.id);
    savedTasks[normalizedTarget] = [...savedTasks[normalizedTarget], stripped];
    localStorage.setItem('tasks', JSON.stringify(savedTasks));
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now().toString(),
      text: newComment,
      author: 'Current User', // Replace with actual user
      timestamp: Date.now(),
    };

    const nextComments = [...(task.comments || []), comment];
    task.comments = nextComments;
    persistTaskUpdate({ ...task, comments: nextComments });
    setNewComment('');
  };

  const handleDeleteComment = (commentId) => {
    const nextComments = (task.comments || []).filter(c => c.id !== commentId);
    task.comments = nextComments;
    persistTaskUpdate({ ...task, comments: nextComments });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const attachment = {
          id: Date.now().toString(),
          name: file.name,
          type: file.type,
          size: file.size,
          data: event.target.result,
          uploadedAt: Date.now(),
        };
        const nextAttachments = [...(task.attachments || []), attachment];
        task.attachments = nextAttachments;
        persistTaskUpdate({ ...task, attachments: nextAttachments });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteAttachment = (attachmentId) => {
    const nextAttachments = (task.attachments || []).filter(a => a.id !== attachmentId);
    task.attachments = nextAttachments;
    persistTaskUpdate({ ...task, attachments: nextAttachments });
  };

  const handleStatusChange = (e) => {
    const nextStatus = e.target.value;
    task.status = nextStatus;
    persistTaskUpdate({ ...task, status: nextStatus });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`task-details-container${darkMode ? ' darkMode' : ''}`}>
      <div className="task-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          &larr; Back
        </button>
        <div className="header-actions">
          <button className="btn-secondary">Edit Task</button>
        </div>
      </div>

      <div className="task-content">
        <div className="task-main">
          <h1>{task.title}</h1>
          <p className="task-description">{task.description}</p>

          <div className="task-meta">
            <div className="meta-item">
              <span className="meta-label">Priority:</span>
              <span className={`priority ${task.priority.toLowerCase()}`}>
                {task.priority}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Due Date:</span>
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Status:</span>
              <select value={task.status} onChange={handleStatusChange}>
                <option value="todo">To Do</option>
                <option value="inProgress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="meta-item">
              <span className="meta-label">Time Spent:</span>
              <span>{Math.round(task.timeSpent)} minutes</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Estimated Time:</span>
              <span>{task.estimatedTime} minutes</span>
            </div>
          </div>

          {task.dependencies.length > 0 && (
            <div className="dependencies-section">
              <h3>Dependencies</h3>
              <ul>
                {task.dependencies.map(depId => {
                  const depTask = allTasks.find(t => t.id === depId);
                  return (
                    <li key={depId}>
                      {depTask ? depTask.title : 'Unknown Task'}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="task-sidebar">
          <div className="sidebar-section">
            <h3>Comments</h3>
            <div className="comments-list">
              {(task.comments || []).map(comment => (
                <div key={comment.id} className="comment">
                  <div className="comment-header">
                    <span className="comment-user">{comment.author}</span>
                    <span className="comment-time">
                      {new Date(comment.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="comment-content">{comment.text}</p>
                  <button
                    className="delete-comment"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
            <form className="comment-form" onSubmit={handleAddComment}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
              />
              <Button type="submit" variant="primary">
                <Send size={14} className="me-2" />
                Post Comment
              </Button>
            </form>
          </div>

          <div className="sidebar-section">
            <h3>Attachments</h3>
            <div className="attachments-list">
              {(task.attachments || []).map(attachment => (
                <div key={attachment.id} className="attachment">
                  <Paperclip size={16} className="me-2" />
                  <span className="attachment-name">{attachment.name}</span>
                  <span className="attachment-size">
                    ({formatFileSize(attachment.size)})
                  </span>
                  <button
                    className="delete-attachment"
                    onClick={() => handleDeleteAttachment(attachment.id)}
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="upload-section">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <label htmlFor="file-upload" className="upload-button">
                <Paperclip size={16} className="me-2" />
                Attach File
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails; 