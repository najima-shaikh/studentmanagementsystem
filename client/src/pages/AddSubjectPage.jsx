import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import SubjectForm from '../components/SubjectForm';
import { getErrorMessage, subjectService } from '../services/portalService';

export default function AddSubjectPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await subjectService.create(payload);
      toast.success('Subject added successfully!');
      navigate('/subjects');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create subject'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Add New Subject</h2>
          <p>Assign subject code, maximum marks, and minimum passing score</p>
        </div>
        <Link to="/subjects" className="btn btn-outline">
          <ArrowLeft size={16} />
          Back to Subjects
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>
            <BookPlus size={18} color="#2563eb" />
            Subject Configuration
          </h3>
        </div>
        <div className="card-body">
          <SubjectForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/subjects')}
            submitLabel="Create Subject"
            submitting={submitting}
          />
        </div>
      </div>
    </div>
  );
}
