import { useEffect, useState } from 'react';
import { MailFlow, type MailState } from './MailFlow';
import { Directory, AddressBook, people } from './People';
import { Agenda } from './Agenda';
import { Rules } from './Rules';
import { iconRegistry as icons } from '../src/components/Icons';
export type WorkspaceState =
  | MailState
  | 'calendar'
  | 'event'
  | 'contacts'
  | 'contact'
  | 'filters'
  | 'filter'
  | 'free';
const tabs = {
  Mail: icons.Mail,
  Calendar: icons.Calendar,
  Contacts: icons.Contacts,
  Filters: icons.Filter,
};
type Tab = keyof typeof tabs;
export function Workspace({
  initial,
  ios,
  ad,
}: {
  initial: WorkspaceState;
  ios: boolean;
  ad: boolean;
}) {
  const start: Tab =
    initial === 'calendar' || initial === 'event'
      ? 'Calendar'
      : initial === 'contacts' || initial === 'contact'
        ? 'Contacts'
        : initial === 'filters' || initial === 'filter'
          ? 'Filters'
          : 'Mail';
  const [tab, select] = useState<Tab>(start);
  const [contacts, save] = useState(people);
  const [visible, show] = useState(ad || initial === 'free');
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => show(false), 5000);
    return () => clearTimeout(timer);
  }, [visible]);
  const mail =
    start === 'Mail' && initial !== 'free' ? (initial as MailState) : 'inbox';
  return (
    <Directory.Provider value={contacts}>
      <div className="workspace">
        {visible && tab === 'Mail' && (
          <aside className="sampleAd" aria-label="Sponsored preview">
            <small>Ad · {ios ? 'iOS placeholder' : 'AdMob mock'}</small>
            <strong>Weekend escapes</strong>
            <button aria-label="Dismiss ad" onClick={() => show(false)}>
              <icons.Close />
            </button>
          </aside>
        )}
        <div hidden={tab !== 'Mail'}>
          <MailFlow initial={mail} />
        </div>
        <div hidden={tab !== 'Calendar'}>
          <Agenda create={initial === 'event'} />
        </div>
        <div hidden={tab !== 'Contacts'}>
          <AddressBook save={save} create={initial === 'contact'} />
        </div>
        <div hidden={tab !== 'Filters'}>
          <Rules create={initial === 'filter'} />
        </div>
        <nav aria-label="Apps">
          {(Object.keys(tabs) as Tab[]).map((name) => {
            const Icon = tabs[name];
            return (
              <button
                key={name}
                aria-current={tab === name ? 'page' : undefined}
                onClick={() => {
                  select(name);
                  show(false);
                }}
              >
                <Icon size={22} />
                {name}
              </button>
            );
          })}
        </nav>
      </div>
    </Directory.Provider>
  );
}
