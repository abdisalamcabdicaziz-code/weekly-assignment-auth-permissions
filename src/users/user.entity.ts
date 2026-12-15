export class User {
  id!: string;
  email!: string;
  name?: string;

  // Excluded from normal serialized responses
  passwordHash?: string;
  refreshTokenHash?: string;
}

export function sanitizeUser(user: User) {
  const { passwordHash, refreshTokenHash, ...safeUser } = user;
  return safeUser;
}
