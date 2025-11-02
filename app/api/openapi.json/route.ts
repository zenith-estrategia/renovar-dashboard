import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Endpoint que retorna a especificação OpenAPI em JSON
 * Acesse: GET /api/openapi.json
 */
export async function GET() {
  try {
    const filePath = join(process.cwd(), 'lib', 'openapi.json');
    const fileContents = readFileSync(filePath, 'utf8');
    const openApiSpec = JSON.parse(fileContents);

    return NextResponse.json(openApiSpec, {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao carregar especificação OpenAPI' },
      { status: 500 }
    );
  }
}

