import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from './route';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/permissions';

// Mocks
vi.mock('@/lib/supabase/admin');
vi.mock('@/lib/auth/permissions');
vi.mock('@/lib/logger', () => ({
  logError: vi.fn(),
}));

describe('POST /api/admin/create-user', () => {
  const mockAdminClient = {
    auth: {
      admin: {
        listUsers: vi.fn(),
        createUser: vi.fn(),
      },
    },
  };

  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    role: 'admin',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createAdminClient).mockReturnValue(mockAdminClient as any);
  });

  it('deve negar acesso se o usuário não é admin', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(null);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'novo@exemplo.com',
        password: 'Senha123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(403);
    expect(data.error).toContain('Acesso negado');
    expect(mockAdminClient.auth.admin.createUser).not.toHaveBeenCalled();
  });

  it('deve validar dados com schema Zod', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(mockUser as any);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'email-invalido',
        password: '123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Dados inválidos');
    expect(data.details).toBeInstanceOf(Array);
  });

  it('deve verificar se email já existe antes de criar', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(mockUser as any);
    vi.mocked(mockAdminClient.auth.admin.listUsers).mockResolvedValue({
      data: {
        users: [{ email: 'existente@exemplo.com' }],
      },
      error: null,
    } as any);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'existente@exemplo.com',
        password: 'Senha123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.error).toContain('já está cadastrado');
    expect(mockAdminClient.auth.admin.createUser).not.toHaveBeenCalled();
  });

  it('deve criar usuário com sucesso', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(mockUser as any);
    vi.mocked(mockAdminClient.auth.admin.listUsers).mockResolvedValue({
      data: { users: [] },
      error: null,
    } as any);
    vi.mocked(mockAdminClient.auth.admin.createUser).mockResolvedValue({
      data: {
        user: {
          id: 'new-user-123',
          email: 'novo@exemplo.com',
        },
      },
      error: null,
    } as any);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'novo@exemplo.com',
        password: 'Senha123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.user.email).toBe('novo@exemplo.com');
    expect(mockAdminClient.auth.admin.createUser).toHaveBeenCalledWith({
      email: 'novo@exemplo.com',
      password: 'Senha123',
      email_confirm: true,
    });
  });

  it('deve tratar erro ao criar usuário', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(mockUser as any);
    vi.mocked(mockAdminClient.auth.admin.listUsers).mockResolvedValue({
      data: { users: [] },
      error: null,
    } as any);
    vi.mocked(mockAdminClient.auth.admin.createUser).mockResolvedValue({
      data: null,
      error: { message: 'Erro ao criar usuário' } as any,
    } as any);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'novo@exemplo.com',
        password: 'Senha123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Erro ao criar usuário');
  });

  it('deve tratar erro de email duplicado do Supabase', async () => {
    vi.mocked(requireAdmin).mockResolvedValue(mockUser as any);
    vi.mocked(mockAdminClient.auth.admin.listUsers).mockResolvedValue({
      data: { users: [] },
      error: null,
    } as any);
    vi.mocked(mockAdminClient.auth.admin.createUser).mockResolvedValue({
      data: null,
      error: { message: 'User already registered' } as any,
    } as any);

    const request = new Request('http://localhost/api/admin/create-user', {
      method: 'POST',
      body: JSON.stringify({
        email: 'novo@exemplo.com',
        password: 'Senha123',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.error).toContain('já está cadastrado');
  });
});

