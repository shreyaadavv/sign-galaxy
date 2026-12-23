import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Starfield } from '../components/ui/Starfield';

export function ProfilePage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(
    user?.dailyGoalMinutes || 10
  );
  const [status, setStatus] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    await apiFetch('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name, dailyGoalMinutes }),
    });
    await refreshUser();
    setStatus('Profile settings saved.');
  }

  async function handleDeleteAccount() {
    await apiFetch('/api/profile', { method: 'DELETE' });
    await logout().catch(() => {});
    localStorage.clear();
    navigate('/');
  }

  return (
    <div className="relative min-h-screen bg-[#0E1230] text-[#F8F8FA] px-4 py-8">
      <Starfield />

      <div className="relative z-10 max-w-2xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-display font-extrabold text-3xl text-[#FFDD76]">
            Profile &amp; Settings
          </h1>
          <Link to="/galaxy">
            <Button size="sm" variant="panel">Back to Galaxy</Button>
          </Link>
        </header>

        <Card>
          <div className="grid grid-cols-3 gap-3 text-center mb-6">
            <div className="bg-[#0E1230] border border-[#2B346F] rounded-xl p-3">
              <div className="text-xs text-[#EABCA6] font-bold">TOTAL XP</div>
              <div className="font-display font-extrabold text-2xl text-[#FFDD76]">
                {user?.xp ?? 0}
              </div>
            </div>
            <div className="bg-[#0E1230] border border-[#2B346F] rounded-xl p-3">
              <div className="text-xs text-[#EABCA6] font-bold">STREAK</div>
              <div className="font-display font-extrabold text-2xl text-[#4FD1B5]">
                {user?.streak ?? 0}d
              </div>
            </div>
            <div className="bg-[#0E1230] border border-[#2B346F] rounded-xl p-3">
              <div className="text-xs text-[#EABCA6] font-bold">ROLE</div>
              <div className="font-display font-extrabold text-lg text-[#F8F8FA] uppercase">
                {user?.role ?? 'user'}
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#EABCA6] mb-1">
                Display Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#EABCA6] mb-1">
                Daily Goal (minutes)
              </label>
              <select
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E1230] border-2 border-[#2B346F] text-[#F8F8FA]"
              >
                <option value={5}>5 mins / day</option>
                <option value={10}>10 mins / day</option>
                <option value={15}>15 mins / day</option>
                <option value={20}>20 mins / day</option>
              </select>
            </div>

            {status && <p className="text-sm font-bold text-[#4FD1B5]">{status}</p>}

            <Button type="submit" variant="visor">Save Changes</Button>
          </form>
        </Card>

        <Card className="border-[#FF7A66]">
          <h2 className="font-display font-bold text-lg text-[#FF7A66] mb-2">
            Delete Account &amp; Data
          </h2>
          <p className="text-sm text-[#F8F8FA]/80 mb-4">
            Permanently removes your account, learning progress, and any saved signed messages.
          </p>
          {!confirmDelete ? (
            <Button variant="mars" onClick={() => setConfirmDelete(true)}>
              Delete My Account
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="mars" onClick={handleDeleteAccount}>
                Yes, Delete Everything Permanently
              </Button>
              <Button variant="panel" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
