import { createApp, h, inject, type App, type InjectionKey } from 'vue'
import type { CustomerSupportClient } from '@customer-support/core'

export const customerSupportKey: InjectionKey<CustomerSupportClient> = Symbol('customer-support')
export const createCustomerSupportPlugin = (client: CustomerSupportClient) => ({ install(app: App) { app.provide(customerSupportKey, client) } })
export const useCustomerSupport = () => inject(customerSupportKey)
export const SupportWidget = (props: { label?: string }) => h('button', { type: 'button' }, props.label ?? '打开客服')
export const SupportPortal = () => h('section', { 'aria-label': '客服中心' }, '客服中心')
export { createApp }
