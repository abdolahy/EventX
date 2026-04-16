# Security Policy

## Supported Versions

This project is a 42 curriculum submission. Security fixes are applied to the `main` branch only.

## Reporting a Vulnerability

If you discover a security vulnerability, **do not open a public GitHub issue**.

Instead, report it privately:

- **Email:** mr.abdellahcharik@gmail.com
- **Subject:** `[SECURITY] ft_transcendence — <brief description>`

Include:
- A description of the vulnerability
- Steps to reproduce
- Potential impact
- (Optional) A suggested fix

You can expect an acknowledgement within 48 hours.

## Security Notes

### Self-signed TLS

The Nginx configuration generates a self-signed certificate at build time. This is intentional for a local/campus environment. For any public deployment, replace it with a certificate from a trusted CA (e.g. Let's Encrypt).

### Secrets management

- Never commit `.env` to version control
- All secrets must be set via environment variables (see `.env.example`)
- Rotate `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `DJANGO_SECRET_KEY` before any public deployment

### Default credentials

The `SUPER_ADMINS` variable in `.env.example` uses placeholder values. Change them before first run.
