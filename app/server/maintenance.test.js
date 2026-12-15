import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDisplayDate,
  isValidIsoDate,
  maintenanceMessage,
  validateMaintenance,
} from './maintenance.js';

test('đợt bảo trì hợp lệ', () => {
  assert.equal(
    validateMaintenance({roomId: '1', startDate: '2026-12-14', endDate: '2026-12-16'}),
    null,
  );
});

test('đợt một ngày hợp lệ', () => {
  assert.equal(
    validateMaintenance({roomId: '1', startDate: '2026-12-14', endDate: '2026-12-14'}),
    null,
  );
});

test('thiếu phòng hoặc ngày', () => {
  const expected = {
    status: 400,
    error: 'Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.',
  };
  assert.deepEqual(validateMaintenance({roomId: '', startDate: '2026-12-14', endDate: '2026-12-16'}), expected);
  assert.deepEqual(validateMaintenance({roomId: '1', startDate: '', endDate: '2026-12-16'}), expected);
  assert.deepEqual(validateMaintenance({roomId: '1', startDate: '2026-12-14', endDate: ''}), expected);
});

test('ngày sai định dạng hoặc không tồn tại', () => {
  const expected = {status: 400, error: 'Thông tin chưa hợp lệ'};
  assert.equal(isValidIsoDate('2026-02-30'), false);
  assert.equal(isValidIsoDate('14/12/2026'), false);
  assert.equal(isValidIsoDate('2026-12-14'), true);
  assert.deepEqual(validateMaintenance({roomId: '1', startDate: '2026-02-30', endDate: '2026-12-16'}), expected);
  assert.deepEqual(validateMaintenance({roomId: '1', startDate: '14/12/2026', endDate: '2026-12-16'}), expected);
});

test('ngày kết thúc trước ngày bắt đầu', () => {
  assert.deepEqual(
    validateMaintenance({roomId: '1', startDate: '2026-12-16', endDate: '2026-12-14'}),
    {status: 400, error: 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.'},
  );
});

test('định dạng ngày hiển thị tiếng Việt', () => {
  assert.equal(formatDisplayDate('2026-12-14'), 'Thứ Hai, 14/12');
  assert.equal(formatDisplayDate('2026-12-15'), 'Thứ Ba, 15/12');
  assert.equal(formatDisplayDate('2026-12-16'), 'Thứ Tư, 16/12');
});

test('lời báo phòng đang bảo trì', () => {
  assert.equal(
    maintenanceMessage({startDate: '2026-12-14', endDate: '2026-12-16'}),
    'Phòng đang bảo trì từ Thứ Hai, 14/12 đến Thứ Tư, 16/12',
  );
  assert.equal(
    maintenanceMessage({start_date: '2026-12-14', end_date: '2026-12-16'}),
    'Phòng đang bảo trì từ Thứ Hai, 14/12 đến Thứ Tư, 16/12',
  );
});
