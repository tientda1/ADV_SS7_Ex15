const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function formatDisplayDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${WEEKDAYS[date.getDay()]}, ${dd}/${mm}`;
}

export function validateMaintenance({roomId, startDate, endDate}) {
  if (!roomId || !startDate || !endDate) {
    return {status: 400, error: 'Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.'};
  }
  if (!isValidIsoDate(startDate) || !isValidIsoDate(endDate)) {
    return {status: 400, error: 'Thông tin chưa hợp lệ'};
  }
  if (endDate < startDate) {
    return {status: 400, error: 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.'};
  }
  return null;
}

export function maintenanceMessage(period) {
  const startDate = period.startDate ?? period.start_date;
  const endDate = period.endDate ?? period.end_date;
  return `Phòng đang bảo trì từ ${formatDisplayDate(startDate)} đến ${formatDisplayDate(endDate)}`;
}
