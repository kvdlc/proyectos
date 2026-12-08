import { useNavigate, useSearch } from '@tanstack/react-router'

export function useLoteSeleccionado() {
  const { lote } = useSearch({ from: '/' })
  const navigate = useNavigate()

  const seleccionar = (numero: number) => {
    void navigate({
      to: '/',
      search: (prev) => ({ ...prev, lote: numero, debug: prev.debug }),
      replace: true,
      resetScroll: false,
    })
  }

  const limpiar = () => {
    void navigate({
      to: '/',
      search: (prev) => ({ ...prev, lote: undefined, debug: prev.debug }),
      replace: true,
      resetScroll: false,
    })
  }

  return { lote, seleccionar, limpiar }
}
