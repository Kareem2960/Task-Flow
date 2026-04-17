import React from 'react';
import styles from './TaskDetailsModal.module.css';

const TaskDetailsModal = ({ task, onClose, darkMode }) => {
  if (!task) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={`${styles.modalContent} ${darkMode ? styles.darkMode : ''}`}>
        <button className={styles.closeButton} onClick={onClose}>×</button>
        <h2>{task.title}</h2>
        <p>{task.description}</p>
        <div><strong>Assignee:</strong> {task.assignee}</div>
        <div><strong>Priority:</strong> {task.priority}</div>
        <div><strong>Status:</strong> {task.status}</div>
        <div><strong>Due Date:</strong> {task.dueDate && new Date(task.dueDate).toLocaleDateString()}</div>
        <div>
          <strong>Tags:</strong> {task.tags && task.tags.map(tag => <span key={tag} className={styles.tag}>{tag}</span>)}
        </div>
        <div>
          <strong>Subtasks:</strong>
          <ul>
            {task.subtasks && task.subtasks.map((st, i) => (
              <li key={i}>{st.title} {st.completed ? '✅' : ''}</li>
            ))}
          </ul>
        </div>
        <div>
          <strong>Comments:</strong>
          <ul>
            {task.comments && task.comments.map((c, i) => (
              <li key={i}>{c.text}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal; 