document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const navItems = document.querySelectorAll('.nav-item[data-page]');
  const pageContents = document.querySelectorAll('.page-content');
  const agentInput = document.getElementById('agentInput');
  const agentSendBtn = document.getElementById('agentSendBtn');
  const quickActionCards = document.querySelectorAll('.quick-action-card');
  const criteriaTableBody = document.getElementById('criteriaTableBody');
  const chatPromptDisplay = document.getElementById('chatPromptDisplay');
  const searchTitle = document.getElementById('searchTitle');
  const saveLeadsBtn = document.getElementById('saveLeadsBtn');
  const filterSectionHeaders = document.querySelectorAll('.filter-section-header');
  const toast = document.getElementById('toast');

  // Company data with logos
  const companies = {
    'Google': { logo: 'G', color: 'logo-google' },
    'Loom': { logo: 'L', color: 'logo-loom' },
    'Adobe': { logo: 'A', color: 'logo-adobe' },
    'Amazon': { logo: 'a', color: 'logo-amazon' },
    'Microsoft': { logo: 'M', color: 'logo-microsoft' },
    'Shopify': { logo: 'S', color: 'logo-shopify' },
    'HubSpot': { logo: 'H', color: 'logo-hubspot' },
    'Tesla': { logo: 'T', color: 'logo-tesla' },
    'Slack': { logo: 'S', color: 'logo-slack' },
  };

  // Sample leads data
  const sampleLeads = [
    { name: 'Alice Johnson', title: 'Sales Director', company: 'Google' },
    { name: 'Justin Braun', title: 'Chief Sales Officer', company: 'Loom' },
    { name: 'Rosemarie Jerde', title: 'Regional Sales Manager', company: 'Adobe' },
    { name: 'Josh King', title: 'Account Executive', company: 'Amazon' },
    { name: 'Jeanne Beer', title: 'Sales Operations Manager', company: 'Microsoft' },
    { name: 'Joseph Keebler', title: 'Business Development Manager', company: 'Shopify' },
    { name: 'Sheryl Block', title: 'Sales Enablement Specialist', company: 'HubSpot' },
    { name: 'Lorenzo Becker', title: 'Inside Sales Representative', company: 'Tesla' },
    { name: 'Dale Bruen', title: 'Commercial Sales Executive', company: 'Slack' },
    { name: 'Natalie Chang', title: 'Sales Training Manager', company: 'Google' },
    { name: 'Marcus Lawrence', title: 'Technical Sales Engineer', company: 'Loom' },
    { name: 'Clara Rodriguez', title: 'Sales Analyst', company: 'Adobe' },
    { name: 'Ethan Wang', title: 'Field Sales Manager', company: 'Amazon' },
    { name: 'Samantha Lee', title: 'Channel Sales Manager', company: 'Microsoft' },
    { name: 'Harold Finch', title: 'Sales Strategy Consultant', company: 'Shopify' },
    { name: 'Victoria Wells', title: 'Lead Generation Specialist', company: 'HubSpot' },
    { name: 'Brandon Scott', title: 'Sales Account Manager', company: 'Tesla' },
    { name: 'Olivia Ortiz', title: 'Sales Coach', company: 'Slack' },
  ];

  // Criteria status for each lead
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
  populateCriteriaTable();

  // Navigation event listeners
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      navigateToPage(page);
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
        handleSearch(agentInput.value.trim());
      }
    });
  }

  if (agentSendBtn) {
    agentSendBtn.addEventListener('click', () => {
      handleSearch(agentInput.value.trim());
    });
  }

  // Quick action cards - clicking fills the input and triggers search
  quickActionCards.forEach(card => {
    card.addEventListener('click', () => {
      const prompt = card.dataset.prompt;
      if (prompt && agentInput) {
        // Fill the input with the prompt
        agentInput.value = prompt;
        agentInput.style.height = 'auto';
        agentInput.style.height = Math.min(agentInput.scrollHeight, 120) + 'px';

        // Trigger the search after a brief moment
        setTimeout(() => {
          handleSearch(prompt);
        }, 300);
      }
    });
  });

  // Filter section toggle
  filterSectionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      header.classList.toggle('collapsed');
      const content = header.nextElementSibling;
      content.classList.toggle('open');
    });
  });

  // Save leads button
  if (saveLeadsBtn) {
    saveLeadsBtn.addEventListener('click', () => {
      showToast('List saved successfully!');
      // Navigate to lists page after saving
      setTimeout(() => {
        navigateToPage('lists');
      }, 1000);
    });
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

    // Map page names to element IDs
    const pageMap = {
      'agent': 'pageAgent',
      'search': 'pageSearch',
      'lists': 'pageLists',
      'leads': 'pageLeads'
    };

    const targetId = pageMap[page] || `page${capitalizeFirst(page)}`;
    const targetPage = document.getElementById(targetId);
    if (targetPage) {
      targetPage.classList.add('active');
    }
  }

  function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function handleSearch(prompt) {
    if (!prompt) return;

    // Update the search title and prompt display
    if (searchTitle) {
      searchTitle.textContent = generateSearchTitle(prompt);
    }
    if (chatPromptDisplay) {
      chatPromptDisplay.innerHTML = `<p>${prompt}</p>`;
    }

    // Clear the input
    if (agentInput) {
      agentInput.value = '';
      agentInput.style.height = 'auto';
    }

    // Navigate to search results page
    navigateToPage('search');

    // Update the results count with animation
    const resultCount = document.getElementById('resultCount');
    if (resultCount) {
      animateNumber(resultCount, 2365);
    }
  }

  function generateSearchTitle(prompt) {
    // Generate a title based on the prompt
    if (prompt.toLowerCase().includes('paris') && prompt.toLowerCase().includes('ai')) {
      return 'Companies (<40 employees) based in Paris, AI, recently funded.';
    } else if (prompt.toLowerCase().includes('fintech')) {
      return 'Fintech companies with recent funding events.';
    } else if (prompt.toLowerCase().includes('saas')) {
      return 'B2B SaaS decision makers in target market.';
    }
    return prompt.substring(0, 60) + (prompt.length > 60 ? '...' : '');
  }

  function animateNumber(element, target) {
    let current = 0;
    const increment = Math.ceil(target / 30);
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      element.textContent = current.toLocaleString();
    }, 30);
  }

  function populateCriteriaTable() {
    if (!criteriaTableBody) return;

    criteriaTableBody.innerHTML = sampleLeads.map((lead, index) => {
      const company = companies[lead.company] || { logo: lead.company.charAt(0), color: '' };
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

  function showToast(message) {
    const toastMessage = toast.querySelector('.toast-message');
    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Expose navigation function globally
  window.navigateToPage = navigateToPage;
});
