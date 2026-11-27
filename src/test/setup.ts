// Runs before every test file.
import '@testing-library/jest-dom/vitest' // adds matchers like toBeInTheDocument()
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Each test starts from a blank page and empty storage, so tests never depend on each other.
afterEach(() => {
  cleanup()
  localStorage.clear()
})
