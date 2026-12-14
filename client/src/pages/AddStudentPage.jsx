import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import StudentForm from '../components/StudentForm';
import { getErrorMessage, studentService } from '../services/portalService';

export default function AddStudentPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    setSubmitting(true);
    try {
      await studentService.create(payload);
      toast.success('Student registered successfully!');
      navigate('/students');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create student'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Register New Student</h2>
          <p>Enter academic, personal, and contact information for the student</p>
        </div>
        <Link to="/students" className="btn btn-outline">
          <ArrowLeft size={16} />
          Back to Students
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>
            <UserPlus size={18} color="#2563eb" />
            Student Information Form
          </h3>
        </div>
        <div className="card-body">
          <StudentForm onSubmit={handleCreate} submitLabel="Register Student" submitting={submitting} />
        </div>
      </div>
    </div>
  );
}
