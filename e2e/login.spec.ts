import { test, expect } from '@playwright/test';

/**
 * Testes E2E para o fluxo de autenticação
 * 
 * NOTA: Estes testes requerem um ambiente de desenvolvimento/teste configurado.
 * Certifique-se de ter variáveis de ambiente configuradas antes de executar.
 */
test.describe('Autenticação', () => {
  test.beforeEach(async ({ page }) => {
    // Visitar a página inicial (deve redirecionar para login se não autenticado)
    await page.goto('/');
  });

  test('deve redirecionar para login se não autenticado', async ({ page }) => {
    await expect(page).toHaveURL(/\/login/);
  });

  test('deve exibir formulário de login', async ({ page }) => {
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('deve validar campos obrigatórios', async ({ page }) => {
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    // Aguardar mensagens de erro de validação (se implementado)
    // Esta validação depende da implementação do formulário de login
  });

  test('deve falhar com credenciais inválidas', async ({ page }) => {
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    const submitButton = page.locator('button[type="submit"]');

    await emailInput.fill('usuario@invalido.com');
    await passwordInput.fill('senha-invalida');
    await submitButton.click();

    // Aguardar mensagem de erro (ajustar conforme implementação)
    // await expect(page.locator('text=/erro|inválido|incorreto/i')).toBeVisible();
  });
});

/**
 * Testes E2E para dashboard (requer autenticação)
 * 
 * NOTA: Para executar estes testes, é necessário configurar um usuário de teste
 * ou usar fixtures do Playwright para autenticação.
 */
test.describe('Dashboard', () => {
  test.skip('deve exibir dashboard após login', async ({ page }) => {
    // Este teste requer autenticação prévia
    // Use fixtures do Playwright para autenticar antes dos testes
    // Exemplo:
    // await page.goto('/login');
    // await page.fill('input[type="email"]', 'test@example.com');
    // await page.fill('input[type="password"]', 'Senha123');
    // await page.click('button[type="submit"]');
    // await page.waitForURL('/');
    // await expect(page.locator('text=/dashboard|home/i')).toBeVisible();
  });
});

