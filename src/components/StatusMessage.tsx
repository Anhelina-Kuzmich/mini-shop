import React from "react";
import "./StatusMessage.scss";

interface StatusMessageProps {
  variant: "loading" | "empty" | "error";
  message: string;
  onRetry?: () => void;
}

export const StatusMessage: React.FC<StatusMessageProps> = ({
  variant,
  message,
  onRetry,
}) => {
  return (
    <div
      className={`status-message status-message--${variant}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <p className="status-message__text">{message}</p>
      {variant === "error" && onRetry && (
        <button
          type="button"
          className="status-message__retry-btn"
          onClick={onRetry}
        >
          Спробувати ще
        </button>
      )}
    </div>
  );
};
