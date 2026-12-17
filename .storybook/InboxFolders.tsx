import { useState } from 'react';
import styled from 'styled-components';
import {
  MailFolderTree,
  type MailFolderTreeItem,
} from '../src/components/MailFolderTree';
import {
  ArchiveIcon,
  InboxIcon,
  PlusIcon,
  SendIcon,
  TrashIcon,
} from '../src/components/Icons';

export const Workspace = styled.div`
  display: flex;
  background: var(--page);
  color: var(--ink);
  > main {
    flex: 1;
    min-width: 0;
  }
  > aside {
    font: 14px/1.45 ${({ theme }) => theme.typography.fontFamily.sans};
    box-sizing: border-box;
    width: 252px;
    height: 100dvh;
    overflow: auto;
    padding: 24px 12px;
    background: var(--paper);
    border-right: 1px solid var(--line);
  }
  h2 {
    font-size: 15px;
    margin: 0 8px 16px;
  }
  form {
    display: flex;
    gap: 4px;
    padding: 8px;
  }
  form input {
    min-width: 0;
  }
  @media (max-width: 880px) {
    > aside {
      display: none;
    }
  }
`;

const folders: Array<
  Pick<MailFolderTreeItem, 'name' | 'icon' | 'unread'> & { parent?: string }
> = [
  { name: 'Inbox', icon: <InboxIcon size={16} />, unread: 5 },
  { name: 'Sent', icon: <SendIcon size={16} /> },
  { name: 'Archive', icon: <ArchiveIcon size={16} /> },
  { name: 'Projects' },
  { name: 'Design', parent: 'Projects' },
  { name: 'Trash', icon: <TrashIcon size={16} /> },
];

export function InboxFolders({
  current,
  select,
}: {
  current: string;
  select: (name: string) => void;
}) {
  const [all, setAll] = useState(folders);
  const [open, setOpen] = useState<string[]>(['Projects']);
  const [parent, setParent] = useState<string | null>(null);
  const items: MailFolderTreeItem[] = [];
  function visit(parentName: string | undefined, depth: number) {
    for (const folder of all.filter((f) => f.parent === parentName)) {
      const id = folder.name;
      items.push({
        ...folder,
        id,
        active: current === id,
        depth,
        expanded: open.includes(id),
        hasChildren: all.some((f) => f.parent === id),
      });
      if (open.includes(id)) visit(id, depth + 1);
    }
  }
  visit(undefined, 0);
  return (
    <aside>
      <h2>Folders</h2>
      <MailFolderTree
        treeLabel="Folders"
        items={items}
        onSelect={select}
        onToggleExpand={(id) =>
          setOpen(
            open.includes(id) ? open.filter((x) => x !== id) : [...open, id],
          )
        }
        desktopActions={(folder) => [
          {
            label: 'New subfolder',
            icon: <PlusIcon size={16} />,
            onSelect: () => setParent(folder.id),
          },
          {
            label: 'New folder (root)',
            icon: <PlusIcon size={16} />,
            onSelect: () => setParent(''),
          },
        ]}
      />
      {parent !== null && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.querySelector('input')!;
            const name = input.value.trim();
            if (!name || all.some((f) => f.name === name)) {
              input.setCustomValidity('Enter a unique folder name');
              input.reportValidity();
              return;
            }
            setAll([...all, { name, parent: parent || undefined }]);
            if (parent && !open.includes(parent)) setOpen([...open, parent]);
            setParent(null);
          }}
        >
          <input
            required
            autoFocus
            aria-label="Folder name"
            placeholder={parent ? 'Inside ' + parent : 'New folder'}
            onChange={(e) => e.target.setCustomValidity('')}
          />
          <button>Create</button>
          <button type="button" onClick={() => setParent(null)}>
            Cancel
          </button>
        </form>
      )}
    </aside>
  );
}
