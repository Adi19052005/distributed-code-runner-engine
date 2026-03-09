import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, Lock, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface ValidationRules {
  minLength: boolean;
  hasUppercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordValidation, setPasswordValidation] = useState<ValidationRules>({
    minLength: false,
    hasUppercase: false,
    hasNumber: false,
    hasSpecial: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  const validatePassword = (pass: string) => {
    const validation = {
      minLength: pass.length >= 8,
      hasUppercase: /[A-Z]/.test(pass),
      hasNumber: /[0-9]/.test(pass),
      hasSpecial: /[!@#$%^&*]/.test(pass),
    };
    setPasswordValidation(validation);
    return Object.values(validation).every(v => v);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // Validation
    if (!username) newErrors.username = 'Username is required';
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    if (password && confirmPassword && password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    if (password && !validatePassword(password)) {
      newErrors.password = 'Password does not meet requirements';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsLoading(true);
      setErrors({});
      await register(username, email, password);
      toast.success('Registration successful!');
      navigate('/editor');
    } catch (err: any) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      setErrors({ submit: message });
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 flex items-center justify-center px-4 py-8">
      <Card variant="glass" className="w-full max-w-md">
        <div className="mb-8">
          <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-6">
            ⚡ CodeRunner
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Create your account</h1>
          <p className="text-slate-400">Join the distributed code revolution</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {errors.submit && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
              {errors.submit}
            </div>
          )}

          <Input
            type="text"
            label="Username"
            placeholder="johndoe"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            icon={<User size={18} />}
            error={errors.username}
            disabled={isLoading}
          />

          <Input
            type="email"
            label="Email address"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail size={18} />}
            error={errors.email}
            disabled={isLoading}
          />

          <div>
            <Input
              type="password"
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                validatePassword(e.target.value);
              }}
              icon={<Lock size={18} />}
              error={errors.password}
              disabled={isLoading}
            />
            {password && (
              <div className="mt-3 space-y-2">
                <div className="text-xs text-slate-400">Password requirements:</div>
                <div className="flex items-center gap-2 text-xs">
                  {passwordValidation.minLength ? (
                    <Check size={14} className="text-green-400" />
                  ) : (
                    <X size={14} className="text-slate-500" />
                  )}
                  <span className={passwordValidation.minLength ? 'text-green-400' : 'text-slate-500'}>
                    At least 8 characters
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {passwordValidation.hasUppercase ? (
                    <Check size={14} className="text-green-400" />
                  ) : (
                    <X size={14} className="text-slate-500" />
                  )}
                  <span className={passwordValidation.hasUppercase ? 'text-green-400' : 'text-slate-500'}>
                    One uppercase letter
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {passwordValidation.hasNumber ? (
                    <Check size={14} className="text-green-400" />
                  ) : (
                    <X size={14} className="text-slate-500" />
                  )}
                  <span className={passwordValidation.hasNumber ? 'text-green-400' : 'text-slate-500'}>
                    One number
                  </span>
                </div>
              </div>
            )}
          </div>

          <Input
            type="password"
            label="Confirm password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            icon={<Lock size={18} />}
            error={errors.confirmPassword}
            disabled={isLoading}
          />

          <Button
            type="submit"
            fullWidth
            isLoading={isLoading}
            size="lg"
            className="mt-6"
          >
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <p className="text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}

export default Register;
