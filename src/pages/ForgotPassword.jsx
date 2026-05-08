import React, { useState } from "react";
import { forgotPassword } from "../api/auth";
import "../css/Login.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [textBtn, setTextBtn] = useState('Отправить письмо');
  const [modify, setModify] = useState('');

  const handleRequestResetTokenPassword = async (e) => {
    e.preventDefault();
    try {
      await forgotPassword(email);
      setTextBtn('Сообщение успешно отправлено!');
      setModify('sended-btn');
      setTimeout(() => {
        setTextBtn('Отправить письмо');
        setModify('');
      }, 3000);
    } catch (error) {
      console.error('Ошибка при запросе сброса пароля:', error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Сброс пароля</h1>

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

          <button type="submit" className={`login-button ${modify}`} onClick={handleRequestResetTokenPassword}>
            {textBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;