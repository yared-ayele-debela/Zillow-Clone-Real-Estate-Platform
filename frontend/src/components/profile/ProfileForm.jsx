import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import useAuthStore from '../../store/authStore';
import { authService } from '../../services/authService';

/**
 * Reusable profile + change-password form (no layout).
 * Used inside Agent dashboard, Admin dashboard, or standalone Profile page.
 */
const ProfileForm = () => {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfileForm,
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      company_name: user?.company_name || '',
      license_number: user?.license_number || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    watch,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm();

  const password = watch('password');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
    },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setIsLoading(true);
        setError('');
        try {
          const formData = new FormData();
          formData.append('avatar', acceptedFiles[0]);
          const data = await authService.updateProfile(formData);
          updateUser(data.user);
          setSuccess('Avatar updated successfully');
        } catch (err) {
          setError(err.response?.data?.message || 'Failed to update avatar');
        } finally {
          setIsLoading(false);
        }
      }
    },
  });

  const onProfileSubmit = async (data) => {
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      const result = await authService.updateProfile(data);
      const u = result.user;
      updateUser(u);
      resetProfileForm({
        name: u?.name ?? '',
        email: u?.email ?? '',
        phone: u?.phone ?? '',
        bio: u?.bio ?? '',
        company_name: u?.company_name ?? '',
        license_number: u?.license_number ?? '',
      });
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      await authService.changePassword(data);
      setSuccess('Password changed successfully');
      resetPasswordForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h1 className="text-2xl font-bold text-text mb-6">Profile Settings</h1>

        <div className="border-b border-border mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`${
                activeTab === 'profile'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:text-text hover:border-border'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('password')}
              className={`${
                activeTab === 'password'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:text-text hover:border-border'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Change Password
            </button>
          </nav>
        </div>

        {error && (
          <div className="mb-4 bg-danger-soft border border-danger text-danger px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-success-soft border border-success text-success px-4 py-3 rounded">
            {success}
          </div>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleSubmitProfile(onProfileSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text mb-2">Avatar</label>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer ${
                  isDragActive
                    ? 'border-primary bg-primary-soft'
                    : 'border-border hover:border-border'
                }`}
              >
                <input {...getInputProps()} />
                {user?.avatar ? (
                  <img
                    src={`${process.env.REACT_APP_API_URL?.replace('/api', '')}/storage/${user.avatar}`}
                    alt="Avatar"
                    className="mx-auto h-24 w-24 rounded-full object-cover"
                  />
                ) : (
                  <div className="mx-auto h-24 w-24 rounded-full bg-surface-2 flex items-center justify-center">
                    <span className="text-text-muted text-4xl">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                )}
                <p className="mt-2 text-sm text-text-muted">
                  {isDragActive ? 'Drop the image here' : 'Drag & drop an image here, or click to select'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-text">Full Name</label>
                <input
                  {...registerProfile('name', { required: 'Name is required' })}
                  type="text"
                  className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
                {profileErrors.name && (
                  <p className="mt-1 text-sm text-danger">{profileErrors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-text">Email</label>
                <input
                  {...registerProfile('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  type="email"
                  className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
                {profileErrors.email && (
                  <p className="mt-1 text-sm text-danger">{profileErrors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-text">Phone</label>
                <input
                  {...registerProfile('phone')}
                  type="tel"
                  className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              {user?.role === 'agent' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-text">Company Name</label>
                    <input
                      {...registerProfile('company_name')}
                      type="text"
                      className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text">License Number</label>
                    <input
                      {...registerProfile('license_number')}
                      type="text"
                      className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text">Bio</label>
              <textarea
                {...registerProfile('bio')}
                rows={4}
                className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-on-primary bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {isLoading ? 'Updating...' : 'Update Profile'}
              </button>
            </div>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text">Current Password</label>
              <input
                {...registerPassword('current_password', {
                  required: 'Current password is required',
                })}
                type="password"
                className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              />
              {passwordErrors.current_password && (
                <p className="mt-1 text-sm text-danger">
                  {passwordErrors.current_password.message}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text">New Password</label>
              <input
                {...registerPassword('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters',
                  },
                })}
                type="password"
                className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              />
              {passwordErrors.password && (
                <p className="mt-1 text-sm text-danger">{passwordErrors.password.message}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-text">Confirm New Password</label>
              <input
                {...registerPassword('password_confirmation', {
                  required: 'Please confirm your password',
                  validate: (value) => value === password || 'Passwords do not match',
                })}
                type="password"
                className="mt-1 block w-full border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              />
              {passwordErrors.password_confirmation && (
                <p className="mt-1 text-sm text-danger">
                  {passwordErrors.password_confirmation.message}
                </p>
              )}
            </div>
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-on-primary bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {isLoading ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfileForm;
