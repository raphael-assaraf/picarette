document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  const pageContents = document.querySelectorAll('.page-content');
  const editPanel = document.getElementById('editPanel');
  const editListBtn = document.getElementById('editListBtn');
  const closeEditPanel = document.getElementById('closeEditPanel');
  const leadsTableBody = document.getElementById('leadsTableBody');
  const criteriaTableBody = document.getElementById('criteriaTableBody');
  const agentInput = document.getElementById('agentInput');
  const agentSendBtn = document.getElementById('agentSendBtn');
  const quickActionCards = document.querySelectorAll('.quick-action-card');
  const toast = document.getElementById('toast');
  const filterSectionHeaders = document.querySelectorAll('.filter-section-header');

  // Company data with logos
  const companies = {
    'Google': { logo: 'G', color: 'logo-google', domain: 'google.com' },
    'Loom': { logo: 'L', color: 'logo-loom', domain: 'loom.com' },
    'Adobe': { logo: 'A', color: 'logo-adobe', domain: 'adobe.com' },
    'Amazon': { logo: 'a', color: 'logo-amazon', domain: 'amazon.com' },
    'Microsoft': { logo: 'M', color: 'logo-microsoft', domain: 'microsoft.com' },
    'Shopify': { logo: 'S', color: 'logo-shopify', domain: 'shopify.com' },
    'HubSpot': { logo: 'H', color: 'logo-hubspot', domain: 'hubspot.com' },
    'Tesla': { logo: 'T', color: 'logo-tesla', domain: 'tesla.com' },
    'Slack': { logo: 'S', color: 'logo-slack', domain: 'slack.com' },
  };

  // Sample leads data matching the screenshot
  const sampleLeads = [
    { name: 'Alice Johnson', title: 'Sales Director', company: 'Google', domain: 'apple.com', industry: 'Software', size: 27, location: 'Paris' },
    { name: 'Justin Braun', title: 'Chief Sales Officer', company: 'Loom', domain: 'microsoft.com', industry: 'Software', size: 15, location: 'Marseille' },
    { name: 'Rosemarie Jerde', title: 'Regional Sales Manager', company: 'Adobe', domain: 'amazon.com', industry: 'Software', size: 34, location: 'Lyon' },
    { name: 'Josh King', title: 'Account Executive', company: 'Amazon', domain: 'facebook.com', industry: 'Software', size: 22, location: 'Toulouse' },
    { name: 'Jeanne Beer', title: 'Sales Operations Manager', company: 'Microsoft', domain: 'twitter.com', industry: 'Software', size: 31, location: 'Nice' },
    { name: 'Joseph Keebler', title: 'Business Development Manager', company: 'Shopify', domain: 'linkedin.com', industry: 'Software', size: 19, location: 'Nantes' },
    { name: 'Sheryl Block', title: 'Sales Enablement Specialist', company: 'HubSpot', domain: 'netflix.com', industry: 'Software', size: 28, location: 'Strasbourg' },
    { name: 'Lorenzo Becker', title: 'Inside Sales Representative', company: 'Tesla', domain: 'salesforce.com', industry: 'Software', size: 12, location: 'Montpellier' },
    { name: 'Dale Bruen', title: 'Commercial Sales Executive', company: 'Slack', domain: 'adobe.com', industry: 'Software', size: 36, location: 'Bordeaux' },
    { name: 'Natalie Chang', title: 'Sales Training Manager', company: 'Google', domain: 'shopify.com', industry: 'Software', size: 25, location: 'Lille' },
    { name: 'Marcus Lawrence', title: 'Technical Sales Engineer', company: 'Loom', domain: 'uber.com', industry: 'Software', size: 14, location: 'Rennes' },
    { name: 'Clara Rodriguez', title: 'Sales Analyst', company: 'Adobe', domain: 'airbnb.com', industry: 'Software', size: 30, location: 'Reims' },
    { name: 'Ethan Wang', title: 'Field Sales Manager', company: 'Amazon', domain: 'zoom.us', industry: 'Software', size: 18, location: 'Saint-Etienne' },
    { name: 'Samantha Lee', title: 'Channel Sales Manager', company: 'Microsoft', domain: 'slack.com', industry: 'Software', size: 33, location: 'Toulon' },
    { name: 'Harold Finch', title: 'Sales Strategy Consultant', company: 'Shopify', domain: 'pinterest.com', industry: 'Software', size: 20, location: 'Grenoble' },
    { name: 'Victoria Wells', title: 'Lead Generation Specialist', company: 'HubSpot', domain: 'github.com', industry: 'Software', size: 11, location: 'Dijon' },
    { name: 'Brandon Scott', title: 'Sales Account Manager', company: 'Tesla', domain: 'spotify.com', industry: 'Software', size: 29, location: 'Nimes' },
    { name: 'Olivia Ortiz', title: 'Sales Coach', company: 'Slack', domain: 'dropbox.com', industry: 'Software', size: 40, location: 'Aix-en-Provence' },
  ];

  // Criteria status for each lead (match, no-match, enriching)
  const criteriaStatuses = [
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'enriching', basedInParis: 'match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'no-match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'enriching', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'match', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'no-match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'no-match', promotedRecently: 'no-match' },
    { salesLeader: 'match', aiSector: 'enriching', basedInParis: 'no-match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'match', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'match', promotedRecently: 'no-match' },
    { salesLeader: 'match', aiSector: 'enriching', basedInParis: 'no-match', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'match', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'no-match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'match', promotedRecently: 'no-match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'enriching', promotedRecently: 'enriching' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'match', promotedRecently: 'no-match' },
    { salesLeader: 'match', aiSector: 'match', basedInParis: 'match', promotedRecently: 'match' },
    { salesLeader: 'match', aiSector: 'no-match', basedInParis: 'no-match', promotedRecently: 'match' },
  ];

  // Initialize
  populateLeadsTable();
  populateCriteriaTable();

  // Navigation event listeners
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      navigateToPage(page);
    });
  });

  // Edit panel events
  if (editListBtn) {
    editListBtn.addEventListener('click', () => {
      editPanel.classList.add('open');
    });
  }

  if (closeEditPanel) {
    closeEditPanel.addEventListener('click', () => {
      editPanel.classList.remove('open');
    });
  }

  // Filter section toggle
  filterSectionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      header.classList.toggle('collapsed');
      const content = header.nextElementSibling;
      content.classList.toggle('open');
    });
  });

  // Agent input handling
  if (agentInput) {
    agentInput.addEventListener('input', () => {
      agentInput.style.height = 'auto';
      agentInput.style.height = Math.min(agentInput.scrollHeight, 120) + 'px';
    });

    agentInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAgentSubmit();
      }
    });
  }

  if (agentSendBtn) {
    agentSendBtn.addEventListener('click', handleAgentSubmit);
  }

  // Quick action cards
  quickActionCards.forEach(card => {
    card.addEventListener('click', () => {
      const action = card.dataset.action;
      handleQuickAction(action);
    });
  });

  // Functions
  function navigateToPage(page) {
    // Update nav items
    navItems.forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Update page content
    pageContents.forEach(content => {
      content.classList.remove('active');
    });

    const targetPage = document.getElementById(`page${capitalizeFirst(page)}`);
    if (targetPage) {
      targetPage.classList.add('active');
    }

    // Close edit panel when navigating
    editPanel.classList.remove('open');
  }

  function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function populateLeadsTable() {
    if (!leadsTableBody) return;

    leadsTableBody.innerHTML = sampleLeads.map((lead, index) => {
      const company = companies[lead.company] || { logo: lead.company.charAt(0), color: '', domain: lead.domain };

      return `
        <tr>
          <td><input type="checkbox" ${index < 4 ? 'checked' : ''}></td>
          <td>
            <div class="lead-cell">
              <div class="lead-icon">in</div>
              <span class="lead-name">${lead.name}</span>
            </div>
          </td>
          <td>${lead.title}</td>
          <td>
            <div class="company-cell">
              <div class="company-logo-placeholder ${company.color}">${company.logo}</div>
              <span class="company-name">${lead.company}</span>
            </div>
          </td>
          <td class="domain-text">${lead.domain}</td>
          <td>${lead.industry}</td>
          <td>${lead.size}</td>
          <td>${lead.location}</td>
        </tr>
      `;
    }).join('');
  }

  function populateCriteriaTable() {
    if (!criteriaTableBody) return;

    criteriaTableBody.innerHTML = sampleLeads.map((lead, index) => {
      const company = companies[lead.company] || { logo: lead.company.charAt(0), color: '', domain: lead.domain };
      const status = criteriaStatuses[index] || criteriaStatuses[0];

      return `
        <tr>
          <td><input type="checkbox" ${index < 4 ? 'checked' : ''}></td>
          <td>
            <div class="lead-cell">
              <div class="lead-icon">in</div>
              <span class="lead-name">${lead.name}</span>
            </div>
          </td>
          <td>${truncateText(lead.title, 20)}</td>
          <td>
            <div class="company-cell">
              <div class="company-logo-placeholder ${company.color}">${company.logo}</div>
              <span class="company-name">${lead.company}</span>
            </div>
          </td>
          <td class="td-criteria">${renderCriteriaStatus(status.salesLeader)}</td>
          <td class="td-criteria">${renderCriteriaStatus(status.aiSector)}</td>
          <td class="td-criteria">${renderCriteriaStatus(status.basedInParis)}</td>
          <td class="td-criteria">${renderCriteriaStatus(status.promotedRecently)}</td>
        </tr>
      `;
    }).join('');
  }

  function renderCriteriaStatus(status) {
    if (status === 'match') {
      return `<span class="criteria-status match">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8l3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>`;
    } else if (status === 'no-match') {
      return `<span class="criteria-status no-match">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </span>`;
    } else {
      return `<span class="criteria-status enriching">
        <svg class="enriching-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 2"/>
        </svg>
        Enriching
      </span>`;
    }
  }

  function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  function handleAgentSubmit() {
    const message = agentInput.value.trim();
    if (!message) return;

    // Navigate to lists page to show search results
    navigateToPage('lists');
    showToast('Searching for leads...');

    agentInput.value = '';
    agentInput.style.height = 'auto';
  }

  function handleQuickAction(action) {
    switch (action) {
      case 'new-search':
        agentInput.focus();
        agentInput.placeholder = 'Describe the leads you\'re looking for...';
        break;
      case 'monitor-signal':
        showToast('Signal monitoring coming soon');
        break;
      case 'suggest-idea':
        showToast('AI suggestions coming soon');
        break;
      case 'generate-sequence':
        showToast('Sequence generation coming soon');
        break;
    }
  }

  function showToast(message) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Handle limit buttons
  const limitBtns = document.querySelectorAll('.limit-btn');
  limitBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      limitBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Handle pagination
  const paginationPages = document.querySelectorAll('.pagination-page');
  paginationPages.forEach(page => {
    page.addEventListener('click', () => {
      paginationPages.forEach(p => p.classList.remove('active'));
      page.classList.add('active');
    });
  });

  // Expose navigation function globally for quick testing
  window.navigateToPage = navigateToPage;
});
