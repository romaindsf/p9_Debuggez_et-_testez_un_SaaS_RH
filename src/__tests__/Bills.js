/**
 * @jest-environment jsdom
 */

import { screen, waitFor, fireEvent } from "@testing-library/dom"
import BillsUI from "../pages/Bills/BillsUI.js"
import { bills } from "../fixtures/bills.js"
import { ROUTES_PATH } from "../constants/routes.js"
import { localStorageMock } from "../__mocks__/localStorage.js"
import { initBillsPage, getBills } from "../pages/Bills/Bills.js"
import mockStore from "../__mocks__/store"
import router from "../app/Router.js"

jest.mock("../app/store", () => mockStore)

// ─── Tests unitaires ────────────────────────────────────────────────────────

describe("Given I am connected as an employee", () => {
  describe("When I am on Bills Page", () => {
    test("Then bill icon in vertical layout should be highlighted", async () => {
      Object.defineProperty(window, 'localStorage', { value: localStorageMock })
      window.localStorage.setItem('user', JSON.stringify({ type: 'Employee' }))

      const root = document.createElement("div")
      root.setAttribute("id", "root")
      document.body.append(root)
      router()
      window.onNavigate(ROUTES_PATH.Bills)

      await waitFor(() => screen.getByTestId('icon-window'))
      const windowIcon = screen.getByTestId('icon-window')
      expect(windowIcon.classList.contains('active-icon')).toBeTruthy()
    })

    test("Then bills should be ordered from earliest to latest", () => {
      document.body.innerHTML = BillsUI({ data: bills })
      const dates = screen.getAllByText(/^(19|20)\d\d[- /.](0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])$/i).map(a => a.innerHTML)
      const antiChrono = (a, b) => ((a < b) ? 1 : -1)
      const datesSorted = [...dates].sort(antiChrono)
      expect(dates).toEqual(datesSorted)
    })
  })

  describe("When I click on 'Nouvelle note de frais' button", () => {
    test("Then I should be redirected to NewBill page", () => {
      Object.defineProperty(window, 'localStorage', { value: localStorageMock })
      window.localStorage.setItem('user', JSON.stringify({ type: 'Employee' }))

      document.body.innerHTML = BillsUI({ data: bills })

      const onNavigate = jest.fn()
      initBillsPage({ document, onNavigate, store: null, localStorage: window.localStorage })

      fireEvent.click(screen.getByTestId('btn-new-bill'))
      expect(onNavigate).toHaveBeenCalledWith(ROUTES_PATH['NewBill'])
    })
  })

  describe("When I click on the eye icon of a bill", () => {
    test("Then a modal should open", () => {
      Object.defineProperty(window, 'localStorage', { value: localStorageMock })
      window.localStorage.setItem('user', JSON.stringify({ type: 'Employee' }))

      document.body.innerHTML = BillsUI({ data: bills })
      initBillsPage({ document, onNavigate: jest.fn(), store: null, localStorage: window.localStorage })

      const iconEye = document.querySelector('div[data-testid="icon-eye"]')
      fireEvent.click(iconEye)

      expect(document.getElementById('modaleFile')).toBeTruthy()
    })
  })

  describe("When getBills is called without a store", () => {
    test("Then it should return an empty array", async () => {
      const result = await getBills(null)
      expect(result).toEqual([])
    })
  })

  describe("When getBills is called with a store", () => {
    test("Then it should return formatted bills", async () => {
      const result = await getBills(mockStore)
      expect(result.length).toBe(4)
      expect(result[0].status).toBe("En attente")
    })
  })
})

// ─── Test d'intégration GET ──────────────────────────────────────────────────

describe("Given I am a user connected as Employee", () => {
  describe("When I navigate to Bills", () => {
    test("fetches bills from mock API GET", async () => {
      localStorage.setItem("user", JSON.stringify({ type: "Employee", email: "a@a" }))

      const root = document.createElement("div")
      root.setAttribute("id", "root")
      document.body.append(root)
      router()
      window.onNavigate(ROUTES_PATH.Bills)

      await waitFor(() => screen.getByText("Mes notes de frais"))
      expect(screen.getByText("encore")).toBeTruthy()
    })

    describe("When an error occurs on API", () => {
      beforeEach(() => {
        jest.spyOn(mockStore, "bills")
        Object.defineProperty(window, 'localStorage', { value: localStorageMock })
        window.localStorage.setItem('user', JSON.stringify({ type: 'Employee', email: "a@a" }))
        document.body.innerHTML = ''
        const root = document.createElement("div")
        root.setAttribute("id", "root")
        document.body.appendChild(root)
        router()
      })

      test("fetches bills from an API and fails with 404 message error", async () => {
        mockStore.bills.mockImplementationOnce(() => ({
          list: () => Promise.reject(new Error("Erreur 404"))
        }))
        window.onNavigate(ROUTES_PATH.Bills)
        await new Promise(process.nextTick)
        expect(screen.getByText(/Erreur 404/)).toBeTruthy()
      })

      test("fetches bills from an API and fails with 500 message error", async () => {
        mockStore.bills.mockImplementationOnce(() => ({
          list: () => Promise.reject(new Error("Erreur 500"))
        }))
        window.onNavigate(ROUTES_PATH.Bills)
        await new Promise(process.nextTick)
        expect(screen.getByText(/Erreur 500/)).toBeTruthy()
      })
    })
  })
})
