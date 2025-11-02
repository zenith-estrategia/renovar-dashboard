'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    SwaggerUIBundle: any;
    SwaggerUIStandalonePreset: any;
  }
}

export default function DocsPage() {
  useEffect(() => {
    const baseUrl =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const openApiUrl = `${baseUrl}/api/openapi.json`;

    // Carregar CSS do Swagger UI
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css';
    document.head.appendChild(link);

    // Carregar scripts do Swagger UI
    const script1 = document.createElement('script');
    script1.src = 'https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js';
    script1.async = true;

    const script2 = document.createElement('script');
    script2.src =
      'https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js';
    script2.async = true;

    script2.onload = () => {
      if (window.SwaggerUIBundle && window.SwaggerUIStandalonePreset) {
        const ui = window.SwaggerUIBundle({
          url: openApiUrl,
          dom_id: '#swagger-ui',
          deepLinking: true,
          presets: [
            window.SwaggerUIBundle.presets.apis,
            window.SwaggerUIStandalonePreset,
          ],
          plugins: [window.SwaggerUIBundle.plugins.DownloadUrl],
          layout: 'StandaloneLayout',
          defaultModelsExpandDepth: 1,
          defaultModelExpandDepth: 1,
          docExpansion: 'list',
          filter: true,
          showExtensions: true,
          showCommonExtensions: true,
          tryItOutEnabled: true,
          requestInterceptor: (request: any) => {
            const token = localStorage.getItem('swagger-auth-token');
            if (token && request.url.startsWith(baseUrl)) {
              request.headers['Authorization'] = 'Bearer ' + token;
            }
            return request;
          },
          onComplete: () => {
            const authInput = document.createElement('div');
            authInput.innerHTML = `
              <div style="padding: 20px; background: #fafafa; border-bottom: 1px solid #ddd;">
                <label style="display: block; margin-bottom: 8px; font-weight: bold;">
                  Token de Autenticação (Bearer Token):
                </label>
                <input 
                  type="text" 
                  id="auth-token-input" 
                  placeholder="Cole seu token JWT aqui"
                  style="width: 100%; max-width: 600px; padding: 8px; border: 1px solid #ddd; border-radius: 4px;"
                />
                <button 
                  id="save-token-btn"
                  style="margin-left: 10px; padding: 8px 16px; background: #4CAF50; color: white; border: none; border-radius: 4px; cursor: pointer;"
                >
                  Salvar Token
                </button>
                <p style="margin-top: 8px; font-size: 12px; color: #666;">
                  Para obter um token, faça login na aplicação e obtenha o token da sessão do Supabase.
                </p>
              </div>
            `;
            const swaggerUi = document.querySelector('#swagger-ui');
            if (swaggerUi && swaggerUi.parentNode) {
              swaggerUi.parentNode.insertBefore(authInput, swaggerUi);

              // Adicionar evento ao botão
              const saveBtn = document.getElementById('save-token-btn');
              const tokenInput = document.getElementById(
                'auth-token-input'
              ) as HTMLInputElement;
              if (saveBtn && tokenInput) {
                saveBtn.addEventListener('click', () => {
                  localStorage.setItem('swagger-auth-token', tokenInput.value);
                  alert('Token salvo! As requisições usarão este token.');
                });

                // Carregar token salvo se existir
                const savedToken = localStorage.getItem('swagger-auth-token');
                if (savedToken) {
                  tokenInput.value = savedToken;
                }
              }
            }
          },
        });
      }
    };

    document.body.appendChild(script1);
    document.body.appendChild(script2);

    return () => {
      // Cleanup
      link.remove();
      script1.remove();
      script2.remove();
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        body {
          margin: 0;
          padding: 0;
        }
        .swagger-ui .topbar {
          display: none;
        }
        .swagger-ui .info {
          margin: 20px 0;
        }
        #swagger-ui {
          min-height: 100vh;
        }
      `}</style>
      <div id="swagger-ui" />
    </>
  );
}

