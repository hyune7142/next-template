import type { KyInstance, Options } from 'ky';

export const createApi = (instance: KyInstance) => ({
  get: <T>(url: string, options?: Options) => instance.get(url, options).json<T>(),

  post: <T, B = unknown>(url: string, body?: B, options?: Options) => {
    if (body instanceof FormData) {
      return instance.post(url, { body, ...options }).json<T>();
    }
    return instance.post(url, { json: body, ...options }).json<T>();
  },

  put: <T, B = unknown>(url: string, body?: B, options?: Options) => {
    if (body instanceof FormData) {
      return instance.put(url, { body, ...options }).json<T>();
    }
    return instance.put(url, { json: body, ...options }).json<T>();
  },

  patch: <T, B = unknown>(url: string, body?: B, options?: Options) => {
    if (body instanceof FormData) {
      return instance.patch(url, { body, ...options }).json<T>();
    }
    return instance.patch(url, { json: body, ...options }).json<T>();
  },

  delete: <T>(url: string, options?: Options) => instance.delete(url, options).json<T>(),
});
