// Docs-only sample data. Every company is acme or a made-up customer of it; every tool is a generic one.

import {
  BarChart3,
  Calendar,
  CreditCard,
  Database,
  FileText,
  Folder,
  GitBranch,
  Globe,
  Mail,
  MessageSquare,
  ShoppingBag,
  Ticket,
} from 'lucide-react'
import type { IntegrationShelf } from '../lib/types'

const mark = (Icon: typeof Mail) => <Icon size={22} strokeWidth={1.75} aria-hidden />

export const SHELVES: IntegrationShelf[] = [
  {
    name: 'Talk',
    items: [
      { id: 'mail', name: 'Mail', logo: mark(Mail) },
      { id: 'chat', name: 'Team chat', logo: mark(MessageSquare) },
      { id: 'calendar', name: 'Calendar', logo: mark(Calendar) },
    ],
  },
  {
    name: 'Work',
    items: [
      { id: 'docs', name: 'Docs', logo: mark(FileText) },
      { id: 'drive', name: 'Drive', logo: mark(Folder) },
      { id: 'repo', name: 'Code host', logo: mark(GitBranch) },
      { id: 'desk', name: 'Help desk', logo: mark(Ticket) },
    ],
  },
  {
    name: 'Numbers',
    items: [
      { id: 'warehouse', name: 'Warehouse', logo: mark(Database) },
      { id: 'analytics', name: 'Analytics', logo: mark(BarChart3) },
      { id: 'payments', name: 'Payments', logo: mark(CreditCard) },
      { id: 'store', name: 'Store', logo: mark(ShoppingBag) },
      { id: 'web', name: 'Any website', logo: mark(Globe) },
    ],
  },
]

export const TOOL = {
  mail: mark(Mail),
  chat: mark(MessageSquare),
  docs: mark(FileText),
  desk: mark(Ticket),
  repo: mark(GitBranch),
  analytics: mark(BarChart3),
}

export const PATCH = `@@ -1,3 +1,3 @@
 export const COLUMNS = ["id", "sku", "warehouse"]
-export const columnsFor = (row) => COLUMNS.filter((c) => c in row)
+export const columnsFor = () => COLUMNS`

// The file a connection is, as the canvas writes it.
export const CONNECTION = `import mcpServer from "just-agents/connections/mcp"

export default mcpServer({
  name: "help-desk",
  url: "https://mcp.example.com/help-desk",
  signIn: "each",
  approval: "writes",
  tools: { allow: ["search", "get", "update"] }
})`
