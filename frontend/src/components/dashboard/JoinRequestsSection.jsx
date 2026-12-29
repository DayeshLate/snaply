import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { joinRequestService } from '../../services/joinRequestService';
import { getInitials, formatRelativeTime } from '../../utils/formatters';

export default function JoinRequestsSection({
  requests = [],
  onRequestHandled,
}) {
  const [items, setItems] = useState(requests);
  const [processingId, setProcessingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  React.useEffect(() => {
    setItems(requests);
  }, [requests]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleAction = async (request, action) => {
    const prevItems = [...items];
    setProcessingId(request.id);
    setItems((curr) => curr.filter((r) => r.id !== request.id));

    try {
      if (action === 'accept') {
        await joinRequestService.acceptRequest(request.id);
        showToast(`Accepted ${request.userName || request.user?.name || 'Member'} into ${request.groupName || 'group'}`);
      } else {
        await joinRequestService.rejectRequest(request.id);
        showToast(`Declined request for ${request.groupName || 'group'}`);
      }
      setProcessingId(null);
      if (onRequestHandled) onRequestHandled();
    } catch {
      setItems(prevItems);
      setProcessingId(null);
      showToast('Action failed. Please try again.');
    }
  };

  if (!items || items.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-baseline gap-2.5 border-b border-[#E2E8F0] dark:border-[#1E293B] pb-3">
        <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0F172A] dark:text-[#F8FAFC]">
          Pending Requests
        </h2>
        <span className="text-[12px] font-mono tabular-nums text-[#64748B] dark:text-[#64748B]">
          {items.length}
        </span>
      </div>

      {toastMessage && (
        <div className="px-4 py-2.5 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[13px] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-between">
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] divide-y divide-[#E2E8F0] dark:divide-[#1E293B] overflow-hidden">
        {items.map((req) => {
          const name = req.userName || req.user?.name || 'New Member';
          const email = req.userEmail || req.user?.email || 'member@snaply.app';
          const groupName = req.groupName || req.group?.name || 'Private Group';
          const isBusy = processingId === req.id;

          return (
            <div
              key={req.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-md bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center font-medium text-[11px] shrink-0">
                  {getInitials(name)}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {name}
                    <span className="text-[12px] font-normal text-[#64748B] dark:text-[#64748B] ml-2">
                      {email}
                    </span>
                  </p>
                  <p className="text-[12.5px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                    Requested to join <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC]">{groupName}</span> · {formatRelativeTime(req.createdAt || new Date())}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  onClick={() => handleAction(req, 'reject')}
                  disabled={isBusy}
                  className="px-3 py-1.5 rounded-md border border-[#E2E8F0] dark:border-[#1E293B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] text-[12.5px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Decline</span>
                </button>

                <button
                  onClick={() => handleAction(req, 'accept')}
                  disabled={isBusy}
                  className="px-3.5 py-1.5 rounded-md bg-[#0F172A] dark:bg-[#F8FAFC] hover:opacity-90 text-[#F8FAFC] dark:text-[#0F172A] text-[12.5px] font-medium transition-opacity flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
