import React from 'react';
import { UserCheck, UserX } from 'lucide-react';
import Button from '../common/Button';
import { formatRelativeTime, getInitials } from '../../utils/formatters';

export default function JoinRequestCard({
  request,
  onAccept,
  onReject,
  loading = false,
}) {
  const name = request.userName || request.user?.name || `User #${request.userId}`;
  const email = request.userEmail || request.user?.email;

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#0B1120] p-4 rounded-md border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-medium text-[11px] shrink-0">
          {getInitials(name)}
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
            {name}
          </p>
          <p className="text-[12px] text-[#64748B] dark:text-[#64748B] truncate">
            {email ? `${email} · ` : ''}Requested {formatRelativeTime(request.requestAt || request.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        <Button
          variant="outline"
          size="sm"
          icon={UserX}
          disabled={loading}
          onClick={() => onReject(request.id)}
        >
          Decline
        </Button>
        <Button
          size="sm"
          icon={UserCheck}
          disabled={loading}
          onClick={() => onAccept(request.id)}
          variant="primary"
        >
          Approve
        </Button>
      </div>
    </div>
  );
}
