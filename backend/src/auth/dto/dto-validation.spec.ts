import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import { RefreshTokenDto } from './refresh-token.dto';

// ═══════════════════════════════════════════════════════════════
// RegisterDto
// ═══════════════════════════════════════════════════════════════
describe('RegisterDto', () => {
  function createDto(partial: Partial<RegisterDto>): RegisterDto {
    return plainToInstance(RegisterDto, {
      email: 'john@example.com',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
      username: 'john_doe',
      ...partial,
    });
  }

  it('should pass with valid data', async () => {
    const dto = createDto({});
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail with invalid email', async () => {
    const dto = createDto({ email: 'not-an-email' });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
  });

  it('should fail with empty email', async () => {
    const dto = createDto({ email: '' });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail with password shorter than 8 characters', async () => {
    const dto = createDto({ password: 'short' });
    const errors = await validate(dto);
    const passwordErrors = errors.filter((e) => e.property === 'password');
    expect(passwordErrors.length).toBeGreaterThan(0);
  });

  it('should fail with password longer than 100 characters', async () => {
    const dto = createDto({ password: 'a'.repeat(101) });
    const errors = await validate(dto);
    const passwordErrors = errors.filter((e) => e.property === 'password');
    expect(passwordErrors.length).toBeGreaterThan(0);
  });

  it('should pass with password exactly 8 characters', async () => {
    const dto = createDto({ password: '12345678' });
    const errors = await validate(dto);
    const passwordErrors = errors.filter((e) => e.property === 'password');
    expect(passwordErrors.length).toBe(0);
  });

  it('should pass with password exactly 100 characters', async () => {
    const dto = createDto({ password: 'a'.repeat(100) });
    const errors = await validate(dto);
    const passwordErrors = errors.filter((e) => e.property === 'password');
    expect(passwordErrors.length).toBe(0);
  });

  it('should fail with empty firstName', async () => {
    const dto = createDto({ firstName: '' });
    const errors = await validate(dto);
    const fnErrors = errors.filter((e) => e.property === 'firstName');
    expect(fnErrors.length).toBeGreaterThan(0);
  });

  it('should fail with firstName longer than 50 characters', async () => {
    const dto = createDto({ firstName: 'a'.repeat(51) });
    const errors = await validate(dto);
    const fnErrors = errors.filter((e) => e.property === 'firstName');
    expect(fnErrors.length).toBeGreaterThan(0);
  });

  it('should fail with empty lastName', async () => {
    const dto = createDto({ lastName: '' });
    const errors = await validate(dto);
    const lnErrors = errors.filter((e) => e.property === 'lastName');
    expect(lnErrors.length).toBeGreaterThan(0);
  });

  it('should fail with lastName longer than 50 characters', async () => {
    const dto = createDto({ lastName: 'a'.repeat(51) });
    const errors = await validate(dto);
    const lnErrors = errors.filter((e) => e.property === 'lastName');
    expect(lnErrors.length).toBeGreaterThan(0);
  });

  it('should fail when email is missing', async () => {
    const dto = plainToInstance(RegisterDto, {
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('should fail when password is missing', async () => {
    const dto = plainToInstance(RegisterDto, {
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'password')).toBe(true);
  });

  it('should fail when username is missing', async () => {
    const dto = plainToInstance(RegisterDto, {
      email: 'john@example.com',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
    });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'username')).toBe(true);
  });

  it('should fail with username shorter than 3 characters', async () => {
    const dto = createDto({ username: 'ab' });
    const errors = await validate(dto);
    const usernameErrors = errors.filter((e) => e.property === 'username');
    expect(usernameErrors.length).toBeGreaterThan(0);
  });

  it('should fail with username longer than 30 characters', async () => {
    const dto = createDto({ username: 'a'.repeat(31) });
    const errors = await validate(dto);
    const usernameErrors = errors.filter((e) => e.property === 'username');
    expect(usernameErrors.length).toBeGreaterThan(0);
  });

  it('should fail with empty username', async () => {
    const dto = createDto({ username: '' });
    const errors = await validate(dto);
    const usernameErrors = errors.filter((e) => e.property === 'username');
    expect(usernameErrors.length).toBeGreaterThan(0);
  });

  it('should fail with invalid username characters', async () => {
    const dto = createDto({ username: 'john-doe' });
    const errors = await validate(dto);
    const usernameErrors = errors.filter((e) => e.property === 'username');
    expect(usernameErrors.length).toBeGreaterThan(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// LoginDto
// ═══════════════════════════════════════════════════════════════
describe('LoginDto', () => {
  function createDto(partial: Partial<LoginDto>): LoginDto {
    return plainToInstance(LoginDto, {
      email: 'john@example.com',
      password: 'SecurePass123!',
      ...partial,
    });
  }

  it('should pass with valid data', async () => {
    const dto = createDto({});
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail with invalid email', async () => {
    const dto = createDto({ email: 'invalid' });
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should fail with missing email', async () => {
    const dto = plainToInstance(LoginDto, { password: 'pass' });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'email')).toBe(true);
  });

  it('should fail with missing password', async () => {
    const dto = plainToInstance(LoginDto, { email: 'john@example.com' });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'password')).toBe(true);
  });

  it('should accept any non-empty password string', async () => {
    const dto = createDto({ password: 'x' });
    const errors = await validate(dto);
    const passwordErrors = errors.filter((e) => e.property === 'password');
    expect(passwordErrors.length).toBe(0);
  });
});

// ═══════════════════════════════════════════════════════════════
// RefreshTokenDto
// ═══════════════════════════════════════════════════════════════
describe('RefreshTokenDto', () => {
  it('should pass with valid refresh token', async () => {
    const dto = plainToInstance(RefreshTokenDto, {
      refreshToken: 'some-jwt-token-here',
    });
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should fail with missing refresh token', async () => {
    const dto = plainToInstance(RefreshTokenDto, {});
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'refreshToken')).toBe(true);
  });

  it('should fail with non-string refresh token', async () => {
    const dto = plainToInstance(RefreshTokenDto, { refreshToken: 12345 });
    const errors = await validate(dto);
    expect(errors.some((e) => e.property === 'refreshToken')).toBe(true);
  });
});
