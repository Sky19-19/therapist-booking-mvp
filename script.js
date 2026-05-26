const keys = {
  session: 'mindbridge-session-v2',
  leads: 'mindbridge-leads-v2',
  config: 'mindbridge-config-v2',
}

const users = {
  client_demo: {
    id: 'client_demo',
    name: '来访者演示账号',
    role: 'client',
    roleName: '来访者端',
  },
  therapist_liyusu: {
    id: 'therapist_liyusu',
    name: '栗雨粟',
    role: 'therapist',
    roleName: '咨询师端',
  },
  platform_admin: {
    id: 'platform_admin',
    name: '平台运营管理员',
    role: 'admin',
    roleName: '平台管理端',
  },
}

const navByRole = {
  client: [
    ['client-home', '咨询师主页'],
    ['client-intake', '初筛问卷'],
    ['client-appointments', '我的预约'],
  ],
  therapist: [
    ['therapist-dashboard', '今日工作台'],
    ['therapist-leads', '接待队列'],
    ['therapist-schedule', '预约与付款'],
  ],
  admin: [
    ['admin-dashboard', '运营总览'],
    ['admin-config', '规则配置'],
  ],
}

const defaultConfig = {
  therapistId: 'therapist_liyusu',
  displayName: '栗雨粟｜心理咨询师',
  intro:
    '华东师范大学应用心理临床与咨询方向硕士，关注儿童青少年情绪与行为困扰、亲子沟通、成人情绪压力、人际关系与自我探索。持续接受个体与团体督导。',
  tags: ['儿童青少年', '亲子沟通', '成人情绪压力', '精神分析取向', '游戏治疗训练'],
  topics: [
    '儿童青少年情绪、行为与适应困扰',
    '亲子关系与家庭沟通',
    '成人情绪压力、人际关系与自我探索',
    '阶段性变化中的稳定感重建',
  ],
  background: [
    '华东师范大学应用心理临床与咨询方向硕士',
    '有高校咨询中心、精神卫生中心见习与实习经历',
    '累计收费个案约 220 小时，高校个案约 30 小时',
    '持续接受个体督导约 90 小时、团体督导约 150 小时',
    '受训方向包括游戏治疗、精神分析、青少年及家庭治疗、自体心理学',
  ],
  fee: 500,
  durationMinutes: 50,
  slotMinutes: 30,
  cutoffHours: 24,
  consentText: `心理咨询是一段专业助人关系，不替代医学诊断、药物治疗或危机干预。

单次正式咨询时长为 50 分钟，预约时间以 30 分钟为颗粒度。青少年来访在正式预约前，需要先完成约 20 分钟的家长沟通，用于确认监护人知情、咨询设置、风险边界与配合方式。

预约前请确认你已理解咨询设置、保密原则、例外情况、费用与改约规则。预约后需在咨询开始前 24 小时完成付款；取消或修改预约也需至少提前 24 小时。

如出现自伤、他伤或急性危险，请优先联系当地急救、医院或危机干预资源。`,
}

const selectors = {
  loginScreen: document.querySelector('#loginScreen'),
  appShell: document.querySelector('#appShell'),
  sessionLabel: document.querySelector('#sessionLabel'),
  logoutButton: document.querySelector('#logoutButton'),
  accountName: document.querySelector('#accountName'),
  accountRole: document.querySelector('#accountRole'),
  sideNav: document.querySelector('#sideNav'),
  panels: document.querySelectorAll('.panel'),
  profileName: document.querySelector('#profileName'),
  profileIntro: document.querySelector('#profileIntro'),
  profileTags: document.querySelector('#profileTags'),
  profileTopics: document.querySelector('#profileTopics'),
  profileBackground: document.querySelector('#profileBackground'),
  profileSettings: document.querySelector('#profileSettings'),
  consentContent: document.querySelector('#consentContent'),
  intakeForm: document.querySelector('#intakeForm'),
  formMessage: document.querySelector('#formMessage'),
  clientLeadList: document.querySelector('#clientLeadList'),
  statsRow: document.querySelector('#statsRow'),
  ruleSummary: document.querySelector('#ruleSummary'),
  therapistLeadList: document.querySelector('#therapistLeadList'),
  scheduleList: document.querySelector('#scheduleList'),
  adminStatsRow: document.querySelector('#adminStatsRow'),
  adminLeadList: document.querySelector('#adminLeadList'),
  profileForm: document.querySelector('#profileForm'),
  adminMessage: document.querySelector('#adminMessage'),
  seedDemo: document.querySelector('#seedDemo'),
  exportJson: document.querySelector('#exportJson'),
  exportCsv: document.querySelector('#exportCsv'),
  resetData: document.querySelector('#resetData'),
  consentDialog: document.querySelector('#consentDialog'),
  consentCheckbox: document.querySelector('#consentCheckbox'),
  confirmConsent: document.querySelector('#confirmConsent'),
}

