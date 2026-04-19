/// <reference types="cypress" />

describe('E2E Agent Create Flow', () => {
  beforeEach(() => {
    cy.login('test@example.com');
    cy.visit('/dashboard');
  });

  it('should allow user to create bookkeeping agent through wizard', () => {
    // 1. Open agent creation wizard
    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-wizard"]').should('be.visible');

    // 2. Select agent type
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();

    // 3. Enter prompt
    cy.get('[data-test="agent-prompt"]').type(
      'Process monthly bookkeeping tasks including reconciling transactions and generating financial reports'
    );
    cy.get('[data-test="next-button"]').click();

    // 4. Verify cost display
    cy.get('[data-test="cost-display"]').should('contain', '2 credits');

    // 5. Confirm creation
    cy.get('[data-test="confirm-create-button"]').click();

    // 6. Verify agent appears in dashboard
    cy.get('[data-test="agent-list"]').should('contain', 'bookkeeping');
    cy.get('[data-test="agent-status"]').should('contain', 'QUEUED');
    
    // 7. Wait for status change to RUNNING
    cy.get('[data-test="agent-status"]', { timeout: 10000 }).should('contain', 'RUNNING');
  });

  it('should prevent agent creation if insufficient credits', () => {
    // Mock user with only 1 credit
    cy.intercept('POST', '/api/agents/start', {
      statusCode: 400,
      body: { detail: 'Insufficient credits' }
    });

    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="agent-prompt"]').type('test');
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="confirm-create-button"]').click();

    cy.get('[data-test="error-message"]').should('contain', 'Insufficient credits');
  });

  it('should handle prompt length validation', () => {
    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();

    // Enter too long prompt
    const longPrompt = 'x'.repeat(2001);
    cy.get('[data-test="agent-prompt"]').type(longPrompt);
    cy.get('[data-test="prompt-error"]').should('contain', 'Prompt cannot exceed 2000 characters');
    cy.get('[data-test="next-button"]').should('be.disabled');
  });
});