import { Link } from 'react-router-dom';
import { ChevronRightIcon, InboxIcon, MailIcon, MessageSquareIcon, TimerIcon } from 'lucide-react';
import type { MessageRecord } from '../../types';
import { useGetMessagesQuery } from '../../redux/api/messageApi';
import { Card, CardHeader } from '../ui/Card';
import { ToneBadge } from '../ui/Badge';
import { TableShell, Td, Th } from '../ui/Table';
import { EmptyState, TableSkeleton } from '../ui/Skeleton';
import { relativeTime } from '../../utils/format';

const LIMIT = 8;

const senderName = (msg: MessageRecord) =>
  [msg.sender?.firstName, msg.sender?.lastName].filter(Boolean).join(' ') || 'Deleted user';

export function PendingMessagesCard() {
  const { data, isLoading, isError } = useGetMessagesQuery(
    { filter: 'pending', channel: 'all', page: 1, limit: LIMIT },
    { pollingInterval: 30000, refetchOnMountOrArgChange: true }
  );
  const rows = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  return (
    <Card>
      <CardHeader
        title="Messages awaiting review"
        description={
          total > 0
            ? `${total} message${total === 1 ? '' : 's'} waiting for approval. Unreviewed messages are sent automatically after 3 days.`
            : 'Latest messages submitted by users that need admin approval.'
        }
        action={
          <Link
            to="/messages?status=pending"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">
            Review all <ChevronRightIcon className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : isError ? (
        <EmptyState
          icon={<InboxIcon className="h-5 w-5" />}
          title="Couldn't load pending messages"
          description="Check the server connection and try again."
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<InboxIcon className="h-5 w-5" />}
          title="All caught up"
          description="No messages are waiting for review."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th>Sender</Th>
              <Th>Recipient</Th>
              <Th>Topic</Th>
              <Th>Submitted</Th>
              <Th align="right">Auto-sends</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((msg) => (
              <tr key={msg._id}>
                <Td className="font-medium text-ink">{senderName(msg)}</Td>
                <Td>
                  <span className="inline-flex items-center gap-1.5 text-[12.5px]">
                    {msg.channel === 'sms' ? (
                      <MessageSquareIcon className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <MailIcon className="h-3.5 w-3.5 text-sky-text" />
                    )}
                    <span className="font-mono">{msg.maskedRecipient}</span>
                  </span>
                </Td>
                <Td>
                  {msg.topic ? (
                    <span className="flex items-center gap-2">
                      {msg.topic.tone ? <ToneBadge tone={msg.topic.tone} /> : null}
                      <span className="text-[13px] text-ink">{msg.topic.name}</span>
                    </span>
                  ) : (
                    <span className="text-subtle">—</span>
                  )}
                </Td>
                <Td className="text-[12.5px] text-subtle">{relativeTime(msg.submittedAt || msg.createdAt)}</Td>
                <Td align="right">
                  {msg.autoApproveAt ? (
                    <span className="inline-flex items-center gap-1 text-[12px] text-subtle">
                      <TimerIcon className="h-3 w-3" /> {relativeTime(msg.autoApproveAt)}
                    </span>
                  ) : (
                    <span className="text-subtle">—</span>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </Card>
  );
}
