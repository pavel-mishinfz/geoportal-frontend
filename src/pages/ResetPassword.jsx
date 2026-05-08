import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { resetPassword } from "../api/auth";
import "../css/Login.css";

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token');

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");


  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      let error_txt = 'Пароли должны совпадать';
      setError(error_txt);
      return;
    }

    try {
      await resetPassword(token, password);
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Ошибка при сбросе пароля:', error);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Изменение пароля</h1>

        <form className="login-form">
          <>
            <div className="form-group">
              <label htmlFor="email">Новый пароль</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Подтверждение пароля</label>
              <input
                id="passwordConfirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {error && (
                <p style={{ color: 'red' }}>{error}</p>
              )}
            </div>
          </>

          <button type="submit" className="login-button" onClick={handleResetPassword}>
            Изменить пароль
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;