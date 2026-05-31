// Biznes qoidasi buzilganda tashlanadigan xato
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'Topilmadi') {
    super(message);
    this.name = 'NotFoundError';
  }
}
