import {
  BarChart3, Bell, ClipboardList, Handshake, LayoutDashboard, ListChecks, MessageSquare, Package, PlusCircle, ShieldCheck, Star, Store, User, Inbox,
  type LucideIcon,
} from 'lucide-react';
import type { Role } from '../../types';

export interface NavItem { to: string; label: string; icon: LucideIcon; badge?: 'messages' | 'enquiries' | 'notifications' }

export const sidebarFor = (role: Role): NavItem[] => {
  if (role === 'farmer') return [
    { to: '/farmer', label: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/farmer/add-product', label: 'nav.addProduct', icon: PlusCircle },
    { to: '/farmer/listings', label: 'nav.listings', icon: ListChecks },
    { to: '/enquiries', label: 'nav.enquiries', icon: Inbox, badge: 'enquiries' },
    { to: '/messages', label: 'nav.messages', icon: MessageSquare, badge: 'messages' },
    { to: '/negotiations', label: 'nav.negotiations', icon: Handshake },
    { to: '/orders', label: 'nav.orders', icon: Package },
    { to: '/requirements', label: 'nav.requirements', icon: ClipboardList },
    { to: '/reviews', label: 'nav.reviews', icon: Star },
    { to: '/analytics', label: 'nav.analytics', icon: BarChart3 },
    { to: '/notifications', label: 'nav.notifications', icon: Bell, badge: 'notifications' },
    { to: '/profile', label: 'nav.profile', icon: User },
  ];
  if (role === 'buyer') return [
    { to: '/buyer', label: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/marketplace', label: 'nav.marketplace', icon: Store },
    { to: '/requirements', label: 'nav.requirements', icon: ClipboardList },
    { to: '/enquiries', label: 'nav.enquiries', icon: Inbox },
    { to: '/messages', label: 'nav.messages', icon: MessageSquare, badge: 'messages' },
    { to: '/negotiations', label: 'nav.negotiations', icon: Handshake },
    { to: '/orders', label: 'nav.orders', icon: Package },
    { to: '/reviews', label: 'nav.reviews', icon: Star },
    { to: '/analytics', label: 'nav.analytics', icon: BarChart3 },
    { to: '/notifications', label: 'nav.notifications', icon: Bell, badge: 'notifications' },
    { to: '/profile', label: 'nav.profile', icon: User },
  ];
  return [
    { to: '/admin', label: 'nav.admin', icon: ShieldCheck },
    { to: '/marketplace', label: 'nav.marketplace', icon: Store },
    { to: '/orders', label: 'nav.orders', icon: Package },
    { to: '/requirements', label: 'nav.requirements', icon: ClipboardList },
    { to: '/analytics', label: 'nav.analytics', icon: BarChart3 },
    { to: '/notifications', label: 'nav.notifications', icon: Bell, badge: 'notifications' },
    { to: '/profile', label: 'nav.profile', icon: User },
  ];
};