let activePanel = ''
let pendingBooking = null

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function getSession() {
  const loginParam = new URLSearchParams(window.location.search).get('login')
  if (loginParam && users[loginParam]) {
    writeJson(keys.session, { userId: loginParam, loggedInAt: new Date().toISOString() })
    window.history.replaceState({}, '', window.location.pathname)
  }
  const session = readJson(keys.session, null)
  return session?.userId && users[session.userId] ? users[session.userId] : null
}

function getConfig() {
  return { ...defaultConfig, ...readJson(keys.config, {}) }
}

function saveConfig(config) {
  writeJson(keys.config, config)
}

function getLeads() {
  return readJson(keys.leads, [])
}

function saveLeads(leads) {
  writeJson(keys.leads, leads)
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function formatDateTime(value) {
  if (!value) return '未设置'
  return new Date(value).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function localInputValue(value) {
  const date = new Date(value)
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return shifted.toISOString().slice(0, 16)
}

function futureSlotValue(hoursAhead = 48) {
  const config = getConfig()
  const date = new Date(Date.now() + hoursAhead * 60 * 60 * 1000)
  const slot = Number(config.slotMinutes) || 30
  const roundedMinutes = Math.ceil(date.getMinutes() / slot) * slot
  date.setMinutes(roundedMinutes, 0, 0)
  if (date.getMinutes() >= 60) date.setHours(date.getHours() + 1, 0, 0, 0)
  return localInputValue(date.toISOString())
}

function isYouthLead(lead) {
  return (
    lead.clientType === '孩子/青少年' ||
    lead.ageRange === '14 岁以下' ||
    lead.ageRange === '14-17 岁'
  )
}

function isRiskLead(lead) {
  return lead.risk === '需要优先危机资源'
}

function isBeforeCutoff(appointmentAt) {
  if (!appointmentAt) return false
  const config = getConfig()
  return new Date(appointmentAt).getTime() - Date.now() >= Number(config.cutoffHours) * 60 * 60 * 1000
}

function getPaymentDeadline(appointmentAt) {
  const config = getConfig()
  return new Date(new Date(appointmentAt).getTime() - Number(config.cutoffHours) * 60 * 60 * 1000).toISOString()
}

function updateLead(id, updater) {
  saveLeads(getLeads().map((lead) => (lead.id === id ? updater(lead) : lead)))
  renderAll()
}

function leadMeta(lead) {
  return [
    `${lead.clientType} · ${lead.ageRange}`,
    lead.topics?.join(' / ') || '未选择议题',
    `偏好：${lead.mode}`,
    `方便联系：${lead.timeWindow}`,
    `提交：${formatDateTime(lead.createdAt)}`,
  ]
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join('')
}

function statusHint(lead) {
  const config = getConfig()
  const map = {
    新线索: '咨询师尚未完成接待判断。',
    待家长沟通: '青少年来访需先完成 20 分钟家长沟通。',
    待预约: '咨询师已接受，可以选择正式咨询时间。',
    已预约: `请在 ${formatDateTime(lead.paymentDeadlineAt)} 前完成付款。`,
    已付款: '付款已完成，请按预约时间进行咨询。',
    建议转介: '当前情况可能不适合本咨询师接待，建议沟通转介资源。',
    已取消: `预约已取消；如需再次预约，请提前 ${config.cutoffHours} 小时处理。`,
  }
  return map[lead.status] || '等待下一步处理。'
}

function switchPanel(panelId) {
  activePanel = panelId
  selectors.panels.forEach((panel) => {
    panel.classList.toggle('is-active', panel.dataset.panel === panelId)
  })
  selectors.sideNav.querySelectorAll('button').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.panelTarget === panelId)
  })
}

