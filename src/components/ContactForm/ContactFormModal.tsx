import { Button } from '../Button';
import { Modal } from '../Modal';
import { ContactForm } from './ContactForm';
import type { ContactFormProps } from './ContactForm';

export interface ContactFormModalProps extends ContactFormProps {
  open: boolean;
  title?: string;
}

/** Modal host for create/edit contact with Save/Cancel footer. */
export function ContactFormModal({
  open,
  title = 'Create contact',
  onCancel,
  onSubmit,
  ...formProps
}: ContactFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      maxWidth="560px"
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
      <ContactForm
        {...formProps}
        hideActions
        onCancel={onCancel}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}
