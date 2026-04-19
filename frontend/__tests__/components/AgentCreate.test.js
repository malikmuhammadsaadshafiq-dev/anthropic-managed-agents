import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AgentCreate from '../../../src/components/AgentCreate';

const mockAuth = {
  user: { id: 1, email: 'test@example.com' }
};

const mockCreateAgent = jest.fn();
const mockRefreshAgents = jest.fn();

jest.mock('../../../src/hooks/useAuth', () => ({
  useAuth: () => mockAuth
}));

jest.mock('../../../src/services/agentService', () => ({
  createAgent: (data) => mockCreateAgent(data)
}));

describe('AgentCreate Component', () => {
  beforeEach(() => {
    mockCreateAgent.mockResolvedValue({ 
      data: { agent_id: 1, job_ref: 'test-job', status: 'QUEUED' } 
    });
    mockRefreshAgents.mockReset();
  });

  test('renders agent type selection step', () => {
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    expect(screen.getByText('Create New Agent')).toBeInTheDocument();
    expect(screen.getByText('Bookkeeping')).toBeInTheDocument();
    expect(screen.getByText('Data Analysis')).toBeInTheDocument();
  });

  test('selects agent type and proceeds to prompt step', async () => {
    const user = userEvent.setup();
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    
    expect(screen.getByText('Describe your task')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., Process monthly bookkeeping...')).toBeInTheDocument();
  });

  test('validates prompt length and displays error', async () => {
    const user = userEvent.setup();
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    
    const longPrompt = 'x'.repeat(2001);
    const promptInput = screen.getByPlaceholderText('e.g., Process monthly bookkeeping...');
    
    await user.clear(promptInput);
    await user.type(promptInput, longPrompt);
    
    await user.click(screen.getByText('Next'));
    
    expect(screen.getByText('Prompt too long. Maximum 2000 characters.')).toBeInTheDocument();
  });

  test('creates agent with correct parameters', async () => {
    const user = userEvent.setup();
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    // Select type
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    
    // Enter prompt
    const promptInput = screen.getByPlaceholderText('e.g., Process monthly bookkeeping...');
    await user.type(promptInput, 'Test bookkeeping task');
    await user.click(screen.getByText('Next'));
    
    // Review step shows correct cost
    expect(screen.getByText('Cost: 2 credits')).toBeInTheDocument();
    
    // Confirm creation
    await user.click(screen.getByText('Create Agent'));
    
    await waitFor(() => {
      expect(mockCreateAgent).toHaveBeenCalledWith({
        prompt: 'Test bookkeeping task',
        agent_type: 'bookkeeping'
      });
    });
    
    expect(mockRefreshAgents).toHaveBeenCalled();
  });

  test('handles API error gracefully', async () => {
    const user = userEvent.setup();
    mockCreateAgent.mockRejectedValue({ response: { data: { detail: 'Server error' } } });
    
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    
    const promptInput = screen.getByPlaceholderText('e.g., Process monthly bookkeeping...');
    await user.type(promptInput, 'Test task');
    await user.click(screen.getByText('Next'));
    
    await user.click(screen.getByText('Create Agent'));
    
    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });
  });

  test('shows loading state during creation', async () => {
    const user = userEvent.setup();
    mockCreateAgent.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
    
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    await user.type(screen.getByPlaceholderText('e.g., Process monthly bookkeeping...'), 'Test');
    await user.click(screen.getByText('Next'));
    
    const createButton = screen.getByText('Create Agent');
    await user.click(createButton);
    
    expect(createButton).toBeDisabled();
    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
  });

  test('allows user to go back and modify selections', async () => {
    const user = userEvent.setup();
    render(<AgentCreate onClose={() => {}} onSuccess={mockRefreshAgents} />);
    
    // Select and proceed
    await user.click(screen.getByText('Bookkeeping'));
    await user.click(screen.getByText('Next'));
    await user.type(screen.getByPlaceholderText('e.g., Process monthly bookkeeping...'), 'Test prompt');
    
    // Go back and change type
    await user.click(screen.getByText('Back'));
    await user.click(screen.getByText('Data Analysis'));
    await user.click(screen.getByText('Next'));
    
    expect(screen.getByDisplayValue('Test prompt')).toBeInTheDocument();
  });
});