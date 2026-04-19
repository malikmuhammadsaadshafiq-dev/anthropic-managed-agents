/// <reference types="cypress" />

describe('E2E Login Flow', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should allow user to login and access dashboard', () => {
    cy.get('[data-test="email-input"]').type('test@example.com');
    cy.get('[data-test="password-input"]').type('password123');
    cy.get('[data-test="login-button"]').click();
    
    cy.url().should('include', '/dashboard');
    cy.get('[data-test="dashboard-header"]').should('contain', 'Dashboard');
  });

  it('should show error for invalid credentials', () => {
    cy.get('[data-test="email-input"]').type('invalid@example.com');
    cy.get('[data-test="password-input"]').type('wrongpass');
    cy.get('[data-test="login-button"]').click();
    
    cy.get('[data-test="error-message"]').should('contain', 'Invalid credentials');
    cy.url().should('not.include', '/dashboard');
  });
});