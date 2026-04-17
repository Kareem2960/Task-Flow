import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './tasksSlice';
import notificationsReducer from './notificationsSlice';

const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    notifications: notificationsReducer,
  },
});

export default store; 