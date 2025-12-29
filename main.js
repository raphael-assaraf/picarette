document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const listBuilderScreen = document.getElementById('listBuilderScreen');
  const chatPanel = document.getElementById('chatPanel');
  const chatMessages = document.getElementById('chatMessages');
  const chatInput = document.getElementById('chatInput');
  const sendMessageBtn = document.getElementById('sendMessage');
  const createListBtn = document.getElementById('createListBtn');
  const closeChat = document.getElementById('closeChat');
  const toggleListView = document.getElementById('toggleListView');
  const listPreviewPanel = document.getElementById('listPreviewPanel');
  const mainContent = document.querySelector('.main-content');
  const leadsTableBody = document.getElementById('leadsTableBody');
  const previewTableBody = document.getElementById('previewTableBody');
  const previewCount = document.getElementById('previewCount');
  const saveDraftBtn = document.getElementById('saveDraftBtn');
  const addToCampaignBtn = document.getElementById('addToCampaignBtn');
  const toast = document.getElementById('toast');
  const quickPrompts = document.querySelectorAll('.quick-prompt');

  // Filter elements
  const filterGeo = document.getElementById('filterGeo');
  const filterIndustry = document.getElementById('filterIndustry');
  const filterSize = document.getElementById('filterSize');
  const filterTitles = document.getElementById('filterTitles');

  // State
  let chatOpen = false;
  let previewOpen = false;
  let generatedLeads = [];
  let currentFilters = {
    geography: '-',
    industry: '-',
    companySize: '-',
    jobTitles: '-'
  };

  // Sample leads data for the main table
  const sampleLeads = [
    { name: 'Devin Johnson', title: 'Senior Customer Support Representative- Telephony', company: 'Insellerate', lastContacted: 'Jun 17, 2025', status: 'Failed' },
    { name: 'Kyle Howard', title: 'Director Of Customer Support', company: 'Insellerate', lastContacted: 'Jun 17, 2025', status: 'Failed' },
    { name: 'Areli Perez', title: 'Customer Service Specialist', company: 'The Patrick Dealer Group', lastContacted: 'Jun 24, 2025', status: 'Completed' },
    { name: 'Michael Jones', title: 'Chief Operating Officer/General Counsel', company: 'Pepperjam', lastContacted: 'Jun 26, 2025', status: 'Completed' },
    { name: 'Catherine Schweikert', title: 'Customer Support Manager Hardware And Consumables', company: 'Disc Makers', lastContacted: 'Jun 17, 2025', status: 'Failed' },
    { name: 'Maria Del Mar De Baro', title: 'Head Talent, Culture & Facilities', company: 'IndiaP2P.com', lastContacted: '-', status: 'Active' },
    { name: 'Catherine Schweikert', title: 'Customer Support Manager, Hardware And Consumables', company: 'Disc Makers', lastContacted: 'Jun 17, 2025', status: 'Failed' },
    { name: 'Daphne Bunao', title: 'Customer Support Supervisor', company: '360training', lastContacted: '-', status: 'Failed' },
    { name: 'Michael Angelo Lopez', title: 'Customer Support Specialist', company: '360training', lastContacted: '-', status: 'Failed' },
  ];

  // Database sources for the AI simulation
  const databases = [
    { name: 'Apollo', icon: 'A', count: 0 },
    { name: 'LinkedIn Sales Nav', icon: 'in', count: 0 },
    { name: 'ZoomInfo', icon: 'Z', count: 0 },
    { name: 'Clearbit', icon: 'C', count: 0 },
  ];

  // Initialize
  populateLeadsTable();

  // Event Listeners
  createListBtn.addEventListener('click', openChat);
  closeChat.addEventListener('click', closeChatPanel);
  toggleListView.addEventListener('click', togglePreviewPanel);
  sendMessageBtn.addEventListener('click', handleSendMessage);
  saveDraftBtn.addEventListener('click', handleSaveDraft);
  addToCampaignBtn.addEventListener('click', handleAddToCampaign);

  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
  });

  quickPrompts.forEach(btn => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.prompt;
      chatInput.value = prompt;
      handleSendMessage();
    });
  });

  // Functions
  function populateLeadsTable() {
    leadsTableBody.innerHTML = sampleLeads.map(lead => `
      <tr>
        <td>
          <div class="lead-name">
            <div class="lead-icon">in</div>
            <span>${lead.name}</span>
          </div>
        </td>
        <td>${lead.title}</td>
        <td>
          <div class="company-cell">
            <div class="company-icon">${lead.company.charAt(0)}</div>
            <span>${lead.company}</span>
          </div>
        </td>
        <td>${lead.lastContacted}</td>
        <td><span class="status-badge status-${lead.status.toLowerCase()}">${lead.status}</span></td>
        <td>
          <button class="action-btn">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 8L8 12L12 8M8 4V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </td>
      </tr>
    `).join('');
  }

  function openChat() {
    chatOpen = true;
    listBuilderScreen.classList.add('open');
    createListBtn.classList.add('hidden');
    chatInput.focus();
  }

  function closeChatPanel() {
    chatOpen = false;
    listBuilderScreen.classList.remove('open');
    listBuilderScreen.classList.remove('has-preview');
    createListBtn.classList.remove('hidden');

    // Also close preview if open
    if (previewOpen) {
      previewOpen = false;
      listPreviewPanel.classList.remove('open');
    }
  }

  function togglePreviewPanel() {
    previewOpen = !previewOpen;
    listPreviewPanel.classList.toggle('open', previewOpen);
    listBuilderScreen.classList.toggle('has-preview', previewOpen);
  }

  function handleSendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    // Clear welcome message if present
    const welcomeEl = chatMessages.querySelector('.chat-welcome');
    if (welcomeEl) {
      welcomeEl.remove();
    }

    // Add user message
    addMessage(message, 'user');
    chatInput.value = '';
    chatInput.style.height = 'auto';

    // Process the message and show AI response
    processUserMessage(message);
  }

  function addMessage(content, type, html = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;

    if (html) {
      messageDiv.innerHTML = content;
    } else {
      messageDiv.innerHTML = `
        <div class="message-content">
          <p>${content}</p>
        </div>
      `;
    }

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return messageDiv;
  }

  function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'message message-assistant typing-message';
    indicator.innerHTML = `
      <div class="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return indicator;
  }

  function processUserMessage(message) {
    // Show typing indicator
    const typing = showTypingIndicator();

    // Simulate AI thinking
    setTimeout(() => {
      typing.remove();

      // Parse the message for filters
      const filters = parseFiltersFromMessage(message);
      currentFilters = filters;

      // Show initial response
      addMessage(`I'll help you find ${filters.jobTitles !== '-' ? filters.jobTitles : 'leads'} ${filters.geography !== '-' ? 'in ' + filters.geography : ''} ${filters.industry !== '-' ? 'in the ' + filters.industry + ' industry' : ''}. Let me search our databases...`, 'assistant');

      // Start task simulation
      simulateAgentTasks(filters);
    }, 800);
  }

  function parseFiltersFromMessage(message) {
    const lowerMessage = message.toLowerCase();

    let geography = '-';
    let industry = '-';
    let companySize = '-';
    let jobTitles = '-';

    // Parse geography
    const geoKeywords = ['san francisco', 'sf', 'new york', 'nyc', 'los angeles', 'la', 'chicago', 'boston', 'seattle', 'austin', 'denver', 'usa', 'united states', 'europe', 'uk', 'london'];
    for (const geo of geoKeywords) {
      if (lowerMessage.includes(geo)) {
        geography = geo === 'sf' ? 'San Francisco' :
                    geo === 'nyc' ? 'New York' :
                    geo === 'la' ? 'Los Angeles' :
                    geo.charAt(0).toUpperCase() + geo.slice(1);
        break;
      }
    }

    // Parse industry
    const industries = ['saas', 'fintech', 'healthcare', 'finance', 'tech', 'technology', 'e-commerce', 'ecommerce', 'retail', 'manufacturing', 'real estate'];
    for (const ind of industries) {
      if (lowerMessage.includes(ind)) {
        industry = ind === 'saas' ? 'SaaS' :
                   ind === 'fintech' ? 'Fintech' :
                   ind.charAt(0).toUpperCase() + ind.slice(1);
        break;
      }
    }

    // Parse company size
    const sizePatterns = [
      { pattern: /(\d+)\s*[-to]+\s*(\d+)\s*employees?/i, format: (m) => `${m[1]}-${m[2]} employees` },
      { pattern: /fortune\s*500/i, format: () => 'Fortune 500' },
      { pattern: /enterprise/i, format: () => 'Enterprise (1000+)' },
      { pattern: /startup/i, format: () => 'Startup (1-50)' },
      { pattern: /mid[- ]?size/i, format: () => 'Mid-size (50-500)' },
    ];
    for (const { pattern, format } of sizePatterns) {
      const match = message.match(pattern);
      if (match) {
        companySize = format(match);
        break;
      }
    }

    // Parse job titles
    const titles = ['ceo', 'cto', 'cfo', 'coo', 'vp', 'vice president', 'director', 'manager', 'founder', 'co-founder', 'head of', 'decision maker', 'hr director', 'sales director', 'marketing director', 'engineering manager'];
    for (const title of titles) {
      if (lowerMessage.includes(title)) {
        jobTitles = title === 'hr director' ? 'HR Directors' :
                    title === 'decision maker' ? 'Decision Makers' :
                    title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') + 's';
        break;
      }
    }

    return { geography, industry, companySize, jobTitles };
  }

  function simulateAgentTasks(filters) {
    const tasks = [
      { title: 'Searching lead databases', subtitle: 'Querying Apollo, LinkedIn, ZoomInfo, Clearbit...' },
      { title: 'Filtering by criteria', subtitle: `Applying ${Object.values(filters).filter(v => v !== '-').length} filters...` },
      { title: 'Enriching contact data', subtitle: 'Verifying emails and phone numbers...' },
      { title: 'Removing duplicates', subtitle: 'Deduplicating across sources...' },
      { title: 'Scoring leads', subtitle: 'Ranking by relevance and engagement potential...' },
    ];

    const taskContainer = document.createElement('div');
    taskContainer.className = 'message message-assistant';
    taskContainer.innerHTML = '<div class="message-content"><div class="tasks-list"></div></div>';
    chatMessages.appendChild(taskContainer);

    const tasksList = taskContainer.querySelector('.tasks-list');

    let taskIndex = 0;

    function addNextTask() {
      if (taskIndex >= tasks.length) {
        // All tasks done, show results
        setTimeout(() => showSearchResults(filters), 500);
        return;
      }

      const task = tasks[taskIndex];
      const taskEl = document.createElement('div');
      taskEl.className = 'task-item';
      taskEl.innerHTML = `
        <div class="task-icon loading"></div>
        <div class="task-content">
          <div class="task-title">${task.title}</div>
          <div class="task-subtitle">${task.subtitle}</div>
        </div>
      `;
      tasksList.appendChild(taskEl);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      // Complete this task and move to next
      setTimeout(() => {
        const icon = taskEl.querySelector('.task-icon');
        icon.classList.remove('loading');
        icon.classList.add('complete');
        icon.innerHTML = `<svg viewBox="0 0 12 12" fill="none"><path d="M2 6L5 9L10 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

        taskIndex++;
        setTimeout(addNextTask, 300);
      }, 800 + Math.random() * 400);
    }

    addNextTask();
  }

  function showSearchResults(filters) {
    // Generate random counts for databases
    const totalLeads = Math.floor(Math.random() * 300) + 150;
    databases.forEach(db => {
      db.count = Math.floor(totalLeads * (0.15 + Math.random() * 0.35));
    });

    // Generate fake leads
    generatedLeads = generateFakeLeads(totalLeads, filters);

    // Show database results
    const resultContent = `
      <div class="message-content">
        <p><strong>Found ${totalLeads} leads</strong> matching your criteria:</p>
        <div class="database-results">
          ${databases.map(db => `
            <div class="db-badge">
              <div class="db-badge-icon">${db.icon}</div>
              <span>${db.name}</span>
              <span class="db-badge-count">${db.count}</span>
            </div>
          `).join('')}
        </div>
        <div class="suggestions">
          <button class="suggestion-btn" data-action="refine-geo">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5"/><path d="M7 4V7L9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Refine by location
          </button>
          <button class="suggestion-btn" data-action="upload-csv">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2V10M4 7L7 4L10 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 12H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Upload CSV for lookalikes
          </button>
          <button class="suggestion-btn" data-action="exclude">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5" stroke="currentColor" stroke-width="1.5"/><path d="M4 7H10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Exclude companies
          </button>
          <button class="suggestion-btn" data-action="preview">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3C3 3 1 7 1 7C1 7 3 11 7 11C11 11 13 7 13 7C13 7 11 3 7 3Z" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="7" r="2" stroke="currentColor" stroke-width="1.5"/></svg>
            Preview sample
          </button>
        </div>
      </div>
    `;

    addMessage(resultContent, 'assistant', true);

    // Update preview panel
    updatePreviewPanel(filters, totalLeads);

    // Open preview panel automatically
    if (!previewOpen) {
      togglePreviewPanel();
    }

    // Add event listeners for suggestion buttons
    const suggestions = chatMessages.querySelectorAll('.suggestion-btn');
    suggestions.forEach(btn => {
      btn.addEventListener('click', () => handleSuggestion(btn.dataset.action, filters));
    });
  }

  function handleSuggestion(action, filters) {
    switch(action) {
      case 'refine-geo':
        addMessage('I want to focus on leads in California only', 'user');
        setTimeout(() => {
          filters.geography = 'California';
          updatePreviewPanel(filters, generatedLeads.length);
          addMessage('Got it! I\'ve refined the list to focus on California. The list now has ' + Math.floor(generatedLeads.length * 0.3) + ' leads.', 'assistant');
          showRefinementOptions();
        }, 600);
        break;

      case 'upload-csv':
        showUploadCSVFlow();
        break;

      case 'exclude':
        showExcludeCompaniesFlow();
        break;

      case 'preview':
        addMessage('Show me a sample of the leads', 'user');
        setTimeout(() => showLeadsSample(), 600);
        break;

      case 'add-campaign':
        addMessage('Add this list to my campaign', 'user');
        setTimeout(() => {
          addMessage('Great! I\'ll add these ' + generatedLeads.length + ' leads to your campaign. You can review them in the Leads tab.', 'assistant');
          showToast('List added to campaign successfully!');
        }, 600);
        break;

      case 'save-draft':
        addMessage('Save this as a draft', 'user');
        setTimeout(() => {
          addMessage('Saved! You can find this list in your drafts folder.', 'assistant');
          showToast('List saved as draft');
        }, 600);
        break;

      case 'download':
        addMessage('Download the list as CSV', 'user');
        setTimeout(() => {
          addMessage('Downloading your list of ' + generatedLeads.length + ' leads...', 'assistant');
          showToast('Download started');
        }, 600);
        break;
    }
  }

  function showRefinementOptions() {
    const content = `
      <div class="message-content">
        <p>What would you like to do next?</p>
        <div class="suggestions">
          <button class="suggestion-btn" data-action="add-campaign">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 3V11M3 7H11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Add to campaign
          </button>
          <button class="suggestion-btn" data-action="save-draft">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 12H3V2H8L11 5V12Z" stroke="currentColor" stroke-width="1.5"/></svg>
            Save as draft
          </button>
          <button class="suggestion-btn" data-action="download">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2V10M4 7L7 10L10 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 12H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            Download CSV
          </button>
        </div>
      </div>
    `;
    addMessage(content, 'assistant', true);

    // Add event listeners
    const suggestions = chatMessages.querySelectorAll('.suggestion-btn');
    suggestions.forEach(btn => {
      btn.addEventListener('click', () => handleSuggestion(btn.dataset.action, currentFilters));
    });
  }

  function showUploadCSVFlow() {
    addMessage('I want to upload a CSV to find lookalikes', 'user');
    setTimeout(() => {
      const content = `
        <div class="message-content">
          <p>Perfect! Upload a CSV with your existing customers and I'll find similar leads.</p>
          <p style="margin-top: 8px; font-size: 12px; color: var(--text-secondary);">Supported columns: Company Name, Domain, Industry, Employee Count</p>
          <div class="suggestions" style="margin-top: 12px;">
            <button class="suggestion-btn" data-action="simulate-upload">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2V10M4 5L7 2L10 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 12H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
              Upload CSV (simulated)
            </button>
          </div>
        </div>
      `;
      addMessage(content, 'assistant', true);

      // Add event listener for simulated upload
      const uploadBtn = chatMessages.querySelector('[data-action="simulate-upload"]');
      uploadBtn.addEventListener('click', () => {
        addMessage('Uploaded: customers_q4_2024.csv (150 companies)', 'user');
        simulateLookalikeSearch();
      });
    }, 600);
  }

  function simulateLookalikeSearch() {
    const typing = showTypingIndicator();

    setTimeout(() => {
      typing.remove();
      addMessage('Analyzing your customer data to find lookalike companies...', 'assistant');

      // Simulate processing
      setTimeout(() => {
        const newLeads = Math.floor(Math.random() * 200) + 100;
        addMessage(`Found ${newLeads} lookalike companies matching your customer profile! These leads share similar characteristics like industry, company size, and technology stack.`, 'assistant');
        showRefinementOptions();
      }, 1500);
    }, 800);
  }

  function showExcludeCompaniesFlow() {
    addMessage('I want to exclude some companies', 'user');
    setTimeout(() => {
      const content = `
        <div class="message-content">
          <p>Which companies would you like to exclude?</p>
          <div class="suggestions" style="margin-top: 12px;">
            <button class="suggestion-btn" data-action="exclude-competitors">Exclude competitors</button>
            <button class="suggestion-btn" data-action="exclude-customers">Exclude current customers</button>
            <button class="suggestion-btn" data-action="exclude-list">Exclude from a list</button>
          </div>
        </div>
      `;
      addMessage(content, 'assistant', true);

      // Add event listeners
      const excludeBtns = chatMessages.querySelectorAll('[data-action^="exclude-"]');
      excludeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.action;
          if (action === 'exclude-competitors') {
            addMessage('Exclude my competitors', 'user');
            setTimeout(() => {
              addMessage('I\'ve excluded 23 competitor companies from your list. The list now has ' + (generatedLeads.length - 45) + ' leads.', 'assistant');
              showRefinementOptions();
            }, 600);
          } else if (action === 'exclude-customers') {
            addMessage('Exclude current customers', 'user');
            setTimeout(() => {
              addMessage('I\'ve excluded 89 companies that are already your customers. The list now has ' + (generatedLeads.length - 89) + ' leads.', 'assistant');
              showRefinementOptions();
            }, 600);
          } else {
            addMessage('Let me upload a list to exclude', 'user');
            setTimeout(() => {
              addMessage('Upload a CSV with company names or domains to exclude from your list.', 'assistant');
            }, 600);
          }
        });
      });
    }, 600);
  }

  function showLeadsSample() {
    const sampleSize = Math.min(5, generatedLeads.length);
    const sample = generatedLeads.slice(0, sampleSize);

    let tableHTML = `
      <div class="message-content">
        <p>Here's a sample of ${sampleSize} leads from your list:</p>
        <div style="overflow-x: auto; margin-top: 12px;">
          <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
            <thead>
              <tr style="background: var(--bg-secondary);">
                <th style="padding: 8px; text-align: left; border-bottom: 1px solid var(--border-color);">Name</th>
                <th style="padding: 8px; text-align: left; border-bottom: 1px solid var(--border-color);">Title</th>
                <th style="padding: 8px; text-align: left; border-bottom: 1px solid var(--border-color);">Company</th>
              </tr>
            </thead>
            <tbody>
              ${sample.map(lead => `
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid var(--border-color);">${lead.name}</td>
                  <td style="padding: 8px; border-bottom: 1px solid var(--border-color);">${lead.title}</td>
                  <td style="padding: 8px; border-bottom: 1px solid var(--border-color);">${lead.company}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    addMessage(tableHTML, 'assistant', true);
    showRefinementOptions();
  }

  function generateFakeLeads(count, filters) {
    const firstNames = ['James', 'Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'Robert', 'Ashley', 'William', 'Amanda', 'John', 'Jennifer', 'Christopher', 'Stephanie', 'Daniel', 'Nicole', 'Matthew', 'Elizabeth', 'Andrew', 'Lauren', 'Alex', 'Maria', 'Ryan', 'Rachel', 'Kevin'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris'];

    const titles = filters.jobTitles !== '-'
      ? [filters.jobTitles.slice(0, -1), 'Senior ' + filters.jobTitles.slice(0, -1), 'VP of ' + filters.jobTitles.slice(0, -1).split(' ')[0]]
      : ['CEO', 'CTO', 'VP of Engineering', 'Director of Sales', 'Marketing Director', 'Head of Product', 'Chief Revenue Officer', 'VP of Marketing', 'Director of Engineering', 'Head of Growth'];

    const companies = ['TechCorp', 'InnovateLabs', 'DataDriven Inc', 'CloudScale', 'NextGen Solutions', 'FutureTech', 'SmartSystems', 'DigitalEdge', 'CodeCraft', 'AIVentures', 'ScaleUp Tech', 'GrowthStack', 'Velocity Software', 'Apex Analytics', 'Pioneer Digital'];

    const leads = [];
    for (let i = 0; i < count; i++) {
      leads.push({
        name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        title: titles[Math.floor(Math.random() * titles.length)],
        company: companies[Math.floor(Math.random() * companies.length)],
        email: 'example@company.com',
        location: filters.geography !== '-' ? filters.geography : 'San Francisco, CA'
      });
    }
    return leads;
  }

  function updatePreviewPanel(filters, count) {
    // Update filters display
    filterGeo.textContent = filters.geography;
    filterIndustry.textContent = filters.industry;
    filterSize.textContent = filters.companySize;
    filterTitles.textContent = filters.jobTitles;

    // Update count
    previewCount.textContent = count;

    // Update preview table
    const previewLeads = generatedLeads.slice(0, 20);
    previewTableBody.innerHTML = previewLeads.map((lead, index) => `
      <tr>
        <td><input type="checkbox" ${index < 3 ? 'checked' : ''}></td>
        <td>${lead.name}</td>
        <td>${lead.title}</td>
        <td>${lead.company}</td>
      </tr>
    `).join('');
  }

  function handleSaveDraft() {
    showToast('List saved as draft');
    addMessage('Your list has been saved as a draft. You can access it from the Leads section.', 'assistant');
  }

  function handleAddToCampaign() {
    showToast('List added to campaign!');
    addMessage(`Added ${generatedLeads.length} leads to your campaign. They will start receiving outreach according to your sequence settings.`, 'assistant');
  }

  function showToast(message) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
});
