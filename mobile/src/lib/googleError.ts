/** Kullanıcıya gösterilecek metni olan Google hatası. */
export class GoogleSignInError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GoogleSignInError';
  }
}
