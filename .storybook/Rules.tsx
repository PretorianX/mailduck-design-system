import { useState } from 'react';
import { PlusIcon } from '../src/components/Icons';
import {
  compileSievePreview,
  createEmptyFilterRule,
  validateSieveFilterRule,
  summarizeFilterConditions,
  SIEVE_ACTION_LABELS,
  SIEVE_FIELD_LABELS,
  SIEVE_OPERATOR_LABELS,
} from '../src/components/WebmailFilters/sieveUtils';
import type {
  SieveFilterRule,
  SieveCondition,
  SieveActionType,
} from '../src/components/WebmailFilters/sieveTypes';

function example() {
  const r = createEmptyFilterRule('receipts');
  r.name = 'Receipts';
  r.conditions[0].field = 'subject';
  r.conditions[0].value = 'receipt';
  r.actions[0].folder = 'Receipts';
  return r;
}
export function Rules({ create }: { create: boolean }) {
  const [rules, save] = useState([example()]);
  const [rule, edit] = useState<SieveFilterRule | null>(
    create ? createEmptyFilterRule() : null,
  );
  const [error, warn] = useState('');
  function close() {
    warn('');
    edit(null);
  }
  if (!rule)
    return (
      <section className="module">
        <header className="bar">
          <h1>Filters</h1>
          <button
            className="orange"
            aria-label="New filter"
            onClick={() => edit(createEmptyFilterRule(String(Date.now())))}
          >
            <PlusIcon />
            Add
          </button>
        </header>
        <p>Incoming mail · Sieve preview</p>
        {rules.map((r, i) => (
          <div key={r.id} className="ruleRow">
            <button className="entry" onClick={() => edit(r)}>
              <span>
                {r.name}
                <small>{summarizeFilterConditions(r)}</small>
                <small>
                  {SIEVE_ACTION_LABELS[r.actions[0].type]} {r.actions[0].folder}
                </small>
              </span>
            </button>
            <input
              type="checkbox"
              role="switch"
              aria-label={'Enable ' + r.name}
              checked={r.enabled}
              onChange={() =>
                save(
                  rules.map((x) =>
                    x === r ? { ...x, enabled: !r.enabled } : x,
                  ),
                )
              }
            />
            {i > 0 && (
              <button
                aria-label={'Move up ' + r.name}
                onClick={() => {
                  const reordered = [...rules];
                  reordered.splice(i, 1);
                  reordered.splice(i - 1, 0, r);
                  save(reordered);
                }}
              >
                ↑
              </button>
            )}
          </div>
        ))}
        <details>
          <summary>View Sieve script</summary>
          <pre>
            {compileSievePreview({ filters: rules.filter((r) => r.enabled) })
              .script || 'No active rules'}
          </pre>
        </details>
      </section>
    );
  const action = rule.actions[0];
  function condition(id: string, patch: Partial<SieveCondition>) {
    if (rule)
      edit({
        ...rule,
        conditions: rule.conditions.map((c) =>
          c.id === id ? { ...c, ...patch } : c,
        ),
      });
  }
  return (
    <form
      className="module"
      onSubmit={(e) => {
        e.preventDefault();
        const result = validateSieveFilterRule(rule);
        if (!result.valid) return warn(Object.values(result.errors).join(' '));
        save(
          rules.some((r) => r.id === rule.id)
            ? rules.map((r) => (r.id === rule.id ? rule : r))
            : [...rules, rule],
        );
        close();
      }}
    >
      <header className="bar">
        <button type="button" onClick={close}>
          Cancel
        </button>
        <h2>Mail filter</h2>
        <button className="orange">Save</button>
      </header>
      <label>
        Filter name
        <input
          required
          value={rule.name}
          onChange={(e) => edit({ ...rule, name: e.target.value })}
        />
      </label>
      <label>
        Match
        <select
          value={rule.matchMode}
          onChange={(e) =>
            edit({
              ...rule,
              matchMode: e.target.value as SieveFilterRule['matchMode'],
            })
          }
        >
          <option value="all">All conditions</option>
          <option value="any">Any condition</option>
        </select>
      </label>
      {rule.conditions.map((c, i) => (
        <div key={c.id} className="condition">
          <div className="pair">
            <select
              aria-label={'Field ' + (i + 1)}
              value={c.field}
              onChange={(e) =>
                condition(c.id, {
                  field: e.target.value as SieveCondition['field'],
                })
              }
            >
              {(['from', 'to', 'cc', 'subject', 'body'] as const).map((k) => (
                <option key={k} value={k}>
                  {SIEVE_FIELD_LABELS[k]}
                </option>
              ))}
            </select>
            <select
              aria-label={'Operator ' + (i + 1)}
              value={c.operator}
              onChange={(e) =>
                condition(c.id, {
                  operator: e.target.value as SieveCondition['operator'],
                })
              }
            >
              {(
                [
                  'contains',
                  'not_contains',
                  'is',
                  'starts_with',
                  'ends_with',
                ] as const
              ).map((k) => (
                <option key={k} value={k}>
                  {SIEVE_OPERATOR_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <input
            required
            aria-label={'Value ' + (i + 1)}
            placeholder="Match text"
            value={c.value}
            onChange={(e) => condition(c.id, { value: e.target.value })}
          />
          {rule.conditions.length > 1 && (
            <button
              type="button"
              onClick={() =>
                edit({
                  ...rule,
                  conditions: rule.conditions.filter((x) => x !== c),
                })
              }
            >
              Remove condition
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          edit({
            ...rule,
            conditions: [
              ...rule.conditions,
              createEmptyFilterRule(String(Date.now())).conditions[0],
            ],
          })
        }
      >
        + Add condition
      </button>
      <label>
        Action
        <select
          value={action.type}
          onChange={(e) =>
            edit({
              ...rule,
              actions: [
                { id: action.id, type: e.target.value as SieveActionType },
              ],
            })
          }
        >
          {(
            [
              'move_to',
              'copy_to',
              'mark_read',
              'star',
              'keep',
              'discard',
            ] as const
          ).map((k) => (
            <option key={k} value={k}>
              {SIEVE_ACTION_LABELS[k]}
            </option>
          ))}
        </select>
      </label>
      {['move_to', 'copy_to'].includes(action.type) && (
        <label>
          Folder
          <input
            required
            value={action.folder ?? ''}
            onChange={(e) =>
              edit({
                ...rule,
                actions: [{ ...action, folder: e.target.value }],
              })
            }
          />
        </label>
      )}
      <label className="check">
        <input
          type="checkbox"
          checked={rule.stopProcessing}
          onChange={(e) => edit({ ...rule, stopProcessing: e.target.checked })}
        />
        Stop processing further rules
      </label>
      {error && <p role="alert">{error}</p>}
      {rules.some((r) => r.id === rule.id) && (
        <button
          className="remove"
          type="button"
          onClick={() => {
            save(rules.filter((r) => r.id !== rule.id));
            close();
          }}
        >
          Delete filter
        </button>
      )}
    </form>
  );
}
