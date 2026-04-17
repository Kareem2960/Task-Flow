import React, { useEffect, useMemo, useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns';
import { Modal, Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Calendar = ({ darkMode }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [todoTasks, setTodoTasks] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const navigate = useNavigate();
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    category: 'general',
    startTime: '09:00',
    endTime: '10:00'
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const categories = {
    general: { color: '#6c757d', label: 'General' },
    meeting: { color: '#007bff', label: 'Meeting' },
    task: { color: '#28a745', label: 'Task' },
    reminder: { color: '#ffc107', label: 'Reminder' }
  };

  useEffect(() => {
    const loadTasks = () => {
      const savedTasks = JSON.parse(localStorage.getItem('tasks')) || {
        todo: [],
        inProgress: [],
        done: []
      };
      const flatTasks = [...savedTasks.todo, ...savedTasks.inProgress, ...savedTasks.done];
      setTodoTasks(flatTasks);
    };

    loadTasks();
    window.addEventListener('storage', loadTasks);
    return () => window.removeEventListener('storage', loadTasks);
  }, []);

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setSelectedEvent(null);
    setEventForm({
      title: '',
      description: '',
      category: 'general',
      startTime: '09:00',
      endTime: '10:00'
    });
    setShowEventModal(true);
  };

  const handleEventClick = (event, e) => {
    e.stopPropagation();
    setSelectedEvent(event);
    setEventForm({
      title: event.title,
      description: event.description,
      category: event.category,
      startTime: event.startTime,
      endTime: event.endTime
    });
    setShowEventModal(true);
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();
    const newEvent = {
      id: selectedEvent?.id || Date.now(),
      ...eventForm,
      date: selectedDate
    };

    if (selectedEvent) {
      setEvents(events.map(event => 
        event.id === selectedEvent.id ? newEvent : event
      ));
    } else {
      setEvents([...events, newEvent]);
    }

    setShowEventModal(false);
  };

  const handleDeleteEvent = () => {
    setEvents(events.filter(event => event.id !== selectedEvent.id));
    setShowEventModal(false);
  };

  const taskEvents = useMemo(
    () =>
      todoTasks
        .filter((task) => task.dueDate)
        .map((task) => ({
          id: `task-${task.id}`,
          title: task.title,
          description: task.description || '',
          category: 'task',
          startTime: '09:00',
          endTime: '10:00',
          date: new Date(task.dueDate),
          source: 'todo'
        })),
    [todoTasks]
  );

  const getEventsForDay = (day) => {
    const customEvents = events.filter((event) => isSameDay(event.date, day));
    const dueTasks = taskEvents.filter((event) => isSameDay(event.date, day));
    return [...customEvents, ...dueTasks];
  };

  return (
    <div className="calendar-container" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-success" onClick={() => alert('Google Calendar sync coming soon!')}>
          📅 Sync with Google Calendar
        </button>
      </div>
      <div className="calendar-header d-flex justify-content-between align-items-center mb-4">
        <h2>{format(currentDate, 'MMMM yyyy')}</h2>
        <div>
          <button className="btn btn-outline-primary me-2" onClick={previousMonth}>
            Previous
          </button>
          <button className="btn btn-outline-primary" onClick={nextMonth}>
            Next
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {weekDays.map((day) => (
            <div key={day} className="calendar-weekday" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>
              {day}
            </div>
          ))}
        </div>
        <div className="calendar-days">
          {days.map((day) => (
            <div
              key={day.toString()}
              className={`calendar-day ${
                !isSameMonth(day, currentDate) ? 'other-month' : ''
              } ${isToday(day) ? 'today' : ''}`}
              onClick={() => handleDateClick(day)}
              style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
            >
              <div className="calendar-day-number" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>{format(day, 'd')}</div>
              <div className="calendar-events">
                {getEventsForDay(day).map(event => (
                  <div
                    key={event.id}
                    className="calendar-event"
                    style={{
                      backgroundColor: event.source === 'todo' ? '#198754' : categories[event.category].color,
                      color: '#fff',
                      padding: '2px 6px',
                      borderRadius: 4,
                      marginBottom: 4,
                      fontSize: 12,
                      cursor: 'pointer'
                    }}
                    onClick={(e) => {
                      if (event.source === 'todo') {
                        e.stopPropagation();
                        navigate('/todo');
                        return;
                      }
                      handleEventClick(event, e);
                    }}
                  >
                    {event.source === 'todo' ? `Task: ${event.title}` : event.title}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal show={showEventModal} onHide={() => setShowEventModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedEvent ? 'Edit Event' : 'Create Event'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEventSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={eventForm.title}
                onChange={(e) => setEventForm({...eventForm, title: e.target.value})}
                required
                style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={eventForm.description}
                onChange={(e) => setEventForm({...eventForm, description: e.target.value})}
                style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={eventForm.category}
                onChange={(e) => setEventForm({...eventForm, category: e.target.value})}
                style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
              >
                {Object.entries(categories).map(([key, { label }]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Start Time</Form.Label>
              <Form.Control
                type="time"
                value={eventForm.startTime}
                onChange={(e) => setEventForm({...eventForm, startTime: e.target.value})}
                style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>End Time</Form.Label>
              <Form.Control
                type="time"
                value={eventForm.endTime}
                onChange={(e) => setEventForm({...eventForm, endTime: e.target.value})}
                style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
              />
            </Form.Group>

            <div className="d-flex justify-content-between">
              <Button variant="primary" type="submit" style={{ background: 'var(--color-primary)', color: 'var(--color-text-primary)' }}>
                {selectedEvent ? 'Update Event' : 'Create Event'}
              </Button>
              {selectedEvent && (
                <Button variant="danger" onClick={handleDeleteEvent} style={{ background: 'var(--color-danger)', color: 'var(--color-text-primary)' }}>
                  Delete Event
                </Button>
              )}
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Calendar; 