function renderShell(user) {
  if (!user) {
    selectors.loginScreen.hidden = false
    selectors.appShell.hidden = true
    selectors.logoutButton.hidden = true
    selectors.sessionLabel.textContent = '未登录'
    selectors.panels.forEach((panel) => panel.classList.remove('is-active'))
    return
  }

  selectors.loginScreen.hidden = true
  selectors.appShell.hidden = false
  selectors.logoutButton.hidden = false
  selectors.sessionLabel.textContent = `${user.roleName} · ${user.name}`
  selectors.accountName.textContent = user.name
  selectors.accountRole.textContent = user.roleName
  selectors.sideNav.innerHTML = navByRole[user.role]
    .map(([panel, label]) => `<button type="button" data-panel-target="${panel}">${label}</button>`)
    .join('')

  const firstPanel = navByRole[user.role][0][0]
  if (!activePanel || !navByRole[user.role].some(([panel]) => panel === activePanel)) {
    activePanel = firstPanel
  }
  switchPanel(activePanel)
}

function renderProfile() {
  const config = getConfig()
  selectors.profileName.textContent = config.displayName
  selectors.profileIntro.textContent = config.intro
  selectors.profileTags.innerHTML = config.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')
  selectors.profileTopics.innerHTML = config.topics.map((topic) => `<li>${escapeHtml(topic)}</li>`).join('')
  selectors.profileBackground.innerHTML = config.background
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')
  selectors.profileSettings.innerHTML = [
    `单次咨询 ${config.durationMinutes} 分钟`,
    `预约时间以 ${config.slotMinutes} 分钟为颗粒度`,
    `付款、取消和改约均需提前 ${config.cutoffHours} 小时`,
    `费用：¥${config.fee} / 次（MVP 模拟支付）`,
  ]
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')
  selectors.consentContent.innerHTML = config.consentText
    .split('\n')
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('')

  selectors.ruleSummary.innerHTML = [
    '新线索由咨询师判断可接待或建议转介。',
    '青少年来访必须完成 20 分钟家长沟通。',
    `正式咨询 ${config.durationMinutes} 分钟，预约时间以 ${config.slotMinutes} 分钟为颗粒度。`,
    `付款、取消、改约均需在预约前 ${config.cutoffHours} 小时完成。`,
  ]
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')

  if (selectors.profileForm) {
    selectors.profileForm.displayName.value = config.displayName
    selectors.profileForm.intro.value = config.intro
    selectors.profileForm.tags.value = config.tags.join('，')
    selectors.profileForm.topics.value = config.topics.join('\n')
    selectors.profileForm.background.value = config.background.join('\n')
    selectors.profileForm.fee.value = config.fee
    selectors.profileForm.durationMinutes.value = config.durationMinutes
    selectors.profileForm.slotMinutes.value = config.slotMinutes
    selectors.profileForm.cutoffHours.value = config.cutoffHours
    selectors.profileForm.consentText.value = config.consentText
  }
}

function renderStats(target, leads) {
  const stats = [
    ['全部', leads.length],
    ['新线索', leads.filter((lead) => lead.status === '新线索').length],
    ['待家长沟通', leads.filter((lead) => lead.status === '待家长沟通').length],
    ['待付款', leads.filter((lead) => lead.status === '已预约').length],
  ]
  target.innerHTML = stats
    .map(
      ([label, count]) => `
        <article class="stats-card">
          <strong>${count}</strong>
          <span>${label}</span>
        </article>
      `,
    )
    .join('')
}

