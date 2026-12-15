import { Workspace, type WorkspaceState } from './Workspace';
import { useState } from 'react';
import './aelo-mobile.css';

const mark = './aelomail/mark.svg';
export function Preview({
  ios,
  initial,
  plan = 'free',
}: {
  ios: boolean;
  initial: 'signIn' | 'error' | WorkspaceState;
  plan?: 'free' | 'paid';
}) {
  const [auth, setAuth] = useState(initial === 'signIn' || initial === 'error');
  const [error, setError] = useState(initial === 'error');
  return (
    <main
      className={`aelo ${ios ? 'ios' : 'android'} ${auth ? 'auth' : 'mail'}`}
    >
      {auth ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            if (
              !String(fields.get('email') || '').trim() ||
              !fields.get('password')
            ) {
              setError(true);
              return;
            }
            setAuth(false);
          }}
          autoComplete="off"
          className="panel"
        >
          <header>
            <img src={mark} alt="" width="68" height="68" />
            <h1>AeloMail</h1>
            <p>Sign in to your mailbox</p>
          </header>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoCapitalize="none"
              autoComplete="off"
              placeholder="you@aelo.email"
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="off"
              placeholder="Enter your password"
            />
          </label>
          {error && <div role="alert">Enter your email and password.</div>}
          <button className="submit">Sign in</button>
        </form>
      ) : (
        <Workspace
          ios={ios}
          ad={plan === 'free' && (initial === 'signIn' || initial === 'error')}
          initial={
            initial === 'signIn' || initial === 'error' ? 'inbox' : initial
          }
        />
      )}
    </main>
  );
}
