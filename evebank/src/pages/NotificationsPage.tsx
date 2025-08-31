import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Notification, supabase } from '../lib/supabase';
import Header from '../components/Header';
import { Bell, Filter, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all', 'success', 'warning', 'error', 'info'

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('get-notifications', {
        body: { action: 'get', limit: 50 },
      });

      if (error) {
        console.error('Error loading notifications:', error);
        return;
      }

      if (data?.data) {
        setNotifications(data.data.notifications || []);
      }
    } catch (error) {
      console.error('Error in loadNotifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase.functions.invoke('get-notifications', {
        body: { action: 'mark_read', notificationId },
      });
      loadNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await supabase.functions.invoke('get-notifications', {
        body: { action: 'mark_all_read' },
      });
      loadNotifications();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return CheckCircle;
      case 'warning':
        return AlertTriangle;
      case 'error':
        return AlertCircle;
      case 'info':
      default:
        return Info;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-success-500 bg-success-50';
      case 'warning':
        return 'text-warning-500 bg-warning-50';
      case 'error':
        return 'text-error-500 bg-error-50';
      case 'info':
      default:
        return 'text-primary-500 bg-primary-50';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredNotifications = notifications.filter((notification) => {
    const matchesFilter = filter === 'all' || 
                         (filter === 'unread' && !notification.is_read) || 
                         (filter === 'read' && notification.is_read);
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    return matchesFilter && matchesType;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNotificationClick={() => {}} unreadCount={unreadCount} />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
              <p className="text-gray-600 mt-2">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="evebank-button-secondary"
              >
                Mark All as Read
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="evebank-card mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Filter:</span>
              </div>
              
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Notifications</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
              
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Types</option>
                <option value="info">Information</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="evebank-card text-center py-12">
              <Bell className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
              <p className="text-gray-600">
                {filter === 'unread' ? 'No unread notifications' : 'No notifications match your filters'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);
                const colorClasses = getNotificationColor(notification.type);
                
                return (
                  <div
                    key={notification.id}
                    className={`evebank-card cursor-pointer transition-all duration-200 hover:shadow-elevation-medium ${
                      !notification.is_read ? 'border-l-4 border-l-primary-500 bg-primary-50' : ''
                    }`}
                    onClick={() => !notification.is_read && markAsRead(notification.id)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-2 rounded-full ${colorClasses}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className={`text-base font-medium ${
                              !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {notification.title}
                            </h3>
                            <p className={`text-sm mt-1 ${
                              !notification.is_read ? 'text-gray-700' : 'text-gray-500'
                            }`}>
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              {formatDate(notification.created_at)}
                            </p>
                          </div>
                          
                          {!notification.is_read && (
                            <div className="ml-4">
                              <div className="h-3 w-3 bg-primary-500 rounded-full"></div>
                            </div>
                          )}
                        </div>
                        
                        {/* Metadata display */}
                        {notification.metadata && Object.keys(notification.metadata).length > 0 && (
                          <div className="mt-3 p-3 bg-gray-100 rounded-lg">
                            {notification.metadata.amount && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Amount:</span>
                                <span className="font-medium">
                                  {notification.metadata.currency || 'USD'} {notification.metadata.amount}
                                </span>
                              </div>
                            )}
                            {notification.metadata.reference && (
                              <div className="flex justify-between text-sm mt-1">
                                <span className="text-gray-600">Reference:</span>
                                <span className="font-medium font-mono">
                                  {notification.metadata.reference}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;