function renderAppointmentBlock(lead, readonly = false) {
  const config = getConfig()
  const isBookable = ['待预约', '已预约', '已付款'].includes(lead.status)
  if (!isBookable) return ''

  const booked = Boolean(lead.appointmentAt)
  const paid = Boolean(lead.paidAt)
  const canChange = booked ? isBeforeCutoff(lead.appointmentAt) : true
  const canPay = booked && !paid && isBeforeCutoff(lead.appointmentAt)
  const inputValue = booked ? localInputValue(lead.appointmentAt) : futureSlotValue(48)

  return `
    <div class="workflow-box">
      <strong>${booked ? '正式咨询预约' : '选择正式咨询时间'}</strong>
      <p>单次咨询 ${config.durationMinutes} 分钟；预约时间以 ${config.slotMinutes} 分钟为颗粒度。预约、付款、取消和改约均需提前 ${config.cutoffHours} 小时。</p>
      ${
        readonly
          ? ''
          : `
            <div class="appointment-grid">
              <label>
                <span>咨询开始时间</span>
                <input data-role="appointment-at" type="datetime-local" step="${config.slotMinutes * 60}" value="${inputValue}" ${canChange ? '' : 'disabled'} />
              </label>
              <button class="button primary" type="button" data-action="${booked ? 'reschedule' : 'book'}" ${canChange ? '' : 'disabled'}>
                ${booked ? '改约并重新确认知情同意' : '阅读知情同意并预约'}
              </button>
            </div>
          `
      }
      <ul class="rule-list">
        <li>当前预约：${formatDateTime(lead.appointmentAt)}</li>
        <li>付款截止：${formatDateTime(lead.paymentDeadlineAt)}</li>
        <li>知情同意：${lead.consentAcceptedAt ? `已于 ${formatDateTime(lead.consentAcceptedAt)} 确认` : '尚未确认'}</li>
        <li>改约/取消：${booked ? (canChange ? '当前仍可操作' : `不足 ${config.cutoffHours} 小时，不可自助操作`) : '预约后按规则判断'}</li>
      </ul>
      ${
        booked && !readonly
          ? `
            <div class="action-row">
              <button class="button primary" type="button" data-action="pay" ${canPay ? '' : 'disabled'}>${paid ? '已付款' : `模拟付款 ¥${config.fee}`}</button>
              <button class="button secondary" type="button" data-action="cancel" ${canChange ? '' : 'disabled'}>取消预约</button>
            </div>
          `
          : ''
      }
    </div>
  `
}

function renderClientCard(lead) {
  return `
    <article class="lead-card" data-id="${lead.id}">
      <div>
        <header>
          <h3>${escapeHtml(lead.name)}</h3>
          <span class="pill">${escapeHtml(lead.status)}</span>
          <span class="pill">${isYouthLead(lead) ? '青少年流程' : '成人流程'}</span>
        </header>
        <p>${escapeHtml(statusHint(lead))}</p>
        <p>${escapeHtml(lead.summary)}</p>
        <div class="lead-meta">${leadMeta(lead)}</div>
        ${renderAppointmentBlock(lead, false)}
      </div>
    </article>
  `
}

