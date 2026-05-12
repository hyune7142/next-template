import { cookies } from 'next/headers';

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return null;

  // TODO: JWT 검증 또는 세션 API 호출
  return { token };
}
