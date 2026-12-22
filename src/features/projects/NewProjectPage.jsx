import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, ChoiceChips, useToast } from '@/components/ui';
import { WORK_TEMPLATES } from '@/constants';
import { useStore } from '@/store/AppProvider';
import { EMPTY_PROJECT, ProjectFields, validateProject } from './components/ProjectFields';
import './projects.css';

export default function NewProjectPage() {
  const { actions } = useStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [works, setWorks] = useState([]);
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const next = validateProject(form);
    setErrors(next);
    if (Object.keys(next).length) return;

    const id = actions.addProject(
      { ...form, name: form.name.trim(), client: form.client.trim(), location: form.location.trim() },
      works,
    );
    toast(`${form.name.trim()} created`);
    navigate(`/projects/${id}`);
  };

  return (
    <div className="page page--form">
      <PageHeader
        crumbs={[{ label: 'Projects', to: '/projects' }]}
        title="New project"
        subtitle="Add the project first, then split it into works."
      />

      <form className="card form-card" onSubmit={submit} noValidate>
        <ProjectFields form={form} errors={errors} onChange={setForm} />

        <div className="form-section">
          <h2 className="form-section__title">Works to include</h2>
          <ChoiceChips multiple label="Works to include" options={WORK_TEMPLATES} value={works} onChange={setWorks} />
          <p className="field__hint">
            {works.length
              ? `${works.length} selected. Set each work's budget and dates after saving.`
              : 'Pick the works this project needs. You can add more later.'}
          </p>
        </div>

        <footer className="form-actions">
          <Button to="/projects">Cancel</Button>
          <Button type="submit" variant="primary">
            Save project
          </Button>
        </footer>
      </form>
    </div>
  );
}
