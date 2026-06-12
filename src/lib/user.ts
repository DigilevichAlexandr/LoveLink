export function omitPassword<T extends { passwordHash: string }>(
  user: T
): Omit<T, "passwordHash"> {
  const { passwordHash: _hash, ...safeUser } = user;
  void _hash;
  return safeUser;
}
