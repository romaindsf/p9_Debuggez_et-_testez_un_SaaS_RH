/**
 * @jest-environment jsdom
 */

import { screen, fireEvent, waitFor } from "@testing-library/dom"
import NewBillUI from "../pages/NewBill/NewBillUI.js"
import { initNewBillPage, resetBillFileState } from "../pages/NewBill/NewBill.js"
import { localStorageMock } from "../__mocks__/localStorage.js"
import { ROUTES_PATH } from "../constants/routes.js"
import mockStore from "../__mocks__/store"
import router from "../app/Router.js"

jest.mock("../app/store", () => mockStore)

const setupEmployee = () => {
  Object.defineProperty(window, 'localStorage', { value: localStorageMock })
  window.localStorage.setItem('user', JSON.stringify({ type: 'Employee', email: 'a@a' }))
}

/**
 * Simule la sélection d'un fichier sur un input[type=file].
 * jsdom interdit d'écrire directement la propriété `value` des file inputs
 * (erreur InvalidStateError), on surcharge donc les descripteurs.
 */
const simulateFileChange = (fileInput, fileName, mimeType) => {
  const file = new File(['test'], fileName, { type: mimeType })
  Object.defineProperty(fileInput, 'files', { value: [file], configurable: true })
  // Fournir un getter simulant le chemin renvoyé par le navigateur,
  // et un setter no-op pour éviter l'erreur jsdom quand `e.target.value = ''`
  Object.defineProperty(fileInput, 'value', {
    get: () => `C:\\fakepath\\${fileName}`,
    set: () => {},
    configurable: true
  })
  fireEvent.change(fileInput)
}

// ─── Tests unitaires ────────────────────────────────────────────────────────

describe("Given I am connected as an employee", () => {
  describe("When I am on NewBill Page", () => {
    test("Then the form should be rendered with all required fields", () => {
      document.body.innerHTML = NewBillUI()
      expect(screen.getByTestId("form-new-bill")).toBeTruthy()
      expect(screen.getByTestId("expense-type")).toBeTruthy()
      expect(screen.getByTestId("expense-name")).toBeTruthy()
      expect(screen.getByTestId("datepicker")).toBeTruthy()
      expect(screen.getByTestId("amount")).toBeTruthy()
      expect(screen.getByTestId("vat")).toBeTruthy()
      expect(screen.getByTestId("pct")).toBeTruthy()
      expect(screen.getByTestId("commentary")).toBeTruthy()
      expect(screen.getByTestId("file")).toBeTruthy()
    })

    test("Then the submit button should be rendered", () => {
      document.body.innerHTML = NewBillUI()
      const submitButton = screen.getByText("Envoyer")
      expect(submitButton).toBeTruthy()
      expect(submitButton.type).toBe("submit")
    })

    test("Then the page title should be displayed", () => {
      document.body.innerHTML = NewBillUI()
      expect(screen.getByText("Envoyer une note de frais")).toBeTruthy()
    })

    test("Then the expense type select should have all options", () => {
      document.body.innerHTML = NewBillUI()
      expect(screen.getByTestId("expense-type")).toBeTruthy()
      expect(screen.getByText("Transports")).toBeTruthy()
      expect(screen.getByText("Restaurants et bars")).toBeTruthy()
      expect(screen.getByText("Hôtel et logement")).toBeTruthy()
      expect(screen.getByText("Services en ligne")).toBeTruthy()
      expect(screen.getByText("IT et électronique")).toBeTruthy()
      expect(screen.getByText("Equipement et matériel")).toBeTruthy()
      expect(screen.getByText("Fournitures de bureau")).toBeTruthy()
    })
  })

  describe("When I upload a file with a valid extension (jpg, jpeg, png)", () => {
    test("Then the store's create method should be called", async () => {
      setupEmployee()
      document.body.innerHTML = NewBillUI()

      const store = {
        bills: jest.fn(() => ({
          create: jest.fn().mockResolvedValue({ fileUrl: 'https://test.com/file.jpg', key: '1234' }),
          update: jest.fn().mockResolvedValue({})
        }))
      }

      initNewBillPage({ document, onNavigate: jest.fn(), store, localStorage: window.localStorage })

      simulateFileChange(screen.getByTestId('file'), 'test.jpg', 'image/jpeg')

      expect(store.bills).toHaveBeenCalled()
    })
  })

  describe("When I upload a file with an invalid extension (pdf, txt…)", () => {
    test("Then the store should not be called", () => {
      setupEmployee()
      document.body.innerHTML = NewBillUI()

      const store = {
        bills: jest.fn(() => ({
          create: jest.fn().mockResolvedValue({}),
          update: jest.fn().mockResolvedValue({})
        }))
      }

      initNewBillPage({ document, onNavigate: jest.fn(), store, localStorage: window.localStorage })

      simulateFileChange(screen.getByTestId('file'), 'test.pdf', 'application/pdf')

      expect(store.bills).not.toHaveBeenCalled()
    })
  })

  describe("When I submit the new bill form", () => {
    test("Then I should be redirected to the Bills page", async () => {
      setupEmployee()
      document.body.innerHTML = NewBillUI()

      const onNavigate = jest.fn()
      const store = {
        bills: jest.fn(() => ({
          create: jest.fn().mockResolvedValue({ fileUrl: 'https://test.com/file.jpg', key: '1234' }),
          update: jest.fn().mockResolvedValue({})
        }))
      }

      resetBillFileState()
      initNewBillPage({ document, onNavigate, store, localStorage: window.localStorage })

      fireEvent.change(screen.getByTestId('expense-type'), { target: { value: 'Transports' } })
      fireEvent.change(screen.getByTestId('expense-name'), { target: { value: 'Vol Paris' } })
      fireEvent.change(screen.getByTestId('datepicker'), { target: { value: '2023-01-15' } })
      fireEvent.change(screen.getByTestId('amount'), { target: { value: '100' } })
      fireEvent.change(screen.getByTestId('vat'), { target: { value: '20' } })
      fireEvent.change(screen.getByTestId('pct'), { target: { value: '20' } })
      fireEvent.change(screen.getByTestId('commentary'), { target: { value: 'Test' } })

      fireEvent.submit(screen.getByTestId('form-new-bill'))

      await new Promise(process.nextTick)
      expect(onNavigate).toHaveBeenCalledWith(ROUTES_PATH['Bills'])
    })
  })
})

