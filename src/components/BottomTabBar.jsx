import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Receipt, BarChart3, Bell, Settings } from 'lucide-react';
import { notificationService } from '../services/billService';

const tabs = [
    { path: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { path: '/bills', label: 'Bills', icon: Receipt },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
    { path: '/alerts', label: 'Alerts', icon: Bell },
    { path: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomTabBar() {
    const location = useLocation();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        let active = true;

        const loadUnreadCount = async () => {
            try {
                const res = await notificationService.getNotifications();
                const notifications = Array.isArray(res?.data?.data) ? res.data.data : [];
                const unread = notifications.filter((item) => !item.is_read).length;
                if (active) setUnreadCount(unread);
            } catch (err) {
                if (active) setUnreadCount(0);
            }
        };

        loadUnreadCount();
        return () => {
            active = false;
        };
    }, []);

    return (
        <nav className="bottom-tab-bar" aria-label="Main navigation">
            {tabs.map(tab => {
                const Icon = tab.icon;
                const isActive = location.pathname === tab.path;
                return (
                    <NavLink
                        key={tab.path}
                        to={tab.path}
                        className={`bottom-tab ${isActive ? 'bottom-tab--active' : ''}`}
                        aria-label={tab.label}
                    >
                        <div className="bottom-tab__icon-wrap">
                            <Icon size={20} />
                            {tab.path === '/alerts' && unreadCount > 0 && (
                                <span className="bottom-tab__badge">{unreadCount}</span>
                            )}
                        </div>
                        <span className="bottom-tab__label">{tab.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
