import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";
import "../css/Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const data = await login(email, password);
      const token = data.access_token;
      const decodedToken = JSON.parse(atob(token.split('.')[1]));

      sessionStorage.setItem('authToken', token);
      sessionStorage.setItem('userId', decodedToken.sub);
      sessionStorage.setItem('groupId', decodedToken.group_id);
      
      window.location.replace('/')
      // navigate('/', { replace: true });
    } catch (error) {
      const errorData = error.response?.data;
      const errorDetails = {};
      if (errorData?.detail === 'LOGIN_BAD_CREDENTIALS') {
        errorDetails['email'] = 'Неверный логин или пароль';
        errorDetails['password'] = 'Неверный логин или пароль';
      } else if (errorData?.detail === 'LOGIN_USER_NOT_VERIFIED') {
        errorDetails['verify'] = 'Необходимо подтвердить учетную запись';
      }
      setErrors(errorDetails);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Вход</h1>

        <form className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Введите email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            
            <div className="forgot-password">
              <Link to="/forgot-password">Забыли пароль?</Link>
            </div>
          </div>

          {errors && errors['password'] && (
              <div className="form-group">
                <p style={{color: 'red'}}>{errors['password']}</p>
              </div>
          )}

          {errors && errors['verify'] && (
              <div className="form-group">
                <p style={{color: 'red'}}>{errors['verify']}</p>
              </div>
          )}

          <button type="submit" className="login-button" onClick={handleLogin}>
            Войти
          </button>
        </form>

        <p className="signup-text">
          Еще не имеете аккаунта?{" "}
          <Link to="/register">Зарегистрируйтесь!</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;