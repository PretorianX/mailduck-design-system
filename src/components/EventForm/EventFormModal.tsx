import { Button } from '../Button';
import { Modal } from '../Modal';
import { EventForm } from './EventForm';
import type { EventFormProps } from './EventForm';

export interface EventFormModalProps extends EventFormProps {
  open: boolean;
  title?: string;
}

/** Modal host for create/edit event with Save/Cancel footer. */
export function EventFormModal({
  open,
  title = 'Create event',
  onCancel,
  onSubmit,
  ...formProps
}: EventFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      maxWidth="640px"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="primary" onClick={onSubmit}>
            Save
          </Button>
        </>
      }
    >
      <EventForm
        {...formProps}
        hideActions
        onCancel={onCancel}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}
