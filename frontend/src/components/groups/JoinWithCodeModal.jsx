import React, { useState } from 'react';
import { KeyRound, ArrowRight, CheckCircle2 } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useToast } from '../../context/ToastContext';
import { groupService } from '../../services/groupService';

export default function JoinWithCodeModal({ isOpen, onClose, onSuccess }) {
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { success, error: showError } = useToast();

  const handleClose = () => {
    setInviteCode('');
    setError('');
    setSubmitted(false);
    onClose();
  };

  const sanitizeCode = (raw) => {
    if (!raw) return '';
    let val = raw.trim();
    if (val.includes('/')) {
      const parts = val.split('/').filter(Boolean);
      val = parts[parts.length - 1];
    }
    return val.trim();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = sanitizeCode(inviteCode);
    if (!cleanCode) {
      setError('Please enter a valid invite code');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await groupService.requestToJoin(cleanCode);
      setSubmitted(true);
      success('Join request submitted. The group owner will review it.');
      if (onSuccess) onSuccess();
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        'Invalid or expired invite code';
      setError(typeof msg === 'string' ? msg : 'Invalid or expired invite code');
      showError(typeof msg === 'string' ? msg : 'Invalid or expired invite code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Join with invite code"
      description="Enter the code shared by the group owner to request access."
    >
      {submitted ? (
        <div className="py-6 text-center space-y-2.5">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" strokeWidth={1.6} />
          <h4 className="font-display text-lg font-medium text-[#0F172A] dark:text-[#F8FAFC]">
            Request sent
          </h4>
          <p className="text-[13px] text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto">
            You will gain access once an owner or admin approves your request.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#64748B] dark:text-[#64748B] block">
              Invite Code
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64748B]">
                <KeyRound className="w-4 h-4" />
              </span>
              <input
                type="text"
                autoFocus
                placeholder="e.g. SNAP-94K2A8 or invite link"
                value={inviteCode}
                onChange={(e) => {
                  setInviteCode(sanitizeCode(e.target.value));
                  if (error) setError('');
                }}
                maxLength={60}
                className="w-full pl-9 pr-3.5 py-2.5 rounded-md border border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] font-mono tracking-wider text-[14px] focus:outline-none focus:border-[#0F172A] dark:focus:border-[#F8FAFC] transition-colors placeholder:text-[#64748B] placeholder:tracking-normal placeholder:font-sans"
              />
            </div>
            {error && (
              <p className="text-[12px] text-rose-600 dark:text-rose-400 mt-1">{error}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]">
            <Button variant="outline" onClick={handleClose} disabled={loading} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={loading} disabled={!inviteCode.trim() || loading}>
              <span>Submit request</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
