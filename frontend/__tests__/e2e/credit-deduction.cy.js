/// <reference types="cypress" />

describe('E2E Credit Deduction Flow', () => {
  beforeEach(() => {
    cy.login('test@example.com');
    // Ensure user has 100 credits for each test
    cy.request({
      method: 'POST',
      url: '/api/test/reset-credits',
      body: { credits: 100 }
    });
  });

  it('should deduct 2 credits when creating bookkeeping agent', () => {
    cy.visit('/dashboard');
    
    // Check initial credit balance
    cy.get('[data-test="credit-balance"]').should('contain', '100 credits');
    
    // Create agent
    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="agent-prompt"]').type('Test bookkeeping task');
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="confirm-create-button"]').click();

    // Wait for creation to complete
    cy.get('[data-test="agent-status"]').should('contain', 'RUNNING');

    // Verify credit deduction
    cy.visit('/dashboard');
    cy.get('[data-test="credit-balance"]').should('contain', '98 credits');
  });

  it('should quick toggle start/stop and assert no duplicate charges', () => {
    cy.visit('/dashboard');
    
    // Create agent
    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="agent-prompt"]').type('Test quick toggle');
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="confirm-create-button"]').click();
    
    cy.get('[data-test="agent-status"]').should('contain', 'RUNNING');
    cy.get('[data-test="credit-balance"]').should('contain', '98 credits');

    // Quick toggle off
    cy.get('[data-test="toggle-agent-button"]').click();
    cy.get('[data-test="confirm-stop-button"]').click();
    cy.get('[data-test="agent-status"]').should('contain', 'STOPPED');
    
    // Quick toggle back on (should not charge again for same job)
    cy.get('[data-test="toggle-agent-button"]').click();
    cy.get('[data-test="agent-status"]').should('contain', 'RUNNING');
    
    // Verify no additional charge
    cy.get('[data-test="credit-balance"]').should('contain', '98 credits');
  });

  it('should track task rows with cost field', () => {
    cy.visit('/dashboard');
    
    // Create agent
    cy.get('[data-test="create-agent-button"]').click();
    cy.get('[data-test="agent-type-bookkeeping"]').click();
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="agent-prompt"]').type('Track cost field test');
    cy.get('[data-test="next-button"]').click();
    cy.get('[data-test="confirm-create-button"]').click();

    // Go to tasks page
    cy.get('[data-test="view-tasks-button"]').click();
    
    // Verify task row with cost
    cy.get('[data-test="task-row"]').first().should('contain', '2.00');
    cy.get('[data-test="task-cost"]').should('contain', '2.00 credits');
  });
});