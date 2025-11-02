/**
 * Classes de erro customizadas para tratamento estruturado de erros
 * 
 * Cada classe de erro fornece contexto específico sobre o que aconteceu,
 * facilitando debugging e tratamento adequado na UI
 */

/**
 * Erro base para todas as operações de storage
 */
export class StorageError extends Error {
  constructor(
    message: string,
    public readonly operation: string,
    public readonly originalError?: unknown,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = "StorageError";
    // Mantém o stack trace correto
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, StorageError);
    }
  }
}

/**
 * Erro específico para operações de leitura (GET, SEARCH)
 */
export class StorageReadError extends StorageError {
  constructor(
    message: string,
    operation: string,
    originalError?: unknown,
    context?: Record<string, unknown>
  ) {
    super(message, operation, originalError, context);
    this.name = "StorageReadError";
  }
}

/**
 * Erro específico para operações de escrita (CREATE, UPDATE)
 */
export class StorageWriteError extends StorageError {
  constructor(
    message: string,
    operation: string,
    originalError?: unknown,
    context?: Record<string, unknown>
  ) {
    super(message, operation, originalError, context);
    this.name = "StorageWriteError";
  }
}

/**
 * Erro específico para operações de deleção
 */
export class StorageDeleteError extends StorageError {
  constructor(
    message: string,
    operation: string,
    originalError?: unknown,
    context?: Record<string, unknown>
  ) {
    super(message, operation, originalError, context);
    this.name = "StorageDeleteError";
  }
}

/**
 * Erro para validação de dados
 */
export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly value?: unknown
  ) {
    super(message);
    this.name = "ValidationError";
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ValidationError);
    }
  }
}

/**
 * Helper para criar mensagens de erro amigáveis para o usuário
 */
export function getUserFriendlyErrorMessage(error: unknown): string {
  if (error instanceof StorageError) {
    // Mensagens específicas baseadas na operação
    switch (error.operation) {
      case "getClientes":
      case "searchClientes":
        return "Não foi possível carregar os clientes. Por favor, tente novamente.";
      case "addCliente":
        return "Não foi possível adicionar o cliente. Verifique os dados e tente novamente.";
      case "deleteCliente":
        return "Não foi possível remover o cliente. Tente novamente.";
      case "getServicos":
        return "Não foi possível carregar os serviços. Por favor, tente novamente.";
      case "addServico":
        return "Não foi possível adicionar o serviço. Verifique os dados e tente novamente.";
      case "updateServico":
        return "Não foi possível atualizar o serviço. Tente novamente.";
      case "deleteServico":
        return "Não foi possível remover o serviço. Tente novamente.";
      case "getCostureiras":
        return "Não foi possível carregar as costureiras. Por favor, tente novamente.";
      case "addCostureira":
        return "Não foi possível adicionar a costureira. Verifique os dados e tente novamente.";
      case "updateCostureira":
        return "Não foi possível atualizar a costureira. Tente novamente.";
      case "deleteCostureira":
        return "Não foi possível remover a costureira. Tente novamente.";
      default:
        return "Ocorreu um erro inesperado. Por favor, tente novamente.";
    }
  }

  if (error instanceof ValidationError) {
    return error.message;
  }

  if (error instanceof Error) {
    // Mensagens genéricas para outros erros
    if (error.message.includes("network") || error.message.includes("fetch")) {
      return "Problema de conexão. Verifique sua internet e tente novamente.";
    }
    return error.message;
  }

  return "Ocorreu um erro inesperado. Por favor, tente novamente.";
}

