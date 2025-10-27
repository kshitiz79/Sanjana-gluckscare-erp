// src/store/notificationStore.js
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const useNotificationStore = create(
    immer((set, get) => ({
        // State
        notifications: [],
        unreadCount: 0,
        lastFetch: null,
        isLoading: false,

        // Real-time connection
        socket: null,
        isConnected: false,

        // Filters
        filters: {
            type: 'all', // all, system, user, alert
            status: 'all', // all, read, unread
        },

        // Actions
        setNotifications: (notifications) => {
            set((state) => {
                state.notifications = notifications;
                state.unreadCount = notifications.filter(n => !n.isRead).length;
                state.lastFetch = Date.now();
                state.isLoading = false;
            });
        },

        addNotification: (notification) => {
            set((state) => {
                const newNotification = {
                    id: notification.id || Date.now().toString(),
                    timestamp: Date.now(),
                    isRead: false,
                    ...notification,
                };

                state.notifications.unshift(newNotification);

                if (!newNotification.isRead) {
                    state.unreadCount++;
                }
            });
        },

        markAsRead: (notificationId) => {
            set((state) => {
                const notification = state.notifications.find(n => n.id === notificationId);
                if (notification && !notification.isRead) {
                    notification.isRead = true;
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
            });
        },

        markAllAsRead: () => {
            set((state) => {
                state.notifications.forEach(notification => {
                    notification.isRead = true;
                });
                state.unreadCount = 0;
            });
        },

        removeNotification: (notificationId) => {
            set((state) => {
                const index = state.notifications.findIndex(n => n.id === notificationId);
                if (index !== -1) {
                    const notification = state.notifications[index];
                    if (!notification.isRead) {
                        state.unreadCount = Math.max(0, state.unreadCount - 1);
                    }
                    state.notifications.splice(index, 1);
                }
            });
        },

        clearAll: () => {
            set((state) => {
                state.notifications = [];
                state.unreadCount = 0;
            });
        },

        setLoading: (loading) => {
            set((state) => {
                state.isLoading = loading;
            });
        },

        setFilters: (filters) => {
            set((state) => {
                state.filters = { ...state.filters, ...filters };
            });
        },

        // Real-time methods
        setSocket: (socket) => {
            set((state) => {
                state.socket = socket;
                state.isConnected = socket?.connected || false;
            });
        },

        setConnectionStatus: (isConnected) => {
            set((state) => {
                state.isConnected = isConnected;
            });
        },

        // Getters
        getFilteredNotifications: () => {
            const { notifications, filters } = get();

            return notifications.filter(notification => {
                // Filter by type
                if (filters.type !== 'all' && notification.type !== filters.type) {
                    return false;
                }

                // Filter by status
                if (filters.status === 'read' && !notification.isRead) {
                    return false;
                }
                if (filters.status === 'unread' && notification.isRead) {
                    return false;
                }

                return true;
            });
        },

        getNotificationById: (id) => {
            return get().notifications.find(n => n.id === id);
        },

        // Bulk operations
        markMultipleAsRead: (notificationIds) => {
            set((state) => {
                let unreadDecrement = 0;

                notificationIds.forEach(id => {
                    const notification = state.notifications.find(n => n.id === id);
                    if (notification && !notification.isRead) {
                        notification.isRead = true;
                        unreadDecrement++;
                    }
                });

                state.unreadCount = Math.max(0, state.unreadCount - unreadDecrement);
            });
        },

        removeMultiple: (notificationIds) => {
            set((state) => {
                let unreadDecrement = 0;

                state.notifications = state.notifications.filter(notification => {
                    if (notificationIds.includes(notification.id)) {
                        if (!notification.isRead) {
                            unreadDecrement++;
                        }
                        return false;
                    }
                    return true;
                });

                state.unreadCount = Math.max(0, state.unreadCount - unreadDecrement);
            });
        },

        // Priority notifications
        addPriorityNotification: (notification) => {
            const priorityNotification = {
                ...notification,
                priority: 'high',
                persistent: true, // Won't auto-dismiss
            };

            get().addNotification(priorityNotification);

            // Show browser notification if permission granted
            if (Notification.permission === 'granted') {
                new Notification(notification.title || 'New Notification', {
                    body: notification.message,
                    icon: '/favicon.ico',
                });
            }
        },

        // Request browser notification permission
        requestNotificationPermission: async () => {
            if ('Notification' in window) {
                const permission = await Notification.requestPermission();
                return permission === 'granted';
            }
            return false;
        },

        // Statistics
        getStats: () => {
            const { notifications } = get();
            const now = Date.now();
            const oneDayAgo = now - 24 * 60 * 60 * 1000;
            const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;

            return {
                total: notifications.length,
                unread: notifications.filter(n => !n.isRead).length,
                today: notifications.filter(n => n.timestamp > oneDayAgo).length,
                thisWeek: notifications.filter(n => n.timestamp > oneWeekAgo).length,
                byType: notifications.reduce((acc, n) => {
                    acc[n.type] = (acc[n.type] || 0) + 1;
                    return acc;
                }, {}),
            };
        },
    }))
);

export { useNotificationStore };