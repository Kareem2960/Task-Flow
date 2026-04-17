import React, { useState, useEffect } from 'react';
import { FaTimes, FaPlus } from 'react-icons/fa';
import styles from './TaskForm.module.css';

const TaskForm = ({ task, onSubmit, onCancel, darkMode }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    status: 'todo',
    assignee: '',
    tags: [],
    subtasks: [],
    comments: []
  });

  useEffect(() => {
    if (task) {
      setFormData({
        ...task,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        tags: task.tags || [],
        subtasks: task.subtasks || [],
        comments: task.comments || []
      });
    }
  }, [task]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleTagInput = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      const newTag = e.target.value.trim();
      if (!formData.tags.includes(newTag)) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, newTag]
        }));
      }
      e.target.value = '';
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addSubtask = () => {
    setFormData(prev => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: '', completed: false }]
    }));
  };

  const updateSubtask = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.map((subtask, i) => 
        i === index ? { ...subtask, [field]: value } : subtask
      )
    }));
  };

  const removeSubtask = (index) => {
    setFormData(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className={`${styles.form} ${darkMode ? styles.darkMode : ''}`}>
      <div className={styles.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          value={formData.title}
          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
          required
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          rows={3}
        />
      </div>

      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="dueDate">Due Date</label>
          <input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
          />
        </div>
      </div>

      <div className={styles.formRow}>
        <div className={styles.formGroup}>
          <label htmlFor="status">Status</label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          >
            <option value="todo">To Do</option>
            <option value="inProgress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="assignee">Assignee</label>
          <input
            id="assignee"
            type="text"
            value={formData.assignee}
            onChange={(e) => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
            placeholder="Enter assignee name"
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>Tags</label>
        <div className={styles.tagsContainer}>
          {formData.tags.map(tag => (
            <span key={tag} className={styles.tag}>
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className={styles.removeTag}
              >
                <FaTimes />
              </button>
            </span>
          ))}
          <input
            type="text"
            placeholder="Add tag and press Enter"
            onKeyDown={handleTagInput}
            className={styles.tagInput}
          />
        </div>
      </div>

      <div className={styles.formGroup}>
        <label>Subtasks</label>
        <div className={styles.subtasksContainer}>
          {formData.subtasks.map((subtask, index) => (
            <div key={index} className={styles.subtask}>
              <input
                type="checkbox"
                checked={subtask.completed}
                onChange={(e) => updateSubtask(index, 'completed', e.target.checked)}
              />
              <input
                type="text"
                value={subtask.title}
                onChange={(e) => updateSubtask(index, 'title', e.target.value)}
                placeholder="Subtask title"
              />
              <button
                type="button"
                onClick={() => removeSubtask(index)}
                className={styles.removeSubtask}
              >
                <FaTimes />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addSubtask}
            className={styles.addSubtask}
          >
            <FaPlus /> Add Subtask
          </button>
        </div>
      </div>

      <div className={styles.formActions}>
        <button type="submit" className={styles.submitButton}>
          {task ? 'Update Task' : 'Add Task'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={styles.cancelButton}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm; 