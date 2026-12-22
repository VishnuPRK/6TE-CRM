import { useEffect, useState } from 'react';
import { Button, Field, Modal, Select, useToast } from '@/components/ui';
import { useStore } from '@/store/AppProvider';
import { ProjectFields, validateProject } from './ProjectFields';

const FORM_ID = 'project-form';

export function ProjectFormModal({ open, onClose, project }) {
  const { actions } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(project);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(project);
      setErrors({});
    }
  }, [open, project]);

  const submit = (e) => {
    e.preventDefault();
    const next = validateProject(form);
    setErrors(next);
    if (Object.keys(next).length) return;
    actions.updateProject(project.id, form);
    toast('Project updated');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit project"
      size="lg"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form={FORM_ID} variant="primary">
            Save changes
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="form-stack" onSubmit={submit} noValidate>
        <ProjectFields form={form} errors={errors} onChange={setForm} />
        <Field label="Status" hint="Completed projects drop off the dashboard and daily screens.">
          <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </Select>
        </Field>
      </form>
    </Modal>
  );
}
