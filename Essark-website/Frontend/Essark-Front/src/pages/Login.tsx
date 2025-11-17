import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import styles from '../styles/Login.module.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setError('');
  setIsLoading(true);

  try {
    console.log('🔐 Attempting login...');
    
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    console.log('📡 Login response status:', response.status);

    if (!response.ok) {
      let errorMessage = 'Invalid email or password';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch (e) {
        console.warn('Could not parse error response:', e);
      }
      throw new Error(errorMessage);
    }
    
    const data = await response.json();
    console.log('✅ Login successful, user:', data.user);

    // Log the activity
    try {
      await fetch('http://localhost:5000/api/activities/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: `${data.user.name || data.user.fullname} logged in`,
          userId: data.user.id || data.user.usercode,
        }),
      });
    } catch (logError) {
      console.warn('Activity logging failed:', logError);
    }

    console.log('🔄 Calling refreshUser...');
    await refreshUser();
    console.log('✅ refreshUser completed');
    
    console.log('🚀 Navigating to /mainApp');
    navigate('/mainApp');
  } catch (err) {
    console.error('❌ Login error:', err);
    setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginCard}>
        <div className={styles.loginLogo}>ESSARK</div>
        <div className={styles.loginSubtitle}>Educational Seats Marketplace</div>
        
        <form onSubmit={handleLogin}>
          {error && <div className={styles.errorMessage}>{error}</div>}
          
          <div className={styles.formGroup}>
            <label htmlFor="loginEmail">Email Address</label>
            <input 
              type="email" 
              id="loginEmail" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required 
            />
          </div>
          
          <div className={styles.formGroup}>
            <label htmlFor="loginPassword">Password</label>
            <input 
              type="password" 
              id="loginPassword"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required 
            />
          </div>
          
          <button 
            type="submit" 
            className={styles.loginBtn}
            disabled={isLoading}
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className={styles.redirectText}>
          Don't have an account?{' '}
          <button
            type="button"
            className={styles.signupRedirectBtn}
            onClick={() => navigate('/signup')}
            disabled={isLoading}
          >
            Create Account
          </button>
        </p>

        <div className={styles.demoUsers}>
          <h4>Demo Credentials:</h4>
          <div className={styles.userList}>
            <div>
              <strong>Regular Users:</strong><br />
              adham@essark.com<br />
              ahmed@essark.com<br />
              sarky@essark.com
            </div>
            <div>
              <strong>Admin:</strong><br />
              marwan@essark.com<br /><br />
              Password: seif2134
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;