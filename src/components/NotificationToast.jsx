import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideNotification } from '../notificationsSlice';

const toastStyles = {
  base: {
    position: 'fixed',
    top: 20,
    right: 20,
    zIndex: 9999,
    minWidth: 250,
    maxWidth: 400,
  },
  success: { background: '#43a047', color: '#fff' },
  error: { background: '#d32f2f', color: '#fff' },
  info: { background: '#1976d2', color: '#fff' },
  warning: { background: '#fbc02d', color: '#222' },
};

const NotificationToast = () => {
  const notifications = useSelector(state => state.notifications);
  const dispatch = useDispatch();

  return (
    <div style={toastStyles.base}>
      {notifications.map(n => (
        <div
          key={n.id}
          style={{
            marginBottom: 12,
            padding: '1rem 1.5rem',
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            ...toastStyles[n.type || 'info'],
          }}
        >
          <span>{n.message}</span>
          <button
            onClick={() => dispatch(hideNotification(n.id))}
            style={{
              marginLeft: 16,
              background: 'none',
              border: 'none',
              color: 'inherit',
              fontWeight: 'bold',
              fontSize: 18,
              cursor: 'pointer',
            }}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast; 