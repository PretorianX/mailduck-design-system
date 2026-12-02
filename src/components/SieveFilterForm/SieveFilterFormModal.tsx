import { useId } from 'react';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { SieveFilterForm } from './SieveFilterForm';
import type { SieveFilterFormProps } from './SieveFilterForm';

export interface SieveFilterFormModalProps extends SieveFilterFormProps {
  open: boolean;
  title?: string;
  submitLabel?: string;
}

/** Modal host for creating, editing, or inspecting a Sieve filter rule. */
export function SieveFilterFormModal({
  open,
  title = 'Create filter',
  submitLabel = 'Save filter',
  onCancel,
  onSubmit,
  value,
  ...rest
}: SieveFilterFormModalProps) {
  const formId = useId();

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      maxWidth="760px"
      footer={
        value.readOnly ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Close
          </Button>
        ) : (
          <>
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" form={formId} variant="primary">
              {submitLabel}
            </Button>
          </>
        )
      }
    >
      <SieveFilterForm
        {...rest}
        value={value}
        formId={formId}
        hideActions
        onCancel={onCancel}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}
