import { fireEvent, render, screen } from '@testing-library/react';
import Pagination from './Pagination';

describe('Pagination', () => {
  test('shows the current result range and requests adjacent pages', () => {
    const onPageChange = jest.fn();
    render(
      <Pagination
        pagination={{ current_page: 2, last_page: 5, per_page: 15, total: 70 }}
        onPageChange={onPageChange}
        itemLabel="users"
      />,
    );

    expect(
      screen.getByText((_, element) => element.textContent.trim() === 'Showing 16–30 of 70 users'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  test('condenses large page ranges', () => {
    const onPageChange = jest.fn();
    render(
      <Pagination
        pagination={{ current_page: 6, last_page: 12, per_page: 15, total: 180 }}
        onPageChange={onPageChange}
      />,
    );

    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 12' })).toBeInTheDocument();
    expect(screen.getAllByText('…')).toHaveLength(2);
  });

  test('disables navigation at the first and last pages', () => {
    const pagination = { current_page: 1, last_page: 3, per_page: 15, total: 40 };
    const { rerender } = render(
      <Pagination pagination={pagination} onPageChange={jest.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();

    rerender(
      <Pagination
        pagination={{ ...pagination, current_page: 3 }}
        onPageChange={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });
});
