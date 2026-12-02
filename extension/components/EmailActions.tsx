import {
  Archive,
  Inbox,
  Mail,
  MailOpen,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  type LucideIcon,
} from 'lucide-react';

import { useGmailLinks } from '@/hooks/useGmailLinks';
import { useMailActions } from '@/hooks/useMailActions';
import { isDraft } from '@/lib/email';
import { actionsFor, MOVES, type MailAction } from '@/lib/mail-actions';
import type { EmailSummary } from '@/lib/types';
import { IconButton, IconLink } from './IconButton';

interface ActionLook {
  icon: LucideIcon;
  label: string;
  shortLabel: string;
}

const LOOKS: Record<MailAction, ActionLook> = {
  read: { icon: MailOpen, label: 'Mark as read', shortLabel: 'Read' },
  unread: { icon: Mail, label: 'Mark as unread', shortLabel: 'Unread' },
  star: { icon: Star, label: 'Star', shortLabel: 'Star' },
  unstar: { icon: Star, label: 'Remove star', shortLabel: 'Unstar' },
  archive: { icon: Archive, label: 'Archive', shortLabel: 'Archive' },
  inbox: { icon: Inbox, label: 'Move to inbox', shortLabel: 'Inbox' },
  spam: { icon: ShieldAlert, label: 'Report spam', shortLabel: 'Spam' },
  trash: { icon: Trash2, label: 'Delete', shortLabel: 'Delete' },
};

export function actionLook(
  action: MailAction,
  emails: EmailSummary[],
): ActionLook {
  const isSpam = emails.every(({ labelIds }) => labelIds.includes('SPAM'));
  return action === 'inbox' && isSpam
    ? { icon: ShieldCheck, label: 'Not spam', shortLabel: 'Not spam' }
    : LOOKS[action];
}

interface EmailActionsProps {
  email: EmailSummary;
  /** Called after archiving or deleting it, for example. */
  onMoved?: () => void;
}

/** The quick actions for one email. Writing still happens in Gmail. */
export function EmailActions({ email, onMoved }: EmailActionsProps) {
  const { act } = useMailActions();
  const links = useGmailLinks();

  if (isDraft(email)) {
    return (
      <IconLink
        href={links.thread(email)}
        icon={Pencil}
        label="Continue writing in Gmail"
      />
    );
  }

  return actionsFor([email])
    .filter((action) => action !== 'spam')
    .map((action, index) => {
      const { icon, label } = actionLook(action, [email]);
      return (
        <IconButton
          key={index}
          icon={icon}
          label={label}
          onClick={() => {
            act(action, [email]);
            if (MOVES.includes(action)) onMoved?.();
          }}
          iconClassName={action === 'unstar' ? 'fill-star text-star' : ''}
        />
      );
    });
}