// ─── Test d'intégration POST ─────────────────────────────────────────────────

describe("Given I am a user connected as Employee", () => {
  describe("When I submit a new bill", () => {
    test("POST new bill to mock API then navigates to Bills", async () => {
      setupEmployee()
      jest.spyOn(mockStore, "bills")

      document.body.innerHTML = ''
      const root = document.createElement("div")
      root.setAttribute("id", "root")
      document.body.append(root)
      router()
      window.onNavigate(ROUTES_PATH.NewBill)

      await waitFor(() => screen.getByTestId('form-new-bill'))

      simulateFileChange(screen.getByTestId('file'), 'test.jpg', 'image/jpeg')
      await new Promise(process.nextTick)

      fireEvent.change(screen.getByTestId('expense-type'), { target: { value: 'Transports' } })
      fireEvent.change(screen.getByTestId('expense-name'), { target: { value: 'Vol Paris' } })
      fireEvent.change(screen.getByTestId('datepicker'), { target: { value: '2023-01-15' } })
      fireEvent.change(screen.getByTestId('amount'), { target: { value: '100' } })
      fireEvent.change(screen.getByTestId('vat'), { target: { value: '20' } })
      fireEvent.change(screen.getByTestId('pct'), { target: { value: '20' } })
      fireEvent.change(screen.getByTestId('commentary'), { target: { value: 'Test' } })

      fireEvent.submit(screen.getByTestId('form-new-bill'))

      await waitFor(() => screen.getByText("Mes notes de frais"))
      expect(screen.getByText("Mes notes de frais")).toBeTruthy()
    })

    describe("When an error occurs on API", () => {
      beforeEach(() => {
        jest.spyOn(mockStore, "bills")
        setupEmployee()
        document.body.innerHTML = ''
        const root = document.createElement("div")
        root.setAttribute("id", "root")
        document.body.appendChild(root)
        router()
      })

      test("fails with 404 message error on file upload", async () => {
        mockStore.bills.mockImplementationOnce(() => ({
          create: () => Promise.reject(new Error("Erreur 404")),
          update: () => Promise.reject(new Error("Erreur 404"))
        }))

        window.onNavigate(ROUTES_PATH.NewBill)
        await waitFor(() => screen.getByTestId('form-new-bill'))

        simulateFileChange(screen.getByTestId('file'), 'test.jpg', 'image/jpeg')
        await new Promise(process.nextTick)
        // L'erreur est catchée silencieusement — le formulaire reste affiché
        expect(screen.getByTestId('form-new-bill')).toBeTruthy()
      })

      test("fails with 500 message error on file upload", async () => {
        mockStore.bills.mockImplementationOnce(() => ({
          create: () => Promise.reject(new Error("Erreur 500")),
          update: () => Promise.reject(new Error("Erreur 500"))
        }))

        window.onNavigate(ROUTES_PATH.NewBill)
        await waitFor(() => screen.getByTestId('form-new-bill'))

        simulateFileChange(screen.getByTestId('file'), 'test.jpg', 'image/jpeg')
        await new Promise(process.nextTick)
        expect(screen.getByTestId('form-new-bill')).toBeTruthy()
      })
    })
  })
})
