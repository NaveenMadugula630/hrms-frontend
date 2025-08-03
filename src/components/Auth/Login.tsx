import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LoginRequest } from '../../types';

const Login: React.FC = () => {
  const [credentials, setCredentials] = useState<LoginRequest>({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(credentials);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center mb-4">
            <img src="/tekgence-logo.png" alt="Tekgence" className="h-12 w-auto" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            HRMS System
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        
        <div className="table-form">
          <form onSubmit={handleSubmit}>
            <table>
              <tbody>
                <tr>
                  <td>Username:</td>
                  <td>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      className="form-input"
                      placeholder="Enter your username"
                      value={credentials.username}
                      onChange={handleChange}
                    />
                  </td>
                </tr>
                <tr>
                  <td>Password:</td>
                  <td>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      className="form-input"
                      placeholder="Enter your password"
                      value={credentials.password}
                      onChange={handleChange}
                    />
                  </td>
                </tr>
                {error && (
                  <tr>
                    <td></td>
                    <td>
                      <div className="text-red-600 text-sm">{error}</div>
                    </td>
                  </tr>
                )}
                <tr>
                  <td></td>
                  <td>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary w-full"
                    >
                      {loading ? 'Signing in...' : 'Sign in'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
        </div>
        
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Demo credentials: admin/admin, hr/hr, ceo/ceo
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