function renderTherapistWorkflow(lead) {
  if (lead.status === '新线索') {
    return `
      <div class="workflow-box">
        <strong>接待判断</strong>
        <p>${isYouthLead(lead) ? '通过后进入 20 分钟家长沟通。' : '通过后直接开放来访者预约。'}</p>
        ${isRiskLead(lead) ? '<p class="danger-note">此线索标记急性风险，应优先建议急救、医院或危机干预资源。</p>' : ''}
        <div class="action-row">
          <button class="button primary" type="button" data-action="approve">可接待</button>
          <button class="button secondary" type="button" data-action="refer">建议转介</button>
        </div>
      </div>
    `
  }

  if (lead.status === '待家长沟通') {
    return `
      <div class="workflow-box">
        <strong>20 分钟家长沟通</strong>
        <p>确认监护人知情、咨询设置、风险边界和家长配合方式。完成后才开放正式预约。</p>
        <div class="appointment-grid">
          <label>
            <span>家长沟通时间</span>
            <input data-role="parent-call-at" type="datetime-local" value="${lead.parentCallScheduledAt ? localInputValue(lead.parentCallScheduledAt) : futureSlotValue(24)}" />
          </label>
          <button class="button secondary" type="button" data-action="schedule-parent-call">安排沟通</button>
        </div>
        <p>已安排：${formatDateTime(lead.parentCallScheduledAt)}</p>
        <button class="button primary" type="button" data-action="complete-parent-call">标记已完成并开放预约</button>
      </div>
    `
  }

  if (lead.status === '待预约') {
    return `
      <div class="workflow-box">
        <strong>已开放预约</strong>
        <p>来访者现在可以在自己的预约端选择时间并确认知情同意。</p>
        ${isYouthLead(lead) ? `<p>家长沟通完成：${formatDateTime(lead.parentCallCompletedAt)}</p>` : ''}
      </div>
    `
  }

  return ''
}

function renderTherapistCard(lead, includeActions = true) {
  return `
    <article class="lead-card" data-id="${lead.id}">
      <div>
        <header>
          <h3>${escapeHtml(lead.name)}</h3>
          <span class="pill">${escapeHtml(lead.status)}</span>
          <span class="pill ${isRiskLead(lead) ? 'risk' : ''}">${isRiskLead(lead) ? '危机优先' : isYouthLead(lead) ? '青少年流程' : '成人流程'}</span>
        </header>
        <p>${escapeHtml(lead.summary)}</p>
        <div class="lead-meta">${leadMeta(lead)}</div>
        ${includeActions ? renderTherapistWorkflow(lead) : ''}
        ${renderAppointmentBlock(lead, true)}
      </div>
      ${
        includeActions
          ? `
            <div class="lead-actions">
              <select aria-label="更新线索状态" data-action="status">
                ${['新线索', '待家长沟通', '待预约', '已预约', '已付款', '建议转介', '已取消']
                  .map((status) => `<option ${status === lead.status ? 'selected' : ''}>${status}</option>`)
                  .join('')}
              </select>
              <button class="button secondary" type="button" data-action="delete">删除</button>
            </div>
          `
          : ''
      }
    </article>
  `
}

function renderLeads() {
  const user = getSession()
  const leads = getLeads().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const config = getConfig()

  const clientLeads = user?.role === 'client' ? leads.filter((lead) => lead.ownerId === user.id) : []
  selectors.clientLeadList.innerHTML = clientLeads.length
    ? clientLeads.map(renderClientCard).join('')
    : '<div class="empty-state">你还没有提交问卷。可以先去“初筛问卷”填写申请。</div>'

  const therapistLeads = leads.filter((lead) => lead.therapistId === config.therapistId)
  renderStats(selectors.statsRow, therapistLeads)
  selectors.therapistLeadList.innerHTML = therapistLeads.length
    ? therapistLeads.map((lead) => renderTherapistCard(lead, true)).join('')
    : '<div class="empty-state">暂无线索。可以在工作台生成演示数据，或从来访者端提交问卷。</div>'

  const scheduleLeads = therapistLeads.filter((lead) =>
    ['待预约', '已预约', '已付款', '已取消'].includes(lead.status),
  )
  selectors.scheduleList.innerHTML = scheduleLeads.length
    ? scheduleLeads.map((lead) => renderTherapistCard(lead, false)).join('')
    : '<div class="empty-state">暂无预约安排。</div>'

  renderStats(selectors.adminStatsRow, leads)
  selectors.adminLeadList.innerHTML = leads.length
    ? leads.map((lead) => renderTherapistCard(lead, false)).join('')
    : '<div class="empty-state">暂无平台数据。</div>'
}

function renderAll() {
  const user = getSession()
  renderShell(user)
  renderProfile()
  renderLeads()
}

