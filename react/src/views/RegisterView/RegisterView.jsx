import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthService from '../../services/AuthService';
import Notification from '../../components/Notification/Notification';

import styles from './RegisterView.module.css';

export default function RegisterView() {
  const navigate = useNavigate();

  const [notification, setNotification] = useState(null);

  // Setup state for the registration data
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  //store password validation status
  const [passwordRules, setPasswordRules] = useState({
    length: false,
    uppercase: false,
    number: false,
    specialCharacter: false,
  });

  //function to validate password meets requirements
  function validatePassword(pw) {
    const rules = {
      length: pw.length >= 8,
      uppercase: /[A-Z]/.test(pw),
      number: /[0-9]/.test(pw),
      specialCharacter: /[!@#$%^&*]/.test(pw),
    };
    return {
      isValid: Object.values(rules).every(Boolean),
      rules,
    };
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validation = validatePassword(password);

    if (!validation.isValid) {
      setNotification({ type: 'error', message: 'Password does not meet requirements.' });
      return;
    }

    // Validate the form data
    if (password !== confirmPassword) {
      // Passwords don't match, so display error notification
      setNotification({ type: 'error', message: 'Passwords do not match.' });
    } else {
      // If no errors, send data to server
      AuthService.register({
        username,
        password,
        confirmPassword,
        role: 'user',
      })
        .then(() => {
          setNotification({ type: 'success', message: 'Registration successful! Redirecting you to login page...' });
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        })
        .catch((error) => {
          // Check for a response message, but display a default if that doesn't exist
          const message = error.response?.data?.message || 'Registration failed.';
          setNotification({ type: 'error', message: message });
        });
    }
  }

  return (
    <div>
    <div className="heroWrapper">
    <div className="heroPanel">
    <div className="pageTitleWrapper"></div>
    <div id="view-register">
      <h2 className={styles.title}>Register</h2>

      <Notification notification={notification} clearNotification={() => setNotification(null)} />

      <form onSubmit={handleSubmit}>
        <div className="form-control">
          <label htmlFor="username">Username:</label>
          <input
            type="text"
            id="username"
            value={username}
            size="50"
            required
            autoFocus
            autoComplete="username"
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>

        <div className="form-control">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            size="50"
            required
            onChange={(event) => {
              const pw = event.target.value;
              setPassword(pw);
              const { rules } = validatePassword(pw);
              setPasswordRules(rules);
            }}
          />
        </div>

        {/*List of password rules*/}
        {passwordRules && (
          <ul style={{ marginTop: '-10px', marginBottom: '10px' }}>

            <li className={passwordRules.length ? styles.ruleValid : styles.ruleInvalid}>
              Must be at least 8 characters</li>
            <li className={passwordRules.uppercase ? styles.ruleValid : styles.ruleInvalid}>
              Must include an uppercase leter</li>
            <li className={passwordRules.number ? styles.ruleValid : styles.ruleInvalid}>
              Must include a number</li>
            <li className={passwordRules.specialCharacter ? styles.ruleValid : styles.ruleInvalid}>
              Must include a special character (!@#$%^&*)</li>
          </ul>
        )}

        <div className="form-control">
          <label htmlFor="confirmPassword">Confirm Password:</label>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            size="50"
            required
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>

        <button type="submit" className={styles.button}>
          Register
        </button>
        <Link to="/login">Have an account? Log in</Link>
      </form>
    </div>
    </div>
    </div>
    </div>
  );
}
