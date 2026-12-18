import { it, vi, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import { AuthProvider } from '../src/context/AuthContext';
import { api } from '../src/api';
import ExpenseForm from '../src/components/ExpenseForm';
import Expenses from '../src/pages/Expenses';
vi.mock('../src/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }));
function open(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}
it('redirects anonymous visitors', () => {
  open('/expenses');
  expect(screen.getByRole('heading')).toHaveTextContent('Welcome back');
});
it('validates login and submits credentials', async () => {
  open('/login');
  const submit = screen.getByRole('button');
  fireEvent.click(submit);
  expect(screen.getByRole('alert')).toHaveTextContent('valid email');
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'a@example.com' },
  });
  fireEvent.click(submit);
  expect(screen.getByRole('alert')).toHaveTextContent('8 characters');
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: '12345678' },
  });
  api.post.mockRejectedValueOnce(new Error('Invalid credentials'));
  fireEvent.click(submit);
  expect(await screen.findByText('Invalid credentials')).toBeVisible();
  expect(api.post).toHaveBeenCalledWith('/auth/login', {
    email: 'a@example.com',
    password: '12345678',
  });
});
it('checks title and money before saving', () => {
  render(<ExpenseForm />);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('alert')).toHaveTextContent('title');
  fireEvent.change(screen.getByLabelText('Title'), {
    target: { value: 'Tea' },
  });
  fireEvent.change(screen.getByLabelText(/Amount/), {
    target: { value: '-1' },
  });
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('alert')).toHaveTextContent('positive');
});
it('renders transactions and pagination', async () => {
  api.get.mockResolvedValueOnce({
    items: [
      {
        _id: '1',
        title: 'Breakfast',
        amount: 12,
        category: 'Food',
        date: '2026-01-01',
      },
    ],
    total: 1,
    pages: 1,
  });
  render(<Expenses />);
  expect(await screen.findByText('Breakfast')).toBeVisible();
  expect(screen.getByText('$12.00')).toBeVisible();
  expect(screen.getByText('Next')).toBeDisabled();
});
it('saves numeric amounts and notes', async () => {
  const saved = vi.fn();
  api.post.mockResolvedValueOnce({});
  render(<ExpenseForm saved={saved} />);
  fireEvent.change(screen.getByLabelText('Title'), {
    target: { value: 'Lunch' },
  });
  fireEvent.change(screen.getByLabelText(/Amount/), {
    target: { value: '12.30' },
  });
  fireEvent.change(screen.getByLabelText('Note (optional)'), {
    target: { value: 'Team meal' },
  });
  fireEvent.click(screen.getByRole('button'));
  await vi.waitFor(() => expect(saved).toHaveBeenCalledOnce());
  expect(api.post).toHaveBeenCalledWith(
    '/expenses',
    expect.objectContaining({
      title: 'Lunch',
      note: 'Team meal',
      amount: 12.3,
    }),
  );
});
it('recovers from a failed list request and shows the empty state', async () => {
  api.get
    .mockRejectedValueOnce(new Error('Connection interrupted'))
    .mockResolvedValueOnce({ items: [] });
  render(<Expenses />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Connection interrupted',
  );
  fireEvent.click(screen.getByText('Retry'));
  expect(await screen.findByText(/No expenses found/)).toBeVisible();
});