function validateAppointment(value) {
  const config = getConfig()
  if (!value) return '请先选择咨询开始时间。'
  if (new Date(value).getTime() <= Date.now()) return '预约时间需要晚于当前时间。'
  if (new Date(value).getMinutes() % Number(config.slotMinutes) !== 0) {
    return `预约时间需要以 ${config.slotMinutes} 分钟为颗粒度。`
  }
  if (!isBeforeCutoff(value)) {
    return `预约、改约和付款都需要在咨询开始前至少 ${config.cutoffHours} 小时完成。`
  }
  return ''
}

function openConsentForBooking(leadId, appointmentAt) {
  pendingBooking = { leadId, appointmentAt }
  selectors.consentCheckbox.checked = false
  selectors.consentDialog.showModal()
}

function submitBooking() {
  if (!pendingBooking) return
  if (!selectors.consentCheckbox.checked) {
    alert('请先勾选知情同意确认。')
    return
  }

  const config = getConfig()
  updateLead(pendingBooking.leadId, (lead) => ({
    ...lead,
    status: lead.paidAt ? '已付款' : '已预约',
    appointmentAt: pendingBooking.appointmentAt,
    appointmentDurationMinutes: config.durationMinutes,
    consentAcceptedAt: new Date().toISOString(),
    paymentDeadlineAt: getPaymentDeadline(pendingBooking.appointmentAt),
    cancelledAt: '',
  }))
  pendingBooking = null
  selectors.consentDialog.close()
  switchPanel('client-appointments')
}

function leadFromForm(formElement) {
  const user = getSession()
  const data = new FormData(formElement)
  return {
    id: crypto.randomUUID(),
    ownerId: user.id,
    therapistId: getConfig().therapistId,
    createdAt: new Date().toISOString(),
    status: '新线索',
    name: String(data.get('name') || '').trim(),
    contact: String(data.get('contact') || '').trim(),
    clientType: String(data.get('clientType') || ''),
    ageRange: String(data.get('ageRange') || ''),
    topics: data.getAll('topics').map(String),
    summary: String(data.get('summary') || '').trim(),
    risk: String(data.get('risk') || ''),
    mode: String(data.get('mode') || ''),
    timeWindow: String(data.get('timeWindow') || '').trim(),
    parentCallScheduledAt: '',
    parentCallCompletedAt: '',
    appointmentAt: '',
    appointmentDurationMinutes: getConfig().durationMinutes,
    consentAcceptedAt: '',
    paymentDeadlineAt: '',
    paidAt: '',
    cancelledAt: '',
  }
}

function handleLeadClick(event) {
  const target = event.target
  if (!(target instanceof HTMLButtonElement)) return
  const card = target.closest('.lead-card')
  const id = card?.dataset.id
  const action = target.dataset.action
  if (!id || !action) return

  if (action === 'delete') {
    saveLeads(getLeads().filter((lead) => lead.id !== id))
    renderAll()
    return
  }

  if (action === 'approve') {
    updateLead(id, (lead) => ({ ...lead, status: isYouthLead(lead) ? '待家长沟通' : '待预约' }))
    return
  }

  if (action === 'refer') {
    updateLead(id, (lead) => ({ ...lead, status: '建议转介' }))
    return
  }

  if (action === 'schedule-parent-call') {
    const value = card.querySelector('[data-role="parent-call-at"]')?.value
    if (!value) {
      alert('请先选择家长沟通时间。')
      return
    }
    updateLead(id, (lead) => ({ ...lead, parentCallScheduledAt: new Date(value).toISOString() }))
    return
  }

  if (action === 'complete-parent-call') {
    updateLead(id, (lead) => ({
      ...lead,
      status: '待预约',
      parentCallCompletedAt: new Date().toISOString(),
    }))
    return
  }

  if (action === 'book' || action === 'reschedule') {
    const value = card.querySelector('[data-role="appointment-at"]')?.value
    const error = validateAppointment(value)
    if (error) {
      alert(error)
      return
    }
    openConsentForBooking(id, new Date(value).toISOString())
    return
  }

  if (action === 'pay') {
    updateLead(id, (lead) => {
      if (lead.paidAt || !isBeforeCutoff(lead.appointmentAt)) return lead
      return { ...lead, status: '已付款', paidAt: new Date().toISOString() }
    })
    return
  }

  if (action === 'cancel') {
    updateLead(id, (lead) => {
      if (!isBeforeCutoff(lead.appointmentAt)) return lead
      return { ...lead, status: '已取消', cancelledAt: new Date().toISOString() }
    })
  }
}

