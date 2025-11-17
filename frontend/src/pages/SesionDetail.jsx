import React from 'react'
import { useParams } from 'react-router-dom'

export default function SesionDetail() {
  const { sesionId } = useParams()
  return <div>Sesión {sesionId}</div>
}

