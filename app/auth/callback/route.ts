

import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const requestedNext = request.nextUrl.searchParams.get('next');
  const nextPath =
    requestedNext && requestedNext.startsWith('/') && !requestedNext.startsWith('//')
      ? requestedNext
      : '/';

  const type = request.nextUrl.searchParams.get('type');
  const isRecovery = type === 'recovery';

  const destination = request.nextUrl.clone();
  destination.pathname = isRecovery ? '/reset-password' : nextPath;
  destination.search = '';

  if (!url || !key) {
    return NextResponse.redirect(
      new URL('/?auth_error=configuration', request.url)
    );
  }

  const response = NextResponse.redirect(destination);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const code = request.nextUrl.searchParams.get('code');
  const tokenHash = request.nextUrl.searchParams.get('token_hash');

  let error = null;

  if (code) {
    const result = await supabase.auth.exchangeCodeForSession(code);
    error = result.error;
  } else if (tokenHash && (type === 'invite' || type === 'recovery')) {
    const result = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    error = result.error;
  } else {
    error = new Error('Missing authentication token');
  }

  if (error) {
    return NextResponse.redirect(
      new URL('/?auth_error=link', request.url)
    );
  }

  return response;
}
