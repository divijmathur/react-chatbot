import React from 'react'
import ReactDOM from 'react-dom'
import App from './components/App'
import axios from 'axios'
import { vi } from 'vitest'

vi.mock('axios', () => ({ default: { post: vi.fn().mockResolvedValue({ data: { fulfillmentMessages: [] } }) } }))

it('mounts and unmounts the application', async () => {
  const root = document.createElement('div')
  ReactDOM.render(<App />, root)
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(root.childElementCount).toBeGreaterThan(0)
  expect(axios.post).toHaveBeenCalledWith('/api/df_event_query', expect.objectContaining({ event: 'Welcome' }))
  ReactDOM.unmountComponentAtNode(root)
})