function exportFile(filename, content, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function csvValue(value) {
  const text = Array.isArray(value) ? value.join(' / ') : String(value ?? '')
  return `"${text.replaceAll('"', '""')}"`
}

function exportCsv() {
  const headers = [
    '提交时间',
    '状态',
    '称呼',
    '联系方式',
    '来访对象',
    '年龄段',
    '议题',
    '风险确认',
    '家长沟通安排',
    '家长沟通完成',
    '预约时间',
    '咨询时长',
    '知情同意确认',
    '付款截止',
    '付款时间',
    '取消时间',
    '摘要',
  ]
  const rows = getLeads().map((lead) => [
    lead.createdAt,
    lead.status,
    lead.name,
    lead.contact,
    lead.clientType,
    lead.ageRange,
    lead.topics,
    lead.risk,
    lead.parentCallScheduledAt,
    lead.parentCallCompletedAt,
    lead.appointmentAt,
    lead.appointmentDurationMinutes,
    lead.consentAcceptedAt,
    lead.paymentDeadlineAt,
    lead.paidAt,
    lead.cancelledAt,
    lead.summary,
  ])
  const csv = [headers, ...rows].map((row) => row.map(csvValue).join(',')).join('\n')
  exportFile('mindbridge-leads.csv', `\ufeff${csv}`, 'text/csv;charset=utf-8')
}

function seedDemoData() {
  const config = getConfig()
  const appointment = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
  const demo = [
    {
      id: crypto.randomUUID(),
      ownerId: 'client_demo',
      therapistId: config.therapistId,
      createdAt: new Date().toISOString(),
      status: '新线索',
      name: '王女士',
      contact: '微信：demo-parent',
      clientType: '孩子/青少年',
      ageRange: '14-17 岁',
      topics: ['亲子沟通', '儿童青少年适应'],
      summary: '孩子近期情绪波动较大，亲子沟通常升级为争吵，希望了解是否适合预约。',
      risk: '无急性风险',
      mode: '初步沟通后再确定',
      timeWindow: '周末下午',
      parentCallScheduledAt: '',
      parentCallCompletedAt: '',
      appointmentAt: '',
      appointmentDurationMinutes: config.durationMinutes,
      consentAcceptedAt: '',
      paymentDeadlineAt: '',
      paidAt: '',
      cancelledAt: '',
    },
    {
      id: crypto.randomUUID(),
      ownerId: 'client_demo',
      therapistId: config.therapistId,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      status: '待预约',
      name: 'L 同学',
      contact: '手机号后四位 0821',
      clientType: '本人',
      ageRange: '18-25 岁',
      topics: ['情绪压力', '自我探索'],
      summary: '最近压力和自我怀疑比较明显，希望找一个稳定空间整理自己的状态。',
      risk: '无急性风险',
      mode: '线上',
      timeWindow: '工作日晚间',
      parentCallScheduledAt: '',
      parentCallCompletedAt: '',
      appointmentAt: '',
      appointmentDurationMinutes: config.durationMinutes,
      consentAcceptedAt: '',
      paymentDeadlineAt: '',
      paidAt: '',
      cancelledAt: '',
    },
    {
      id: crypto.randomUUID(),
      ownerId: 'client_demo',
      therapistId: config.therapistId,
      createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      status: '已预约',
      name: '陈先生',
      contact: '微信：demo-adult',
      clientType: '本人',
      ageRange: '26 岁以上',
      topics: ['人际关系', '情绪压力'],
      summary: '希望处理长期的人际紧张和工作压力。',
      risk: '无急性风险',
      mode: '线下',
      timeWindow: '周三或周五下午',
      parentCallScheduledAt: '',
      parentCallCompletedAt: '',
      appointmentAt: appointment,
      appointmentDurationMinutes: config.durationMinutes,
      consentAcceptedAt: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
      paymentDeadlineAt: getPaymentDeadline(appointment),
      paidAt: '',
      cancelledAt: '',
    },
  ]
  saveLeads([...demo, ...getLeads()])
  renderAll()
}

document.querySelectorAll('[data-login]').forEach((button) => {
  button.addEventListener('click', () => {
    writeJson(keys.session, { userId: button.dataset.login, loggedInAt: new Date().toISOString() })
    activePanel = ''
    renderAll()
  })
})

selectors.logoutButton.addEventListener('click', () => {
  localStorage.removeItem(keys.session)
  activePanel = ''
  renderAll()
})

selectors.sideNav.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof HTMLButtonElement)) return
  switchPanel(target.dataset.panelTarget)
})

