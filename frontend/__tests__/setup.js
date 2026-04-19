import '@testing-library/jest-dom';

// Mock API calls
beforeEach(() => {
  jest.clearAllMocks();
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  clear: jest.fn(),
  removeItem: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock fetch
global.fetch = jest.fn();

// Mock alert/confirm
window.alert = jest.fn();
window.confirm = jest.fn(() => true);

// Setup cypress testing
Cypress.Commands.add('login', (email) => {
  cy.session([email], () => {
    cy.visit('/login');
    cy.get('[data-test="email-input"]').type(email);
    cy.get('[data-test="password-input"]').type('password123');
    cy.get('[data-test="login-button"]').click();
  });
});

Cypress.Commands.add('addAuthToken', () => {
  cy.setCookie('auth-token', 'test-token');
});