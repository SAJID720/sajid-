const crmState = {
  leads: [
    { name: 'Ayesha Khan', phone: '+1 555 010 1001', source: 'Inbound Call', stage: 'New', note: 'Needs hosting plan details.' },
    { name: 'Omar Siddiqui', phone: '+1 555 010 1002', source: 'Live Chat', stage: 'Contacted', note: 'Asked for CRM demo.' },
    { name: 'Fatima Ali', phone: '+1 555 010 1003', source: 'Outbound Call', stage: 'Qualified', note: 'Decision this week.' }
  ],
  callLog: [],
  chatLog: [
    { role: 'agent', text: 'Welcome to Khan Info Tech. How can we help today?' },
    { role: 'customer', phone: '+1 555 010 1002', text: 'I need support with my account setup.' },
    { role: 'agent', text: 'I can help. I am checking your CRM profile now.' }
  ]
};

const leadsTable = document.querySelector('#leads-table tbody');
const callLogList = document.querySelector('#call-log');
const chatWindow = document.querySelector('#chat-window');
const inboundCount = document.querySelector('#inbound-count');
const outboundCount = document.querySelector('#outbound-count');
const chatCount = document.querySelector('#chat-count');
const leadCount = document.querySelector('#lead-count');
const processStatus = document.querySelector('#process-status');
const callForm = document.querySelector('#call-form');
const phoneInput = document.querySelector('#phone-number');
const telLink = document.querySelector('#tel-link');
const callStatus = document.querySelector('#call-status');

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '\'': '&#39;',
    '"': '&quot;'
  }[char]));
}

function setProcessStatus(message) {
  processStatus.textContent = message;
}

function renderLeads() {
  leadsTable.innerHTML = crmState.leads.map((lead, index) => `
    <tr>
      <td>${escapeHtml(lead.name)}</td>
      <td><a href="tel:${escapeHtml(lead.phone.replace(/\s+/g, ''))}">${escapeHtml(lead.phone)}</a></td>
      <td>${escapeHtml(lead.source)}</td>
      <td><span class="stage-pill">${escapeHtml(lead.stage)}</span></td>
      <td>${escapeHtml(lead.note)}</td>
      <td><button class="small-action" data-promote="${index}">Next stage</button></td>
    </tr>
  `).join('');
  leadCount.textContent = crmState.leads.length;
}

function renderCalls() {
  callLogList.innerHTML = crmState.callLog.length
    ? crmState.callLog.map(call => `<li><b>${escapeHtml(call.type)}</b><span>${escapeHtml(call.customer)}</span><small>${escapeHtml(call.outcome)}</small></li>`).join('')
    : '<li><span>No calls logged yet.</span><small>Use the call buttons to create activity.</small></li>';

  inboundCount.textContent = 248 + crmState.callLog.filter(call => call.type === 'Inbound').length;
  outboundCount.textContent = 132 + crmState.callLog.filter(call => call.type === 'Outbound').length;
}

function renderChat() {
  chatWindow.innerHTML = crmState.chatLog.map(message => (
    `<div class="message ${escapeHtml(message.role)}">${message.phone ? `<small>${escapeHtml(message.phone)}</small>` : ''}${escapeHtml(message.text)}</div>`
  )).join('');
  chatWindow.scrollTop = chatWindow.scrollHeight;
  chatCount.textContent = 89 + crmState.chatLog.filter(message => message.role === 'customer').length;
}

function addLead({ name, phone, source, note }) {
  crmState.leads.unshift({ name, phone, source, stage: 'New', note });
  renderLeads();
  setProcessStatus(`Lead created for ${name} at ${phone} from ${source}.`);
}

function logCall(type, phone = '') {
  const customer = phone || (type === 'Inbound' ? 'Incoming customer' : 'Next campaign lead');
  const outcome = type === 'Inbound' ? 'Ticket opened and assigned' : 'Callback scheduled and lead updated';
  crmState.callLog.unshift({ type, customer, outcome });
  renderCalls();
  setProcessStatus(`${type} call completed: ${outcome}.`);
}

function promoteLead(index) {
  const stages = ['New', 'Contacted', 'Qualified', 'Won'];
  const lead = crmState.leads[index];
  const currentStage = stages.indexOf(lead.stage);
  lead.stage = stages[Math.min(currentStage + 1, stages.length - 1)];
  renderLeads();
  setProcessStatus(`${lead.name} moved to ${lead.stage}.`);
}

document.querySelector('#lead-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  addLead({
    name: form.get('name').trim(),
    phone: form.get('phone').trim(),
    source: form.get('source'),
    note: form.get('note').trim() || 'Follow up required.'
  });
  event.currentTarget.reset();
});

document.querySelector('#inbound-complete').addEventListener('click', () => logCall('Inbound'));
document.querySelector('#outbound-complete').addEventListener('click', () => logCall('Outbound'));

callForm.addEventListener('submit', event => {
  event.preventDefault();
  const phone = new FormData(event.currentTarget).get('phone').trim();
  telLink.href = `tel:${phone.replace(/\s+/g, '')}`;
  callStatus.textContent = `Dialing ${phone}...`;
  logCall('Outbound', phone);
});

document.querySelector('#answer-call').addEventListener('click', () => {
  callStatus.textContent = `Connected with ${phoneInput.value || 'incoming caller'}.`;
  setProcessStatus('Call answered and customer record is ready for notes.');
});

document.querySelector('#end-call').addEventListener('click', () => {
  callStatus.textContent = 'Call ended. Outcome saved in the CRM activity log.';
  setProcessStatus('Call ended and activity history updated.');
});

document.querySelector('#chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const phone = form.get('phone').trim();
  const text = form.get('message').trim();
  if (!text || !phone) return;
  crmState.chatLog.push({ role: 'customer', phone, text });
  crmState.chatLog.push({ role: 'agent', text: `Thanks. A Khan Info Tech agent linked this chat to ${phone}.` });
  addLead({ name: `Chat customer ${phone}`, phone, source: 'Live Chat', note: text });
  renderChat();
  setProcessStatus(`Live chat captured for customer number ${phone}.`);
  event.currentTarget.reset();
});

leadsTable.addEventListener('click', event => {
  const index = event.target.dataset.promote;
  if (index !== undefined) {
    promoteLead(Number(index));
  }
});

renderLeads();
renderCalls();
renderChat();
