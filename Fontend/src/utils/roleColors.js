// Global role color system - matches AllUser page exactly
export const getRoleColors = (role) => {
  switch (role) {
    case 'Super Admin':
      return {
        // Card colors
        gradient: 'from-purple-500 to-purple-700',
        bg: 'bg-purple-100',
        text: 'text-purple-800',
        border: 'border-purple-200',
        hover: 'hover:bg-purple-50',
        
        // ID Card colors (exact match from AllUser page)
        header: 'bg-purple-100',
        headerText: 'text-purple-800',
        avatar: 'bg-purple-50 text-purple-700',
        badge: 'bg-purple-100 text-purple-800',
        
        // Button colors
        button: 'bg-purple-600 hover:bg-purple-700',
        focus: 'focus:ring-purple-500 focus:border-purple-500',
        
        // Icon
        icon: '👑'
      };
    case 'Admin':
      return {
        gradient: 'from-blue-500 to-blue-700',
        bg: 'bg-blue-100',
        text: 'text-blue-800',
        border: 'border-blue-200',
        hover: 'hover:bg-blue-50',
        
        header: 'bg-blue-100',
        headerText: 'text-blue-800',
        avatar: 'bg-blue-50 text-blue-700',
        badge: 'bg-blue-100 text-blue-800',
        
        button: 'bg-blue-600 hover:bg-blue-700',
        focus: 'focus:ring-blue-500 focus:border-blue-500',
        
        icon: '🔐'
      };
    case 'Opps Team':
      return {
        gradient: 'from-cyan-500 to-cyan-700',
        bg: 'bg-cyan-100',
        text: 'text-cyan-800',
        border: 'border-cyan-200',
        hover: 'hover:bg-cyan-50',
        
        header: 'bg-cyan-100',
        headerText: 'text-cyan-800',
        avatar: 'bg-cyan-50 text-cyan-700',
        badge: 'bg-cyan-100 text-cyan-800',
        
        button: 'bg-cyan-600 hover:bg-cyan-700',
        focus: 'focus:ring-cyan-500 focus:border-cyan-500',
        
        icon: '⚙️'
      };
    case 'National Head':
      return {
        gradient: 'from-indigo-500 to-indigo-700',
        bg: 'bg-indigo-100',
        text: 'text-indigo-800',
        border: 'border-indigo-200',
        hover: 'hover:bg-indigo-50',
        
        header: 'bg-indigo-100',
        headerText: 'text-indigo-800',
        avatar: 'bg-indigo-50 text-indigo-700',
        badge: 'bg-indigo-100 text-indigo-800',
        
        button: 'bg-indigo-600 hover:bg-indigo-700',
        focus: 'focus:ring-indigo-500 focus:border-indigo-500',
        
        icon: '🌍'
      };
    case 'State Head':
      return {
        gradient: 'from-violet-500 to-violet-700',
        bg: 'bg-violet-100',
        text: 'text-violet-800',
        border: 'border-violet-200',
        hover: 'hover:bg-violet-50',
        
        header: 'bg-violet-100',
        headerText: 'text-violet-800',
        avatar: 'bg-violet-50 text-violet-700',
        badge: 'bg-violet-100 text-violet-800',
        
        button: 'bg-violet-600 hover:bg-violet-700',
        focus: 'focus:ring-violet-500 focus:border-violet-500',
        
        icon: '🏛️'
      };
    case 'Zonal Manager':
      return {
        gradient: 'from-pink-500 to-pink-700',
        bg: 'bg-pink-100',
        text: 'text-pink-800',
        border: 'border-pink-200',
        hover: 'hover:bg-pink-50',
        
        header: 'bg-pink-100',
        headerText: 'text-pink-800',
        avatar: 'bg-pink-50 text-pink-700',
        badge: 'bg-pink-100 text-pink-800',
        
        button: 'bg-pink-600 hover:bg-pink-700',
        focus: 'focus:ring-pink-500 focus:border-pink-500',
        
        icon: '🗺️'
      };
    case 'Area Manager':
      return {
        gradient: 'from-emerald-500 to-emerald-700',
        bg: 'bg-emerald-100',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
        hover: 'hover:bg-emerald-50',
        
        header: 'bg-emerald-100',
        headerText: 'text-emerald-800',
        avatar: 'bg-emerald-50 text-emerald-700',
        badge: 'bg-emerald-100 text-emerald-800',
        
        button: 'bg-emerald-600 hover:bg-emerald-700',
        focus: 'focus:ring-emerald-500 focus:border-emerald-500',
        
        icon: '📍'
      };
    case 'Manager':
      return {
        gradient: 'from-teal-500 to-teal-700',
        bg: 'bg-teal-100',
        text: 'text-teal-800',
        border: 'border-teal-200',
        hover: 'hover:bg-teal-50',
        
        header: 'bg-teal-100',
        headerText: 'text-teal-800',
        avatar: 'bg-teal-50 text-teal-700',
        badge: 'bg-teal-100 text-teal-800',
        
        button: 'bg-teal-600 hover:bg-teal-700',
        focus: 'focus:ring-teal-500 focus:border-teal-500',
        
        icon: '👔'
      };
    case 'User':
      return {
        gradient: 'from-slate-500 to-slate-700',
        bg: 'bg-slate-100',
        text: 'text-slate-800',
        border: 'border-slate-200',
        hover: 'hover:bg-slate-50',
        
        header: 'bg-slate-100',
        headerText: 'text-slate-800',
        avatar: 'bg-slate-50 text-slate-700',
        badge: 'bg-slate-100 text-slate-800',
        
        button: 'bg-slate-600 hover:bg-slate-700',
        focus: 'focus:ring-slate-500 focus:border-slate-500',
        
        icon: '👤'
      };
    default:
      return {
        gradient: 'from-gray-500 to-gray-700',
        bg: 'bg-gray-100',
        text: 'text-gray-800',
        border: 'border-gray-200',
        hover: 'hover:bg-gray-50',
        
        header: 'bg-gray-100',
        headerText: 'text-gray-800',
        avatar: 'bg-gray-50 text-gray-700',
        badge: 'bg-gray-100 text-gray-800',
        
        button: 'bg-gray-600 hover:bg-gray-700',
        focus: 'focus:ring-gray-500 focus:border-gray-500',
        
        icon: '👤'
      };
  }
};

// Helper function to get just the icon
export const getRoleIcon = (role) => {
  return getRoleColors(role).icon;
};

// Helper function to get gradient classes
export const getRoleGradient = (role) => {
  return getRoleColors(role).gradient;
};