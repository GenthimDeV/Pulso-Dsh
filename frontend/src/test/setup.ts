import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '../i18n'
import i18n from '../i18n'

// Los textos se comprueban en español, con independencia del idioma del navegador de pruebas.
void i18n.changeLanguage('es')

afterEach(() => {
  cleanup()
  localStorage.clear()
})
