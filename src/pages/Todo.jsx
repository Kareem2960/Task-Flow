import React, { useState, useEffect, useMemo, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import styles from "./ToDoBoard.module.css";
import { useDispatch } from "react-redux";
import { showNotification } from "../notificationsSlice";

const initialTasks = {
  todo: [
    {
      id: "1",
      title: "Design new logo",
      description: "Create a modern logo for the company",
      priority: "High",
      dueDate: "2024-05-10",
      tags: ["Design", "Branding"],
    },
    {
      id: "2",
      title: "Update website",
      description: "Update the homepage with new content",
      priority: "Medium",
      dueDate: "2024-05-15",
      tags: ["Development"],
    },
  ],
  inProgress: [
    {
      id: "3",
      title: "Write documentation",
      description: "Document the new API endpoints",
      priority: "Low",
      dueDate: "2024-05-20",
      tags: ["Documentation"],
    },
  ],
  done: [
    {
      id: "4",
      title: "Setup CI/CD",
      description: "Configure GitHub Actions for deployment",
      priority: "High",
      dueDate: "2024-05-05",
      tags: ["DevOps"],
    },
  ],
};

const ToDoBoard = ({ darkMode }) => {
  const dispatch = useDispatch();
  const [tasks, setTasks] = useState(initialTasks);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
    assignee: "",
    tags: "",
  });
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  const updateTasks = useCallback((updater) => {
    setTasks((prev) => {
      const nextTasks = typeof updater === "function" ? updater(prev) : updater;
      localStorage.setItem("tasks", JSON.stringify(nextTasks));
      return nextTasks;
    });
  }, []);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    const task = {
      id: Date.now().toString(),
      ...newTask,
      tags: newTask.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    updateTasks((prev) => ({
      ...prev,
      todo: [...prev.todo, task],
    }));
    if (task.assignee) {
      dispatch(
        showNotification({
          type: "info",
          message: `Task "${task.title}" assigned to ${task.assignee}`
        })
      );
    }

    setNewTask({
      title: "",
      description: "",
      priority: "Medium",
      dueDate: "",
      assignee: "",
      tags: "",
    });
  };

  const handleEditTask = (taskId, columnId) => {
    const task = tasks[columnId].find((t) => t.id === taskId);
    setEditingTask({ ...task, columnId });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    const { columnId, id, ...updatedTask } = editingTask;

    updateTasks((prev) => ({
      ...prev,
      [columnId]: prev[columnId].map((task) =>
        task.id === id ? { ...task, ...updatedTask } : task
      ),
    }));

    setEditingTask(null);
  };

  const handleDeleteTask = (taskId, columnId) => {
    updateTasks((prev) => ({
      ...prev,
      [columnId]: prev[columnId].filter((task) => task.id !== taskId),
    }));
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    const sourceColumn = source.droppableId;
    const destColumn = destination.droppableId;
    const sourceIndex = source.index;
    const destIndex = destination.index;

    if (
      sourceColumn === destColumn &&
      sourceIndex === destIndex
    ) {
      return;
    }

    updateTasks((prev) => {
      if (sourceColumn === destColumn) {
        const column = [...prev[sourceColumn]];
        const [removed] = column.splice(sourceIndex, 1);
        column.splice(destIndex, 0, removed);
        return { ...prev, [sourceColumn]: column };
      }

      const sourceColumnTasks = [...prev[sourceColumn]];
      const destColumnTasks = [...prev[destColumn]];
      const [removed] = sourceColumnTasks.splice(sourceIndex, 1);
      destColumnTasks.splice(destIndex, 0, removed);

      return {
        ...prev,
        [sourceColumn]: sourceColumnTasks,
        [destColumn]: destColumnTasks,
      };
    });
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredTasks = useMemo(() => {
    const matches = (task) =>
      task.title.toLowerCase().includes(normalizedSearch) ||
      task.description.toLowerCase().includes(normalizedSearch) ||
      task.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch));

    if (!normalizedSearch) {
      return tasks;
    }

    return {
      todo: tasks.todo.filter(matches),
      inProgress: tasks.inProgress.filter(matches),
      done: tasks.done.filter(matches),
    };
  }, [tasks, normalizedSearch]);

  return (
    <div className={`${styles.container} ${darkMode ? styles.darkMode : ""}`}>
      <header className={styles.header}>
        <h1>Task Board</h1>
        <div className={styles.controls}>
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </header>

      <form onSubmit={handleAddTask} className={styles.addTaskForm}>
          <input
            type="text"
            placeholder="Task title"
            value={newTask.title}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, title: e.target.value }))
          }
            className={styles.input}
          />
          <input
            type="text"
            placeholder="Task description"
            value={newTask.description}
                                  onChange={(e) =>
            setNewTask((prev) => ({ ...prev, description: e.target.value }))
                                  }
                                  className={styles.input}
                                />
                                <select
          value={newTask.priority}
                                  onChange={(e) =>
            setNewTask((prev) => ({ ...prev, priority: e.target.value }))
                                  }
                                  className={styles.select}
                                >
                                  <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
                                  <option value="Low">Low Priority</option>
                                </select>
                                <input
                                  type="date"
          value={newTask.dueDate}
                                  onChange={(e) =>
            setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))
                                  }
                                  className={styles.input}
                                />
                                <input
                                  type="text"
          placeholder="Tags (comma separated)"
          value={newTask.tags}
                                  onChange={(e) =>
            setNewTask((prev) => ({ ...prev, tags: e.target.value }))
                                  }
                                  className={styles.input}
                                />
        <input
          type="text"
          placeholder="Assign to team member"
          value={newTask.assignee}
          onChange={(e) =>
            setNewTask((prev) => ({ ...prev, assignee: e.target.value }))
          }
          className={styles.input}
        />
        <button type="submit" className={styles.addButton}>
          Add Task
                                  </button>
                              </form>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className={styles.board}>
          {Object.entries(filteredTasks).map(([columnId, columnTasks]) => (
            <div key={columnId} className={styles.column}>
              <h2>{columnId.charAt(0).toUpperCase() + columnId.slice(1)}</h2>
              <Droppable droppableId={columnId}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={styles.taskList}
                  >
                    {columnTasks.map((task, index) => (
                      <Draggable
                        key={task.id}
                        draggableId={task.id}
                        index={index}
                      >
                        {(provided) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={styles.task}
                          >
                            {editingTask?.id === task.id ? (
                              <form
                                onSubmit={handleSaveEdit}
                                className={styles.editForm}
                              >
                                <input
                                  type="text"
                                  value={editingTask.title}
                                  onChange={(e) =>
                                    setEditingTask((prev) => ({
                                      ...prev,
                                      title: e.target.value,
                                    }))
                                  }
                                  className={styles.input}
                                />
                                <input
                                  type="text"
                                  value={editingTask.description}
                                  onChange={(e) =>
                                    setEditingTask((prev) => ({
                                      ...prev,
                                      description: e.target.value,
                                    }))
                                  }
                                  className={styles.input}
                                />
                                <select
                                  value={editingTask.priority}
                                  onChange={(e) =>
                                    setEditingTask((prev) => ({
                                      ...prev,
                                      priority: e.target.value,
                                    }))
                                  }
                                  className={styles.select}
                                >
                                  <option value="High">High Priority</option>
                                  <option value="Medium">
                                    Medium Priority
                                  </option>
                                  <option value="Low">Low Priority</option>
                                </select>
                                <input
                                  type="date"
                                  value={editingTask.dueDate}
                                  onChange={(e) =>
                                    setEditingTask((prev) => ({
                                      ...prev,
                                      dueDate: e.target.value,
                                    }))
                                  }
                                  className={styles.input}
                                />
                                <input
                                  type="text"
                                  value={editingTask.tags.join(", ")}
                                  onChange={(e) =>
                                    setEditingTask((prev) => ({
                                      ...prev,
                                      tags: e.target.value
                                        .split(",")
                                        .map((tag) => tag.trim()),
                                    }))
                                  }
                                  className={styles.input}
                                />
                                <div className={styles.editActions}>
                                  <button
                                    type="submit"
                                    className={styles.saveButton}
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingTask(null)}
                                    className={styles.cancelButton}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <>
                                <h3>{task.title}</h3>
                                <p>{task.description}</p>
                                <div className={styles.taskMeta}>
                                  <span
                                    className={`${styles.priority} ${
                                      styles[task.priority.toLowerCase()]
                                    }`}
                                  >
                                    {task.priority}
                                  </span>
                                  {task.dueDate && (
                                    <span className={styles.dueDate}>
                                      Due:{" "}
                                      {new Date(
                                        task.dueDate
                                      ).toLocaleDateString()}
                                    </span>
                                  )}
                                </div>
                                <div className={styles.tags}>
                                  {task.tags.map((tag) => (
                                    <span key={tag} className={styles.tag}>
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                                <div className={styles.taskActions}>
                                  <button
                                    onClick={() =>
                                      handleEditTask(task.id, columnId)
                                    }
                                    className={styles.editButton}
                                  >
                                    Edit
                                  </button>
                                    <button
                                      onClick={() =>
                                      handleDeleteTask(task.id, columnId)
                                      }
                                      className={styles.deleteButton}
                                    >
                                      Delete
                                    </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
          </div>
        </DragDropContext>
    </div>
  );
};

export default ToDoBoard;