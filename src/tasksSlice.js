import { createSlice } from '@reduxjs/toolkit';

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    status: 'ready',
    error: null
  },
  reducers: {
    setTasks: (state, action) => {
      state.items = action.payload ?? [];
    },
    addTask: (state, action) => {
      state.items.push(action.payload);
    },
    updateTask: (state, action) => {
      const { id, updates } = action.payload;
      const idx = state.items.findIndex((t) => t.id === id || t._id === id);
      if (idx !== -1) {
        state.items[idx] = { ...state.items[idx], ...updates };
      }
    },
    deleteTask: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter((t) => t.id !== id && t._id !== id);
    }
  },
});

export const { setTasks, addTask, updateTask, deleteTask } = tasksSlice.actions;
export default tasksSlice.reducer; 