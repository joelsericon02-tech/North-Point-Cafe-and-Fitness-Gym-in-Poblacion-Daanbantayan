import { useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import {
  removeOwnerSecurityPassword,
  setOwnerSecurityPassword,
} from '../lib/ownerPassword';

interface OwnerPasswordSettingsProps {
  enabled: boolean;
  onChanged: (nextEnabled: boolean) => void;
}

export function OwnerPasswordSettings({
  enabled,
  onChanged,
}: OwnerPasswordSettingsProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Use at least 6 characters for your security password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await setOwnerSecurityPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setConfirmRemove(false);
      onChanged(true);
      setSuccess(
        enabled
          ? 'Security password updated. Anyone clicking Owner Login must use the new password.'
          : 'Security password enabled. Anyone clicking Owner Login must enter it first.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save the security password right now.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await removeOwnerSecurityPassword();
      setConfirmRemove(false);
      onChanged(false);
      setSuccess('Security password removed. Owner Login still requires verified Google Sign-In.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not remove the security password right now.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-sm border border-[#DCDBD4] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#1E4D3B]" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#171B1A]">
              Owner Login Security Password
            </h2>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-[#525B58]">
            Require a private security password whenever anyone clicks Owner Login. The password is converted into a one-way cryptographic hash in your browser before saving—never stored as plain text.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-semibold ${
            enabled
              ? 'bg-[#EAF2EE] text-[#1E4D3B]'
              : 'bg-[#FDF9EC] text-[#7A5410]'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{enabled ? 'Password Enabled' : 'Not Set Yet'}</span>
        </span>
      </div>

      <form onSubmit={(e) => void handleSave(e)} className="mt-5 space-y-4 max-w-lg">
        <div>
          <label
            htmlFor="owner-new-password"
            className="block text-xs font-medium text-[#171B1A]"
          >
            {enabled ? 'New Security Password' : 'Create Security Password'}
          </label>
          <div className="relative mt-1.5">
            <input
              id="owner-new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="At least 6 characters"
              className="w-full rounded-sm border border-[#CFCFC7] bg-[#F6F6F3] px-3.5 py-2.5 pr-10 text-sm text-[#171B1A] placeholder:text-[#7D8582] focus:border-[#1E4D3B] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-[#525B58] hover:text-[#171B1A] cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="owner-confirm-password"
            className="block text-xs font-medium text-[#171B1A]"
          >
            Confirm Security Password
          </label>
          <input
            id="owner-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (error) setError('');
            }}
            placeholder="Re-enter security password"
            className="mt-1.5 w-full rounded-sm border border-[#CFCFC7] bg-[#F6F6F3] px-3.5 py-2.5 text-sm text-[#171B1A] placeholder:text-[#7D8582] focus:border-[#1E4D3B] focus:bg-white focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-[#9E2A2B]">{error}</p>}
        {success && <p className="text-xs font-medium text-[#1E4D3B]">{success}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="rounded-sm bg-[#1E4D3B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163B2D] transition-colors cursor-pointer disabled:opacity-60"
          >
            {busy
              ? 'Saving...'
              : enabled
              ? 'Update Security Password'
              : 'Enable Security Password'}
          </button>

          {enabled && !confirmRemove && (
            <button
              type="button"
              onClick={() => setConfirmRemove(true)}
              className="rounded-sm border border-[#DCDBD4] px-4 py-2.5 text-xs font-medium text-[#525B58] hover:border-[#9E2A2B] hover:text-[#9E2A2B] transition-colors cursor-pointer"
            >
              Remove Password
            </button>
          )}

          {enabled && confirmRemove && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRemove()}
                className="rounded-sm bg-[#9E2A2B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7F2122] cursor-pointer disabled:opacity-60"
              >
                Confirm Remove
              </button>
              <button
                type="button"
                onClick={() => setConfirmRemove(false)}
                className="rounded-sm border border-[#DCDBD4] px-3 py-2 text-xs text-[#525B58] hover:text-[#171B1A] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