document.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof HTMLButtonElement)) return
  if (target.dataset.panelTarget) switchPanel(target.dataset.panelTarget)
})

selectors.intakeForm.addEventListener('submit', (event) => {
  event.preventDefault()
  selectors.formMessage.classList.remove('error')

  if (!selectors.intakeForm.checkValidity()) {
    selectors.formMessage.textContent = '请补充必填信息，并确认隐私与安全提示。'
    selectors.formMessage.classList.add('error')
    selectors.intakeForm.reportValidity()
    return
  }

  const lead = leadFromForm(selectors.intakeForm)
  saveLeads([lead, ...getLeads()])
  selectors.intakeForm.reset()
  selectors.formMessage.textContent = isRiskLead(lead)
    ? '已记录，但此情况应优先联系急救、医院或当地危机干预资源。'
    : '预约申请已提交。请在“我的预约”查看状态。'
  selectors.formMessage.classList.toggle('error', isRiskLead(lead))
  renderAll()
  switchPanel('client-appointments')
})

selectors.clientLeadList.addEventListener('click', handleLeadClick)
selectors.therapistLeadList.addEventListener('click', handleLeadClick)

selectors.therapistLeadList.addEventListener('change', (event) => {
  const target = event.target
  if (!(target instanceof HTMLSelectElement)) return
  const card = target.closest('.lead-card')
  if (!card?.dataset.id) return
  updateLead(card.dataset.id, (lead) => ({ ...lead, status: target.value }))
})

selectors.seedDemo.addEventListener('click', seedDemoData)
selectors.exportJson.addEventListener('click', () => {
  exportFile(
    'mindbridge-data.json',
    JSON.stringify({ users, config: getConfig(), leads: getLeads() }, null, 2),
    'application/json;charset=utf-8',
  )
})
selectors.exportCsv.addEventListener('click', exportCsv)
selectors.resetData.addEventListener('click', () => {
  localStorage.removeItem(keys.leads)
  localStorage.removeItem(keys.config)
  selectors.adminMessage.textContent = '演示数据和配置已重置。'
  renderAll()
})

selectors.profileForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(selectors.profileForm)
  saveConfig({
    therapistId: defaultConfig.therapistId,
    displayName: String(data.get('displayName') || '').trim(),
    intro: String(data.get('intro') || '').trim(),
    tags: String(data.get('tags') || '')
      .split(/[，,]/)
      .map((item) => item.trim())
      .filter(Boolean),
    topics: String(data.get('topics') || '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean),
    background: String(data.get('background') || '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean),
    fee: Number(data.get('fee')) || defaultConfig.fee,
    durationMinutes: Number(data.get('durationMinutes')) || defaultConfig.durationMinutes,
    slotMinutes: Number(data.get('slotMinutes')) || defaultConfig.slotMinutes,
    cutoffHours: Number(data.get('cutoffHours')) || defaultConfig.cutoffHours,
    consentText: String(data.get('consentText') || '').trim(),
  })
  selectors.adminMessage.textContent = '配置已保存，并同步到各端。'
  renderAll()
})

selectors.confirmConsent.addEventListener('click', submitBooking)

renderAll()
