import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: [],
  reducers: {
    showNotification: (state, action) => {
      state.push({ id: Date.now(), ...action.payload });
    },
    hideNotification: (state, action) => {
      return state.filter(n => n.id !== action.payload);
    },
    clearNotifications: () => [],
  },
});

export const { showNotification, hideNotification, clearNotifications } = notificationsSlice.actions;
export default notificationsSlice.reducer; 