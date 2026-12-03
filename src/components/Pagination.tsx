import React from "react";
import "./Pagination.scss";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  totalItems,
  isLoading,
  onPageChange,
}) => {
  if (totalItems === 0) return null;

  return (
    <nav className="pagination" aria-label="Навігація по сторінках">
      <button
        type="button"
        className="pagination__btn"
        disabled={page <= 1 || isLoading}
        onClick={() => onPageChange(page - 1)}
      >
        ← Попередня
      </button>

      <span className="pagination__info">
        Сторінка <strong>{page}</strong> з <strong>{totalPages}</strong>{" "}
        (усього: {totalItems})
      </span>

      <button
        type="button"
        className="pagination__btn"
        disabled={page >= totalPages || isLoading}
        onClick={() => onPageChange(page + 1)}
      >
        Наступна →
      </button>
    </nav>
  );
};
