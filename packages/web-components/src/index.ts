export class CustomerSupportWidgetElement extends HTMLElement {
  connectedCallback() { this.textContent = '打开客服'; this.setAttribute('role', 'button') }
}
export class CustomerSupportPortalElement extends HTMLElement {
  connectedCallback() { this.textContent = '客服中心' }
}

if (typeof customElements !== 'undefined') {
  customElements.define('customer-support-widget', CustomerSupportWidgetElement)
  customElements.define('customer-support-portal', CustomerSupportPortalElement)
}
