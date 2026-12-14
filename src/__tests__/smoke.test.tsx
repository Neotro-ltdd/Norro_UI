import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { setAccessToken, getAccessToken, clearAccessToken } from '../api/axiosClient';
import { AuthScreen } from '../components/AuthScreen';
import { NeoppeAiPage } from '../components/NeoppeAiPage';
import { CommercialHubPage } from '../components/CommercialHubPage';

describe('Norro UI Hardening Smoke Tests', () => {
  it('stores access token strictly in-memory and clears it', () => {
    setAccessToken('test-jwt-123');
    expect(getAccessToken()).toBe('test-jwt-123');
    expect(localStorage.getItem('norro_auth_token')).toBeNull();
    clearAccessToken();
    expect(getAccessToken()).toBeNull();
  });

  it('renders AuthScreen login form', () => {
    render(<AuthScreen onLoginSuccess={() => {}} />);
    expect(screen.getByRole('heading', { name: /log in/i })).toBeTruthy();
  });

  it('renders NeoppeAiPage upload workspace', () => {
    render(<NeoppeAiPage />);
    expect(screen.getByText(/Neoppe AI — CAD Take-Off/i)).toBeTruthy();
  });

  it('renders CommercialHubPage tabs', () => {
    render(<CommercialHubPage projects={[]} activeProjectId="" />);
    expect(screen.getByText(/Commercial & Post-Contract Hub/i)).toBeTruthy();
  });
});
