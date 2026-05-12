import ky, { HTTPError, type KyInstance } from 'ky';

import { getBaseURL } from './getBaseURL';

const FORBIDDEN_REDIRECT_EXCLUDE_ENDPOINTS = [
  '/auth/sign-in',
  '/auth/sign-up',
  '/auth/refresh',
  '/auth/sign-out',
];

const shouldSkip403Redirect = (request: Request): boolean => {
  try {
    const { pathname } = new URL(request.url);
    return FORBIDDEN_REDIRECT_EXCLUDE_ENDPOINTS.some(endpoint => pathname.includes(endpoint));
  } catch {
    return false;
  }
};

// 동시에 여러 요청이 401을 받아도 refresh는 한 번만 실행
let refreshTokenPromise: Promise<void> | null = null;

const refreshAccessToken = async (): Promise<void> => {
  if (!refreshTokenPromise) {
    refreshTokenPromise = ky
      .post(`${getBaseURL()}/auth/refresh`, { credentials: 'include' })
      .then(() => {})
      .catch((error: unknown) => {
        const status = (error as HTTPError).response?.status;
        // refresh 자체가 실패하면 재인증 불가 → 로그인으로
        if (status === 401 || status === 403 || status === 404) {
          window.location.replace('/login');
        }
        throw error;
      })
      .finally(() => {
        refreshTokenPromise = null;
      });
  }
  return refreshTokenPromise;
};

export const createKyInstance = (baseURL: string): KyInstance =>
  ky.create({
    baseUrl: baseURL,
    timeout: 30000,
    credentials: 'include', // httpOnly 쿠키 자동 전송
    retry: {
      limit: 1,
      methods: ['get', 'post', 'put', 'delete', 'patch'],
      statusCodes: [401],
    },
    hooks: {
      beforeRetry: [
        async ({ error }) => {
          const httpError = error as HTTPError;
          if (httpError.response?.status !== 401) return;

          const errJson = (await httpError.response
            .clone()
            .json()
            .catch(() => ({}))) as { error?: string };

          if (errJson?.error !== 'AUTH_UNAUTHORIZED') return;

          // refresh 후 쿠키가 갱신되면 retry 시 브라우저가 자동으로 새 쿠키를 전송
          await refreshAccessToken();
        },
      ],

      beforeError: [
        async ({ error, request }) => {
          const httpError = error as HTTPError;
          if (!httpError.response) return error;

          const { status } = httpError.response;

          if (status === 403 && !shouldSkip403Redirect(request)) {
            window.location.replace('/403');
          }

          if ((status === 500 || status === 502) && window.location.pathname !== '/500') {
            window.location.replace('/500');
          }

          const json = (await httpError.response
            .clone()
            .json()
            .catch(() => ({}))) as { message?: string };

          const message =
            json?.message ?? '일시적으로 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.';
          Object.defineProperty(httpError, 'message', { value: message, writable: true });

          return httpError;
        },
      ],
    },
  });
