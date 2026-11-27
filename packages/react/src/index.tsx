import type { CustomerSupportClient } from '@customer-support/core'
import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useState } from 'react'

const ClientContext = createContext<CustomerSupportClient | null>(null)

export function CustomerSupportProvider({ client, children }: { client: CustomerSupportClient; children: ReactNode }) {
  return <ClientContext.Provider value={client}>{children}</ClientContext.Provider>
}

export function useCustomerSupport() {
  const client = useContext(ClientContext)
  const [, refresh] = useState(0)
  useEffect(() => client?.subscribe(() => refresh((value) => value + 1)), [client])
  return client
}

export function SupportWidget() { return <button type="button">打开客服</button> }
export function SupportPortal() { return <section aria-label="客服中心">客服中心</section> }
