export default function UserAvatar({ user, className = '' }) {
  const initials = (user?.name || user?.email || 'RW').split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'RW';
  return <span className={`user-avatar ${className}`}>{user?.photoUrl ? <img src={user.photoUrl} alt="" /> : initials}</span>;
}
