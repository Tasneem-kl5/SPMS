import dayjs from 'dayjs';

export const formatDate = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD');
};

export const formatDateTime = (date: string | Date): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm');
};

export const formatTime = (date: string | Date): string => {
  return dayjs(date).format('HH:mm');
};

export const formatRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatPhoneNumber = (phone: string): string => {
  // Simple formatting for display
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export const getStatusColor = (status: string | number): string => {
  const colors: Record<string, string> = {
    // Reservation statuses
    'Pending': 'orange',
    'Confirmed': 'blue',
    'Active': 'cyan',  // Verified/Active reservation
    'Cancelled': 'red',
    'Completed': 'green',
    'NoShow': 'volcano',
    
    // Penalty statuses (uses 'Active' too, handled by context)
    'Paid': 'green',
    'Waived': 'blue',
    
    // Slot statuses
    'Available': 'green',
    'Reserved': 'orange',
    'Occupied': 'red',
    'Maintenance': 'volcano',
    'Disabled': 'default',
  };
  
  return colors[status] || 'default';
};

export const getStatusText = (status: number, type: 'reservation' | 'penalty' | 'slot'): string => {
  const statusMaps = {
    // ReservationStatus: Pending=0, Confirmed=1, Active=2, Completed=3, Cancelled=4, NoShow=5
    reservation: ['Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled', 'NoShow'],
    penalty: ['Active', 'Paid', 'Waived'],
    slot: ['Available', 'Reserved', 'Occupied', 'Maintenance', 'Disabled'],
  };
  
  return statusMaps[type][status] || 'Unknown';
};

export const getRoleName = (role: number): string => {
  const roles = ['Student', 'Attendant', 'Admin'];
  return roles[role] || 'Unknown';
};

export const getSlotTypeName = (type: number): string => {
  const types = ['Standard', 'Handicap', 'EV Charging'];
  return types[type] || 'Unknown';
};

export const truncateText = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

export const downloadFile = (content: string, filename: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
  ].join('\n');
  
  downloadFile(csvContent, filename, 'text/csv');
};

