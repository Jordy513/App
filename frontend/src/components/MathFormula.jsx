import { useEffect, useRef } from 'react'

export default function MathFormula({ formula, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.MathJax && ref.current) {
      window.MathJax.typesetPromise([ref.current]).catch((err) => {
        console.error('Error rendering math:', err)
      })
    } else if (!window.MathJax) {
      // Si MathJax no está cargado, esperar un poco
      const timer = setTimeout(() => {
        if (window.MathJax && ref.current) {
          window.MathJax.typesetPromise([ref.current]).catch((err) => {
            console.error('Error rendering math:', err)
          })
        }
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [formula])

  return (
    <div 
      ref={ref}
      className={className}
      dangerouslySetInnerHTML={{ __html: formula }}
    />
  )
}

