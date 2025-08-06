import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, X, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { dropdownConfigService } from '../../services/dropdownConfigService';

interface Task {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  assigned_employee: string;
  due_date: string;
  created_at: string;
}

interface SPOCFormData {
  spoc_name: string;
  spoc_email: string;
  assigned_employees: string[];
  tasks: Task[];
  status: 'active' | 'inactive';
  notes: string;
}

const SPOCForm: React.FC = () => {
  const navigate = useNavigate();
  const { spocId } = useParams();
  const { user } = useAuth();
  const isEditing = Boolean(spocId);
  const isViewing = window.location.pathname.includes('/view/');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [newEmployee, setNewEmployee] = useState('');
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigned_employee: '',
    due_date: ''
  });

  const [formData, setFormData] = useState<SPOCFormData>({
    spoc_name: '',
    spoc_email: '',
    assigned_employees: [],
    tasks: [],
    status: 'active',
    notes: ''
  });

  const canEdit = (user?.role === 'spoc' || user?.role === 'admin') && !isViewing;

  useEffect(() => {
    if (isEditing && spocId) {
      const fetchSPOCData = async () => {
        try {
          setLoading(true);
          
          const mockData: SPOCFormData = {
            spoc_name: 'John Smith',
            spoc_email: 'john.smith@tekgence.com',
            assigned_employees: ['EMP001', 'EMP002', 'EMP003'],
            tasks: [
              {
                id: 1,
                title: 'Complete onboarding documentation',
                description: 'Ensure all onboarding forms are completed for new employee',
                status: 'completed',
                assigned_employee: 'EMP001',
                due_date: '2024-01-20',
                created_at: '2024-01-15T10:00:00Z'
              },
              {
                id: 2,
                title: 'Setup workstation',
                description: 'Configure laptop and necessary software access',
                status: 'in_progress',
                assigned_employee: 'EMP002',
                due_date: '2024-01-25',
                created_at: '2024-01-18T14:00:00Z'
              },
              {
                id: 3,
                title: 'Schedule team introduction',
                description: 'Arrange meetings with team members and stakeholders',
                status: 'pending',
                assigned_employee: 'EMP003',
                due_date: '2024-01-30',
                created_at: '2024-01-20T09:00:00Z'
              }
            ],
            status: 'active',
            notes: 'Primary SPOC for engineering team onboarding'
          };
          
          setFormData(mockData);
        } catch (error) {
          console.error('Failed to fetch SPOC data:', error);
          setError('Failed to load SPOC data');
        } finally {
          setLoading(false);
        }
      };

      fetchSPOCData();
    }
  }, [isEditing, spocId]);

  const handleInputChange = (field: keyof SPOCFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addEmployee = () => {
    if (newEmployee.trim() && !formData.assigned_employees.includes(newEmployee.trim())) {
      setFormData(prev => ({
        ...prev,
        assigned_employees: [...prev.assigned_employees, newEmployee.trim()]
      }));
      setNewEmployee('');
    }
  };

  const removeEmployee = (employeeId: string) => {
    setFormData(prev => ({
      ...prev,
      assigned_employees: prev.assigned_employees.filter(emp => emp !== employeeId)
    }));
  };

  const addTask = () => {
    if (newTask.title.trim() && newTask.assigned_employee.trim()) {
      const task: Task = {
        id: Date.now(),
        title: newTask.title,
        description: newTask.description,
        status: 'pending',
        assigned_employee: newTask.assigned_employee,
        due_date: newTask.due_date,
        created_at: new Date().toISOString()
      };
      
      setFormData(prev => ({
        ...prev,
        tasks: [...prev.tasks, task]
      }));
      
      setNewTask({
        title: '',
        description: '',
        assigned_employee: '',
        due_date: ''
      });
    }
  };

  const updateTaskStatus = (taskId: number, status: Task['status']) => {
    setFormData(prev => ({
      ...prev,
      tasks: prev.tasks.map(task => 
        task.id === taskId ? { ...task, status } : task
      )
    }));
  };

  const removeTask = (taskId: number) => {
    setFormData(prev => ({
      ...prev,
      tasks: prev.tasks.filter(task => task.id !== taskId)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;

    try {
      setLoading(true);
      setError('');
      
      console.log('Submitting SPOC data:', formData);
      
      setSuccess(isEditing ? 'SPOC assignment updated successfully' : 'SPOC assignment created successfully');
      setTimeout(() => navigate('/spoc'), 2000);
    } catch (error) {
      console.error('Failed to save SPOC assignment:', error);
      setError('Failed to save SPOC assignment');
    } finally {
      setLoading(false);
    }
  };

  const getTaskStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'pending':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getTaskStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'status-approved';
      case 'in_progress':
        return 'status-pending';
      case 'pending':
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-gray-600">Loading SPOC assignment...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4 spoc-form">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/spoc')}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to SPOC List
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isViewing ? 'View' : isEditing ? 'Edit' : 'New'} SPOC Assignment
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Basic Information */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">SPOC Information</h3>
          </div>

          <table>
            <tbody>
              <tr>
                <td className="form-label">SPOC Name: *</td>
                <td className="form-input-cell">
                  <input
                    type="text"
                    className="form-input"
                    value={formData.spoc_name}
                    onChange={(e) => handleInputChange('spoc_name', e.target.value)}
                    placeholder="Enter SPOC name"
                    required
                    disabled={!canEdit}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">SPOC Email: *</td>
                <td className="form-input-cell">
                  <input
                    type="email"
                    className="form-input"
                    value={formData.spoc_email}
                    onChange={(e) => handleInputChange('spoc_email', e.target.value)}
                    placeholder="Enter SPOC email"
                    required
                    disabled={!canEdit}
                  />
                </td>
              </tr>
              <tr>
                <td className="form-label">Status:</td>
                <td className="form-input-cell">
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value as 'active' | 'inactive')}
                    disabled={!canEdit}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </td>
              </tr>
              <tr>
                <td className="form-label">Notes:</td>
                <td className="form-input-cell">
                  <textarea
                    className="form-input"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Additional notes about this SPOC assignment"
                    rows={3}
                    disabled={!canEdit}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Assigned Employees */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Assigned Employees</h3>
          </div>

          {canEdit && (
            <div className="p-4 border-b border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  className="form-input flex-1"
                  value={newEmployee}
                  onChange={(e) => setNewEmployee(e.target.value)}
                  placeholder="Enter employee ID (e.g., EMP001)"
                />
                <button
                  type="button"
                  onClick={addEmployee}
                  className="btn-secondary flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </button>
              </div>
            </div>
          )}

          <div className="p-4">
            {formData.assigned_employees.length > 0 ? (
              <div className="space-y-2">
                {formData.assigned_employees.map((employeeId, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                    <span className="font-medium">{employeeId}</span>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => removeEmployee(employeeId)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 text-center py-4">No employees assigned</div>
            )}
          </div>
        </div>

        {/* Tasks Management */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Tasks Management</h3>
          </div>

          {canEdit && (
            <div className="p-4 border-b border-gray-200 space-y-4">
              <h4 className="font-medium text-gray-900">Add New Task</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  className="form-input"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Task title"
                />
                <select
                  className="form-select"
                  value={newTask.assigned_employee}
                  onChange={(e) => setNewTask(prev => ({ ...prev, assigned_employee: e.target.value }))}
                >
                  <option value="">Select employee</option>
                  {formData.assigned_employees.map(emp => (
                    <option key={emp} value={emp}>{emp}</option>
                  ))}
                </select>
                <textarea
                  className="form-input"
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Task description"
                  rows={2}
                />
                <input
                  type="date"
                  className="form-input"
                  value={newTask.due_date}
                  onChange={(e) => setNewTask(prev => ({ ...prev, due_date: e.target.value }))}
                />
              </div>
              <button
                type="button"
                onClick={addTask}
                className="btn-secondary flex items-center"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Task
              </button>
            </div>
          )}

          <div className="overflow-x-auto responsive-table">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  {canEdit && (
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {formData.tasks.length > 0 ? (
                  formData.tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-gray-50">
                      <td className="px-3 py-3">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{task.title}</div>
                          <div className="text-sm text-gray-500">{task.description}</div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-sm text-gray-900">{task.assigned_employee}</td>
                      <td className="px-3 py-3 text-sm text-gray-900">
                        {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center">
                          {getTaskStatusIcon(task.status)}
                          <span className={`status-badge ml-2 ${getTaskStatusColor(task.status)}`}>
                            {task.status.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      {canEdit && (
                        <td className="px-3 py-3">
                          <div className="flex space-x-2">
                            <select
                              className="text-xs border rounded px-2 py-1"
                              value={task.status}
                              onChange={(e) => updateTaskStatus(task.id, e.target.value as Task['status'])}
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => removeTask(task.id)}
                              className="text-red-600 hover:text-red-800 text-xs"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={canEdit ? 5 : 4} className="px-4 py-8 text-center text-gray-500">
                      No tasks assigned
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Task Summary */}
        <div className="table-form">
          <div className="px-4 py-3 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Task Summary</h3>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-yellow-50 p-4 rounded-xl">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-yellow-500 mr-2" />
                  <div>
                    <div className="text-2xl font-bold text-yellow-600">
                      {formData.tasks.filter(t => t.status === 'pending').length}
                    </div>
                    <div className="text-sm text-yellow-600">Pending Tasks</div>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 p-4 rounded-xl">
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-blue-500 mr-2" />
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {formData.tasks.filter(t => t.status === 'in_progress').length}
                    </div>
                    <div className="text-sm text-blue-600">In Progress</div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 p-4 rounded-xl">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {formData.tasks.filter(t => t.status === 'completed').length}
                    </div>
                    <div className="text-sm text-green-600">Completed Tasks</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/spoc')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
            >
              {loading ? 'Saving...' : isEditing ? 'Update Assignment' : 'Create Assignment'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default SPOCForm;
