import { createRoute } from '@tanstack/react-router'
import { rootRoute } from './root'
import { ChatApp } from '../ChatApp'

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ChatApp,
})
