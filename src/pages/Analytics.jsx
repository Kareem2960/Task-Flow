import React, { useEffect, useMemo, useState } from 'react';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend);

const Analytics = () => {
  const [tasksByColumn, setTasksByColumn] = useState({
    todo: [],
    inProgress: [],
    done: []
  });

  useEffect(() => {
    const loadTasks = () => {
      const storedTasks = JSON.parse(localStorage.getItem('tasks')) || {
        todo: [],
        inProgress: [],
        done: []
      };
      setTasksByColumn(storedTasks);
    };

    loadTasks();
    window.addEventListener('storage', loadTasks);
    return () => window.removeEventListener('storage', loadTasks);
  }, []);

  const allTasks = useMemo(
    () => [...tasksByColumn.todo, ...tasksByColumn.inProgress, ...tasksByColumn.done],
    [tasksByColumn]
  );

  const completionData = useMemo(
    () => ({
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          label: 'Task Count',
          data: [tasksByColumn.todo.length, tasksByColumn.inProgress.length, tasksByColumn.done.length],
          borderColor: '#4a90e2',
          backgroundColor: 'rgba(74,144,226,0.2)',
          tension: 0.35
        }
      ]
    }),
    [tasksByColumn]
  );

  const productivityData = useMemo(
    () => ({
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          label: 'Tasks',
          data: [tasksByColumn.todo.length, tasksByColumn.inProgress.length, tasksByColumn.done.length],
          backgroundColor: ['#ffd54f', '#64b5f6', '#43a047']
        }
      ]
    }),
    [tasksByColumn]
  );

  const overdueStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = allTasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < today && !tasksByColumn.done.some((doneTask) => doneTask.id === task.id);
    }).length;

    return {
      overdue,
      onTime: Math.max(allTasks.length - overdue, 0)
    };
  }, [allTasks, tasksByColumn.done]);

  const overdueData = useMemo(
    () => ({
      labels: ['On Time', 'Overdue'],
      datasets: [
        {
          data: [overdueStats.onTime, overdueStats.overdue],
          backgroundColor: ['#43a047', '#e57373']
        }
      ]
    }),
    [overdueStats]
  );

  const priorityData = useMemo(() => {
    const counts = { High: 0, Medium: 0, Low: 0 };
    allTasks.forEach((task) => {
      if (task.priority === 'High') counts.High += 1;
      else if (task.priority === 'Low') counts.Low += 1;
      else counts.Medium += 1;
    });

    return {
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          data: [counts.High, counts.Medium, counts.Low],
          backgroundColor: ['#e57373', '#ffd54f', '#64b5f6']
        }
      ]
    };
  }, [allTasks]);

  return (
    <div style={{ padding: 32, borderRadius: 24, background: 'var(--color-surface)', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', maxWidth: 1200, margin: '2rem auto' }}>
      <h2 style={{ marginBottom: 32, color: 'var(--color-text-primary)' }}>Analytics Dashboard</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32 }}>
        <div style={{ flex: 1, minWidth: 320 }}>
          <h5>Task Status Overview</h5>
          <Line data={completionData} />
        </div>
        <div style={{ flex: 1, minWidth: 320 }}>
          <h5>Tasks by Board Column</h5>
          <Bar data={productivityData} />
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, marginTop: 32 }}>
        <div style={{ flex: 1, minWidth: 320 }}>
          <h5>Overdue Tasks</h5>
          <Pie data={overdueData} />
        </div>
        <div style={{ flex: 1, minWidth: 320 }}>
          <h5>Task Distribution by Priority</h5>
          <Pie data={priorityData} />
        </div>
      </div>
    </div>
  );
};

export default Analytics; 