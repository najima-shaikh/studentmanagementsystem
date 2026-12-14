import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, UserCog } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import StudentForm from '../components/StudentForm';
import { getErrorMessage, studentService } from '../services/portalService';

export default function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStudent() {
      try {
        const res = await studentService.getById(id);
        if (active) setStudent(res.data?.student);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Student record not found'));
        navigate('/students');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStudent();
    return () => {
      active = false;
    };
  }, [id, navigate]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await studentService.update(id, payload);
      toast.success('Student record updated successfully!');
      navigate('/students');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update student'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading student profile..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Edit Student Record</h2>
          <p>
            Updating profile for <strong>{student?.name}</strong> ({student?.rollNumber})
          </p>
        </div>
        <Link to="/students" className="btn btn-outline">
          <ArrowLeft size={16} />
          Back to Students
        </Link>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>
            <UserCog size={18} color="#2563eb" />
            Update Student Details
          </h3>
        </div>
        <div className="card-body">
          {student && (
            <StudentForm
              initialValues={student}
              onSubmit={handleUpdate}
              submitLabel="Save Changes"
              submitting={submitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
