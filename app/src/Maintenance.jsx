import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

export default function Maintenance() {
  const [rooms, setRooms] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({roomId: '', startDate: '', endDate: ''});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/rooms').then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      }),
      fetch('/api/maintenance').then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách bảo trì');
        return response.json();
      }),
    ])
      .then(([roomData, maintenanceData]) => {
        if (active) {
          setRooms(roomData);
          setPeriods(maintenanceData);
          setForm((prev) => ({
            ...prev,
            roomId: prev.roomId || (roomData[0] ? String(roomData[0].id) : ''),
          }));
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (name, value) => {
    setForm((prev) => ({...prev, [name]: value}));
    setFormError('');
  };

  const submitMaintenance = async (event) => {
    event.preventDefault();
    if (!form.roomId || !form.startDate || !form.endDate) {
      setFormError('Vui lòng chọn đủ phòng, ngày bắt đầu và ngày kết thúc.');
      return;
    }
    if (form.endDate < form.startDate) {
      setFormError('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    setSuccess('');
    try {
      const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || 'Không thể thêm đợt bảo trì');
      }
      setPeriods((prev) =>
        [...prev, result.maintenance].sort(
          (a, b) => a.startDate.localeCompare(b.startDate) || a.roomId - b.roomId,
        ),
      );
      setForm((prev) => ({...prev, startDate: '', endDate: ''}));
      setSuccess('Đã thêm đợt bảo trì.');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const cancelMaintenance = async (id) => {
    setCancellingId(id);
    setError('');
    setSuccess('');
    try {
      const response = await fetch(`/api/maintenance/${id}/cancel`, {method: 'PATCH'});
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || 'Không thể hủy đợt bảo trì');
      }
      setPeriods((prev) => prev.filter((item) => item.id !== id));
      setConfirmingId(null);
      setSuccess('Đã hủy đợt bảo trì.');
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="status-text">Đang tải danh sách bảo trì...</p>;
  }

  return (
    <section className="maintenance">
      <form className="maintenance-form" onSubmit={submitMaintenance}>
        <div className="booking-edit-fields">
          <label>
            Phòng
            <select value={form.roomId} onChange={(event) => updateField('roomId', event.target.value)}>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Từ ngày
            <input
              type="date"
              value={form.startDate}
              onChange={(event) => updateField('startDate', event.target.value)}
            />
          </label>
          <label>
            Đến ngày
            <input
              type="date"
              value={form.endDate}
              onChange={(event) => updateField('endDate', event.target.value)}
            />
          </label>
        </div>
        {formError && <p className="booking-edit-error">{formError}</p>}
        <div className="booking-edit-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Đang lưu...' : 'Thêm đợt bảo trì'}
          </button>
        </div>
      </form>
      {success && <p className="success-text" role="status">{success}</p>}
      {error && <p className="error-text">{error}</p>}
      {periods.length === 0 ? (
        <div className="empty-state">
          <p>Chưa có đợt bảo trì nào.</p>
        </div>
      ) : (
        <div className="booking-list maintenance-list">
          {periods.map((period) => {
            const isConfirming = confirmingId === period.id;
            return (
              <article key={period.id} className="booking-card">
                <div className="booking-card-main">
                  <div className="booking-info">
                    <h2 className="booking-title">{period.roomName}</h2>
                    <p className="booking-time">
                      {formatDate(period.startDate)} – {formatDate(period.endDate)}
                    </p>
                  </div>
                  <div className="booking-actions">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={cancellingId === period.id}
                          onClick={() => cancelMaintenance(period.id)}
                        >
                          Chắc chắn hủy
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          disabled={cancellingId === period.id}
                          onClick={() => setConfirmingId(null)}
                        >
                          Giữ lại
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setConfirmingId(period.id);
                          setSuccess('');
                        }}
                      >
                        Hủy bảo trì
                      </button>
                    )}
                  </div>
                </div>
                {isConfirming && <p className="maintenance-confirm-text">Hủy đợt bảo trì này?</p>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
